// The top bar of every page on recoverystarts.com comes from one place, rs-shell (shell.cjs + render.cjs): the website's
// pages are stamped from it (scripts/header/stamp.mjs; --check in Site CI fails a page that drifts), and the five maps
// draw it on their servers from the published dist/rs-shell/shell.json and render.cjs (meeting-finder checks its copies
// against those). This holds what the bar shows (Derick, 2026-12-18): just the name, no logo tile, the smaller name,
// Google's "Get it on Google Play" badge beside it on the website, hidden inside the app.
// Run: node --test tests/header-shell.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const SHELL = require("../rs-shell/shell.cjs");
const R = require("../rs-shell/render.cjs");
const { headerHtml, CODE } = require("../scripts/header/header.js");
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const count = (s, sub) => s.split(sub).length - 1;
const LISTING = "https://play.google.com/store/apps/details?id=org.autogrow.meetingfinder";
const BADGE = /<a class="rsn-brand"[^>]*>Recovery Starts<\/a><span class="rsn-stores"><a class="rsn-store rsn-play" href="([^"]+)" rel="noopener"><img src="https:\/\/recoverystarts\.com\/assets\/badges\/google-play\/([a-z]{2})\.png" width="646" height="250" alt="([^"]+)"><\/a><\/span>/;

test("the bar: the name, then the Play badge, in every language, from the shell's own template", () => {
  assert.equal(SHELL.play, LISTING);
  assert.ok(SHELL.templates.header.includes(">Recovery Starts</a>{{stores}}\n"), "the badges right after the name");
  for (const [lang, code] of Object.entries(CODE)) {
    const html = headerHtml(lang);
    assert.equal(count(html, 'class="rsn-stores"'), 1, `${lang}: once`);
    const m = BADGE.exec(html);
    assert.ok(m, `${lang}: right after the name`);
    const w = R.words(SHELL, code);
    assert.equal(m[1], LISTING);
    assert.equal(m[2], w.site || "en", `${lang}: the artwork in the page's language`);
    assert.ok(fs.existsSync(path.join(ROOT, "assets", "badges", "google-play", `${m[2]}.png`)), `${lang}: the artwork is in assets/`);
    assert.equal(m[3], code === "en" ? "Get it on Google Play" : `${w.app}: Google Play`.replace(/&(?![a-z]+;|#\d+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"));
  }
});

test("room for the App Store: its badge beside Google Play's once appStore is set, none before", () => {
  assert.equal(SHELL.appStore, "");
  assert.ok(!R.stores(SHELL, "en").includes("rsn-ios"));
  const later = R.stores({ ...SHELL, appStore: "https://apps.apple.com/app/id0000000000" }, "en");
  assert.match(later, /<a class="rsn-store rsn-play"[^>]*>.*?<\/a><a class="rsn-store rsn-ios" href="https:\/\/apps\.apple\.com\/app\/id0000000000" rel="noopener"><img src="https:\/\/recoverystarts\.com\/assets\/badges\/app-store\/en\.svg" alt="Download on the App Store"><\/a><\/span>$/);
  assert.equal(R.stores({ ...SHELL, play: "" }, "en"), "", "play empty: no badges");
});

test("the look: no logo tile, the smaller name, the phone sizes; hidden in the app", () => {
  const css = SHELL.css;
  assert.ok(!css.includes(".rsn-brand::before"), "no logo tile");
  assert.ok(css.includes(".rsn-brand{display:inline-flex;align-items:center;color:#F2F4FF;font-weight:600;font-size:14px;white-space:nowrap}"));
  assert.ok(css.includes(".rsn-store img{display:block;height:40px;width:auto}"));
  assert.ok(css.includes("@media (max-width:600px){.rsn-in{gap:8px;padding:0 10px}.rsn-brand{font-size:12.5px}.rsn-store img{height:32px}}"));
  assert.ok(css.includes("@media (max-width:380px){.rsn-in{gap:6px}.rsn-brand{font-size:11px}.rsn-store img{height:30px}}"));
  assert.ok(css.includes("@media (max-width:359px){.rsn-in{gap:4px;padding:0 8px}.rsn-brand{font-size:10px}.rsn-store img{height:26px}}"));
  assert.ok(css.includes(".rsn-desk .rsn-getapp{display:none}"), "on a wide screen the badge takes Get the App's place");
  assert.ok(css.includes("html.rs-twa .rsn-stores,html.rs-app .rsn-stores{display:none!important}"));
  assert.ok(css.includes("@media (display-mode: standalone){.rsn-stores{display:none!important}}"));
  assert.ok(SHELL.head.includes("document.referrer.indexOf('android-app://org.autogrow.meetingfinder')===0||/[?&]src=twa(?:&|$)/.test(location.search))s.setItem('rs_twa','1');if(s.getItem('rs_twa'))document.documentElement.classList.add('rs-twa')"), "the app's mark, the same as the map pages'");
});

test("every stamped page: the shell's bar once, its look and the app's mark in <head>", () => {
  for (const rel of ["index.html", "about/index.html", "add-meeting/index.html", "privacy/index.html", "es/index.html", "fa/index.html", "app/index.html", "404.html"]) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    const head = html.slice(0, html.search(/<\/head>/i));
    assert.equal(count(html, 'class="rsn-stores"'), 1, `${rel}: the badge once`);
    assert.equal(count(head, '<script id="rsn-twa">'), 1, `${rel}: the app's mark once, in <head>`);
    assert.ok(!html.includes(".rsn-brand::before"), `${rel}: no logo tile`);
  }
});

test("the language box: a pop-up of cards that name themselves in the page's language; the phone's language opens from English pages only", () => {
  assert.match(SHELL.templates.globe, /<dialog class="rsn-panel rsn-langs">/);
  assert.match(SHELL.scripts, /Intl\.DisplayNames/);
  const auto = /<script>\/\*rsn-auto\*\/([\s\S]*?)<\/script>/.exec(SHELL.scripts)[1];
  // run it as a browser would: → the address it moves to, or null
  const run = ({ page = "en", phone = ["es-MX"], kept = {}, search = "", ua = "Mozilla/5.0 Chrome/140", ref = "" } = {}) => {
    let went = null;
    const box = () => ({ getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } }), st = box();
    const links = ["en", "es", "fa"].filter((c) => c !== page).map((c) => ({ getAttribute: (k) => (k === "href" ? (c === "en" ? "/about/" : `/${c}/about/`) : c) }));
    const el = () => ({ appendChild() {}, setAttribute() {}, remove() {} });
    const doc = { documentElement: { lang: page }, cookie: "", referrer: ref, createElement: el, querySelector: (s) => (s === ".rsn-globe" ? { querySelectorAll: () => links } : s === "header.rsn" ? { parentNode: { insertBefore() {} } } : null) };
    const location = { href: "https://recoverystarts.com/about/" + search, origin: "https://recoverystarts.com", search, hash: "", replace: (u) => { went = u; } };
    new Function("document", "navigator", "location", "sessionStorage", "localStorage", "setTimeout", auto)(doc, { languages: phone, userAgent: ua }, location, st, st, () => {});
    return went;
  };
  assert.equal(run(), "https://recoverystarts.com/es/about/");
  assert.equal(run({ phone: ["en-CA", "es"] }), null, "an English phone stays");
  assert.equal(run({ phone: ["ko-KR"] }), null, "a language the page doesn't have stays");
  assert.equal(run({ page: "fa", phone: ["es"] }), null, "never off a page that isn't English: search engines read with an English browser");
  assert.equal(run({ page: "fa", phone: ["en-US"] }), null);
  assert.equal(run({ kept: { rs_hl: "en" } }), null, "a picked language is the reader's word");
  assert.equal(run({ kept: { rs_lang_offer: "1" } }), null);
  assert.equal(run({ search: "?hl=en" }), null);
  assert.equal(run({ ua: "Mozilla/5.0 (compatible; Googlebot/2.1)" }), null);
  assert.equal(run({ ref: "https://www.google.com/" }), "https://recoverystarts.com/es/about/?utm_source=google&utm_medium=organic", "a search visit stays a search visit in Analytics");
});

test("every script of the shell parses, and Back closes the phone's menu", () => {
  for (const m of SHELL.scripts.matchAll(/<script>([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => new Function(m[1]), m[1].slice(0, 80));
  assert.ok(/CloseWatcher\)document\.querySelectorAll\('\.rsn-phone'\)/.test(SHELL.scripts));
});
