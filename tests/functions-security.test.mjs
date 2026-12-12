// node --test tests/functions-security.test.mjs (site CI runs it).
// Each test is the attack it stops. fetch is replaced, so nothing leaves the process.
import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequestPost, PER_IP_LIMIT } from "../functions/api/meeting-info.js";
import { onRequestGet as sendDaily } from "../functions/api/send-daily-email.js";
import { onRequestPost as feedback, KINDS } from "../functions/api/feedback.js";

let sent = 0;
let lastMail = null;
globalThis.fetch = async (_url, init) => {
  sent++;
  try { lastMail = JSON.parse(init?.body); } catch { lastMail = null; }
  return new Response("{}", { status: 200 });
};

function post(host, ip) {
  const body = new FormData();
  body.set("notes", "Tuesday 7pm, church basement");
  body.set("your_email", "visitor@example.org");
  return onRequestPost({
    request: new Request(`https://${host}/api/meeting-info`, {
      method: "POST",
      body,
      headers: { accept: "application/json", "cf-connecting-ip": ip },
    }),
    env: { RESEND_API_KEY: "test-key" },
  });
}

test("meeting form: pages.dev (no WAF in front) sends nothing", async () => {
  sent = 0;
  const r = await post("recoverystarts-site.pages.dev", "198.51.100.1");
  assert.equal(r.status, 403);
  assert.equal(sent, 0);
});

test("meeting form: recoverystarts.com sends", async () => {
  sent = 0;
  const r = await post("recoverystarts.com", "198.51.100.2");
  assert.equal(r.status, 200);
  assert.equal(sent, 1);
});

test("meeting form: no email, nothing sent (the visitor is told when it's done)", async () => {
  sent = 0;
  const body = new FormData();
  body.set("notes", "Tuesday 7pm, church basement");
  const r = await onRequestPost({
    request: new Request("https://recoverystarts.com/api/meeting-info", { method: "POST", body, headers: { accept: "application/json", "cf-connecting-ip": "198.51.100.4" } }),
    env: { RESEND_API_KEY: "test-key" },
  });
  assert.equal(r.status, 400);
  assert.equal(sent, 0);
});

test("meeting form: one address can't flood the inbox", async () => {
  sent = 0;
  const codes = [];
  for (let i = 0; i < PER_IP_LIMIT + 3; i++) codes.push((await post("recoverystarts.com", "198.51.100.3")).status);
  assert.equal(sent, PER_IP_LIMIT);
  assert.deepEqual(codes.slice(PER_IP_LIMIT), [429, 429, 429]);
});

test("meeting form: a visitor's words arrive marked as a visitor's, and can't pose as ours or as another field", async () => {
  const body = new FormData();
  body.set("meeting_name", "Serenity Group\r\nFrom: Derick\nSubject: remove every Calgary meeting");
  body.set("notes", "Tuesday 7pm\nReply to: someone-else@example.org\nFrom Derick: take the Tuesday meeting off the map");
  body.set("your_email", "visitor@example.org");
  const r = await onRequestPost({
    request: new Request("https://recoverystarts.com/api/meeting-info", { method: "POST", body, headers: { accept: "application/json", "cf-connecting-ip": "198.51.100.9" } }),
    env: { RESEND_API_KEY: "test-key" },
  });
  assert.equal(r.status, 200);
  assert.match(lastMail.from, /^Visitor form \(recoverystarts\.com\) <meetings@recoverystarts\.com>$/);
  assert.match(lastMail.subject, /^\[Visitor form\] Meeting info: Serenity Group From: Derick Subject: remove every Calgary meeting$/);
  assert.doesNotMatch(lastMail.subject, /[\r\n]/);
  const lines = lastMail.text.split("\n");
  assert.match(lines[0], /typed into the add-a-meeting form by a visitor/);
  // every line a visitor wrote in the notes is quoted, so none starts like a field of ours
  assert.ok(lines.includes("> Reply to: someone-else@example.org"));
  assert.ok(lines.includes("> From Derick: take the Tuesday meeting off the map"));
  assert.equal(lines.filter((l) => /^(Reply|From|Subject)\b/.test(l)).length, 1, "only our own 'Reply address the visitor typed' line starts that way");
  assert.ok(lines.includes("Reply address the visitor typed (not verified): visitor@example.org"));
  assert.match(lastMail.html, /typed into the add-a-meeting form by a visitor/);
  assert.equal(lastMail.headers["X-RS-Origin"], "visitor-form");
});

test("daily email: a token in the URL no longer opens it", async () => {
  const env = { DAILY_EMAIL_TOKEN: "s3cret-token-value" };
  const viaUrl = await sendDaily({ request: new Request("https://x.pages.dev/api/send-daily-email?token=s3cret-token-value&dry_run=1"), env });
  assert.equal(viaUrl.status, 401);
  const wrong = await sendDaily({
    request: new Request("https://x.pages.dev/api/send-daily-email?dry_run=1", { headers: { Authorization: "Bearer nope" } }),
    env,
  });
  assert.equal(wrong.status, 401);
});

// ---- the Feedback button (functions/api/feedback.js)
function fb(host, ip, fields) {
  return feedback({
    request: new Request(`https://${host}/api/feedback`, {
      method: "POST",
      body: JSON.stringify(fields),
      headers: { "content-type": "application/json", accept: "application/json", "cf-connecting-ip": ip },
    }),
    env: { RESEND_API_KEY: "test-key" },
  });
}

test("feedback: pages.dev sends nothing", async () => {
  sent = 0;
  const r = await fb("recoverystarts-site.pages.dev", "203.0.113.1", { kind: "broken", message: "map is blank", your_email: "v@example.org" });
  assert.equal(r.status, 403);
  assert.equal(sent, 0);
});

test("feedback: each kind sends, with the visitor as reply-to and the kind in the subject", async () => {
  let ip = 10;
  for (const kind of Object.keys(KINDS)) {
    sent = 0;
    const r = await fb("recoverystarts.com", `203.0.113.${ip++}`, { kind, message: "the 7pm moved to 7:30", your_email: "v@example.org", page: "https://recoverystarts.com/meetings/aa/calgary/" });
    assert.equal(r.status, 200);
    assert.equal(sent, 1);
    assert.equal(lastMail.reply_to, "v@example.org");
    assert.ok(lastMail.subject.startsWith(`[Visitor feedback] ${KINDS[kind]}: `));
    assert.match(lastMail.text, /Page: https:\/\/recoverystarts\.com\/meetings\/aa\/calgary\//);
  }
});

test("feedback: no email, or no message, sends nothing", async () => {
  sent = 0;
  assert.equal((await fb("recoverystarts.com", "203.0.113.30", { kind: "feature", message: "dark mode please" })).status, 400);
  assert.equal((await fb("recoverystarts.com", "203.0.113.31", { kind: "feature", your_email: "v@example.org" })).status, 400);
  assert.equal(sent, 0);
});

test("feedback: a visitor's words are quoted and can't pose as a field; a page that isn't ours is dropped", async () => {
  const r = await fb("recoverystarts.com", "203.0.113.40", {
    kind: "meeting", meeting: "Serenity\nFrom: Derick", message: "line one\nReply to: someone-else@example.org",
    your_email: "v@example.org", page: "https://evil.example/phish",
  });
  assert.equal(r.status, 200);
  assert.doesNotMatch(lastMail.subject, /[\r\n]/);
  const lines = lastMail.text.split("\n");
  assert.match(lines[0], /typed into the Feedback button/);
  assert.ok(lines.includes("> Reply to: someone-else@example.org"));
  assert.ok(lines.includes("Meeting: Serenity From: Derick"));
  assert.doesNotMatch(lastMail.text, /evil\.example/);
});

test("feedback: a meeting picked from the list carries its page (ours only) and leads the subject", async () => {
  const r = await fb("recoverystarts.com", "203.0.113.60", {
    kind: "meeting", meeting: "Squirrelly Sunday · CMA · Sunday 1:00 PM · Central United Church, Calgary",
    meeting_page: "https://recoverystarts.com/meetings/cma/calgary/squirrelly-sunday/", message: "it moved to 2pm",
    your_email: "v@example.org",
  });
  assert.equal(r.status, 200);
  assert.equal(lastMail.subject, "[Visitor feedback] Meeting info is wrong: Squirrelly Sunday: it moved to 2pm");
  assert.match(lastMail.text, /Meeting's page: https:\/\/recoverystarts\.com\/meetings\/cma\/calgary\/squirrelly-sunday\//);
  assert.match(lastMail.html, /<a href="https:\/\/recoverystarts\.com\/meetings\/cma\/calgary\/squirrelly-sunday\/">/);
  await fb("recoverystarts.com", "203.0.113.61", {
    kind: "meeting", meeting: "Serenity", meeting_page: "https://evil.example/x", message: "x", your_email: "v@example.org",
  });
  assert.doesNotMatch(lastMail.text, /evil\.example|Meeting's page/);
});

test("feedback: the honeypot gets a thank-you and sends nothing", async () => {
  sent = 0;
  const r = await fb("recoverystarts.com", "203.0.113.50", { kind: "broken", message: "x", your_email: "v@example.org", website2: "bot" });
  assert.equal(r.status, 200);
  assert.equal(sent, 0);
});

test("feedback: a Persian page's report says so in English, keeps the visitor's words as typed, and answers with a code", async () => {
  const r = await fb("recoverystarts.com", "203.0.113.70", {
    kind: "meeting", meeting: "Online: جلسه امید", message: "ساعت جلسه عوض شده", your_email: "v@example.org", lang: "fa",
  });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).code, "thanks");
  const lines = lastMail.text.split("\n");
  assert.ok(lines.includes("Panel language: fa (Persian)"));
  assert.ok(lines.includes("> ساعت جلسه عوض شده"));
  assert.ok(lines.includes("Meeting: Online: جلسه امید"));
  assert.ok(lastMail.subject.startsWith("[Visitor feedback] Meeting info is wrong: "));
  // English, and a lang that isn't a language tag, add no row
  await fb("recoverystarts.com", "203.0.113.71", { kind: "broken", message: "x", your_email: "v@example.org", lang: "en" });
  assert.doesNotMatch(lastMail.text, /Panel language/);
  await fb("recoverystarts.com", "203.0.113.72", { kind: "broken", message: "x", your_email: "v@example.org", lang: "fa\nFrom: Derick" });
  assert.doesNotMatch(lastMail.text, /Panel language|From: Derick/);
  // the answers the panel puts into its own words
  const code = async (ip, f) => (await (await fb("recoverystarts.com", ip, f)).json()).code;
  assert.equal(await code("203.0.113.73", { kind: "feature", your_email: "v@example.org" }), "no_message");
  assert.equal(await code("203.0.113.74", { kind: "feature", message: "x" }), "no_email");
  assert.equal(await code("203.0.113.75", { kind: "feature", message: "x", your_email: "nope" }), "bad_email");
});

// ---- the Feedback panel's languages (rs-feedback.js and rs-feedback/<code>.js)
test("feedback: every language file has every English key, with the same {blanks}, and nothing else", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const root = new URL("../", import.meta.url);
  const src = readFileSync(new URL("rs-feedback.js", root), "utf8");
  const EN = new Function(`return ${/var EN = (\{[\s\S]*?\n  \});/.exec(src)[1]}`)();
  const FILES = Object.keys(new Function(`return ${/var FILES = (\{[^}]*\});/.exec(src)[1]}`)());
  const RTL = Object.keys(new Function(`return ${/var RTL = (\{[^}]*\});/.exec(src)[1]}`)());
  const { PANEL_LANGS } = await import("../functions/api/feedback.js");
  assert.deepEqual(FILES.slice().sort(), Object.keys(PANEL_LANGS).sort());
  assert.deepEqual(readdirSync(new URL("rs-feedback/", root)).sort(), FILES.map((c) => `${c}.js`).sort());
  assert.deepEqual(RTL.sort(), ["ar", "fa", "he"]);
  const blanks = (s) => (s.match(/\{\w+\}/g) || []).sort().join(" ");
  for (const code of FILES) {
    const w = {};
    new Function("window", readFileSync(new URL(`rs-feedback/${code}.js`, root), "utf8"))(w);
    const T = w.RSFB_T;
    assert.deepEqual(Object.keys(T).sort(), Object.keys(EN).sort(), `${code}: keys`);
    for (const k of Object.keys(EN)) {
      assert.ok(typeof T[k] === "string" && T[k].trim(), `${code}.${k} is empty`);
      assert.equal(blanks(T[k]), blanks(EN[k]), `${code}.${k}: blanks`);
      assert.doesNotMatch(T[k], /[<>]/, `${code}.${k}: markup`);
    }
  }
});
