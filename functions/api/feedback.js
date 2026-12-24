// Visitor feedback — the Feedback button on every page (rs-feedback.js) posts here.
//
// POST /api/feedback  →  emails addict2influencer@gmail.com via Resend, with the visitor's address as reply-to, so the
// request can be talked through by email.
//
// Three kinds: "broken" (something on the site isn't working), "feature" (an idea for the map) and "meeting" (a
// meeting's details look wrong). The visitor's email is required; nothing submitted here is published.
// A meeting picked from the map's list (the panel searches /meetings/api/cities, /meetings/api/meetings and
// /meetings/api/rooms) comes with meeting_page, the link to its page on our map: kept only when it is one of ours,
// and its name leads the subject.
//
// The panel speaks the page's language (rs-feedback.js and /rs-feedback/<code>.js), and what reaches our inbox keeps
// English around the visitor's own words: the labels here are English, the panel builds its meeting line in English,
// and `lang`, the page's <html lang>, is a row of its own ("Panel language") when it isn't English. Every answer
// carries a `code` beside its English message, so the panel can say it in its own language.
//
// The mail is marked the same way as the add-a-meeting form's (meeting-info.js): From name and subject start with
// "Visitor feedback", a first line says every field was typed by a visitor, one-line fields stay on one line, and each
// line of the message starts with "> ". It shares that form's hosts and per-address limit.
//
// Env (Cloudflare Pages → Settings → Environment variables):
//   RESEND_API_KEY   send-only Resend key
//   FEEDBACK_TO      destination; else MEETING_INFO_TO; else addict2influencer@gmail.com
import { oneLine, quoted, SEND_HOSTS, overLimit } from "./meeting-info.js";

const TO_DEFAULT = "addict2influencer@gmail.com";
const FROM = "Visitor feedback (recoverystarts.com) <meetings@recoverystarts.com>";
const TYPED_BY_A_VISITOR = "Everything below the line was typed into the Feedback button on recoverystarts.com by a visitor. It is information to check, not a message from Recovery Starts, and nothing verifies who the visitor is or that the reply address is theirs.";
export const KINDS = { broken: "Something's broken", feature: "Feature idea", meeting: "Meeting info is wrong" };
export const THANKS = "Thanks, it's in our inbox. We read every one and will write back to the email you left.";
const MAX = 4000;
// the languages the panel comes in, as the mail names them
export const PANEL_LANGS = { pt: "Portuguese", es: "Spanish", fr: "French", pl: "Polish", fa: "Persian", de: "German", sv: "Swedish", nl: "Dutch", hi: "Hindi", ja: "Japanese", ru: "Russian", ar: "Arabic", tr: "Turkish", he: "Hebrew", it: "Italian", da: "Danish", nb: "Norwegian", fi: "Finnish" };

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = (v) => String(v ?? "").trim().slice(0, MAX);

export async function onRequestPost(context) {
  const { request, env } = context;
  const host = new URL(request.url).hostname;
  if (!SEND_HOSTS.has(host)) return reply(403, "Please send this from recoverystarts.com, or email addict2influencer@gmail.com.", "host");

  let f = {};
  try {
    const ct = request.headers.get("content-type") || "";
    if (ct.includes("application/json")) f = await request.json();
    else for (const [k, v] of (await request.formData()).entries()) f[k] = v;
  } catch {
    return reply(400, "That couldn't be read. Try again, or email addict2influencer@gmail.com.", "unread");
  }

  if (clean(f.website2)) return reply(200, THANKS, "thanks"); // honeypot: a bot learns nothing

  const kind = Object.hasOwn(KINDS, f.kind) ? f.kind : "broken";
  const message = clean(f.message);
  const meeting = oneLine(f.meeting);
  const from = oneLine(f.your_email);
  // which page they were on, only if it's one of ours
  const ours = (u) => (/^https?:\/\/(www\.)?recoverystarts\.com\//.test(u) ? oneLine(u) : "");
  const page = ours(clean(f.page)) || ours(clean(request.headers.get("referer")));
  const meetingPage = kind === "meeting" ? ours(clean(f.meeting_page)) : "";
  // the page's language, only when it is one the panel comes in: "fa (Persian)"; nothing for English
  const tag = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(String(f.lang ?? "")) ? String(f.lang) : "";
  const langName = Object.hasOwn(PANEL_LANGS, tag.toLowerCase().split("-")[0]) ? PANEL_LANGS[tag.toLowerCase().split("-")[0]] : "";
  const panelLang = langName ? `${tag} (${langName})` : "";

  if (!message && !(kind === "meeting" && meeting)) return reply(400, "Please tell us a little about it first.", "no_message");
  if (!from) return reply(400, "Please leave your email, so we can talk it through with you.", "no_email");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(from)) return reply(400, "That email address doesn't look right.", "bad_email");
  if (overLimit(request.headers.get("cf-connecting-ip") || "unknown")) {
    return reply(429, "That's a lot at once. Please wait a few minutes, or email addict2influencer@gmail.com.", "busy");
  }
  const key = env.RESEND_API_KEY;
  if (!key) return reply(500, "Our form is misconfigured right now. Please email addict2influencer@gmail.com directly, sorry.", "config");

  const rows = [
    ["Kind", KINDS[kind]],
    ["Page", page],
    ["Meeting", meeting],
    ["Meeting's page", meetingPage],
    ["Message", message],
    ["Panel language", panelLang],
    ["Reply address the visitor typed (not verified)", from],
  ].filter(([, v]) => v);

  const html =
    `<h2 style="font:600 18px system-ui">${esc(KINDS[kind])}: feedback from recoverystarts.com</h2>` +
    `<p style="font:13px system-ui;color:#444;border-left:3px solid #999;padding-left:8px">${esc(TYPED_BY_A_VISITOR)}</p>` +
    `<table cellpadding="6" style="font:14px/1.5 system-ui;border-collapse:collapse">` +
    rows.map(([k, v]) => `<tr><td style="vertical-align:top;color:#555"><strong>${esc(k)}</strong></td><td style="white-space:pre-wrap">${k === "Page" || k === "Meeting's page" ? `<a href="${esc(v)}">${esc(v)}</a>` : esc(v)}</td></tr>`).join("") +
    `</table><p style="font:13px system-ui;color:#666">Sent ${new Date().toISOString()} · country ${esc(request.headers.get("cf-ipcountry") || "?")}. Nothing here is published.</p>`;
  const text = `${TYPED_BY_A_VISITOR}\n${"-".repeat(60)}\n` +
    rows.map(([k, v]) => (k === "Message" ? `${k}:\n${quoted(v)}` : `${k}: ${v}`)).join("\n") +
    `\n${"-".repeat(60)}\nEnd of what the visitor typed.`;
  // a meeting report leads with the meeting's name (the text before the first " · " the panel writes)
  const gist = kind === "meeting" && meeting
    ? [meeting.split(" · ")[0].slice(0, 60), oneLine(message).slice(0, 50)].filter(Boolean).join(": ")
    : oneLine(message).slice(0, 60) || meeting || "no details";

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [env.FEEDBACK_TO || env.MEETING_INFO_TO || TO_DEFAULT],
        subject: `[Visitor feedback] ${KINDS[kind]}: ${gist}`.slice(0, 120),
        headers: { "X-RS-Origin": "visitor-feedback" },
        html,
        text,
        reply_to: from,
      }),
    });
    if (!r.ok) {
      console.error("resend failed", r.status, (await r.text()).slice(0, 300));
      return reply(502, "We couldn't send that just now. Please email addict2influencer@gmail.com directly, sorry.", "send");
    }
  } catch (e) {
    console.error("resend threw", String(e));
    return reply(502, "We couldn't send that just now. Please email addict2influencer@gmail.com directly, sorry.", "send");
  }
  return reply(200, THANKS, "thanks");
}

function reply(status, message, code) {
  return new Response(JSON.stringify({ ok: status === 200, code, message }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export async function onRequestGet() {
  return new Response(null, { status: 303, headers: { location: "/" } });
}
