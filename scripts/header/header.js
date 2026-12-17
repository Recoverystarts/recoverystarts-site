/**
 * header.js — THE header of every page on recoverystarts.com, the same bar the map and online pages wear.
 *
 * Its markup is meeting-finder's server/sitenav.mjs siteNav, written here for this site's addresses; its CSS, its two
 * small scripts and its words in every language come from scripts/header/shared.json (node scripts/header/sync.mjs
 * <meeting-finder checkout> writes it). The bar: the brand (Home), Meetings Map · Online Meetings | About · Add a
 * Meeting, the feedback bubble (rs-feedback.js, loaded by app.js, puts itself in the bar) and the 🌐
 * (scripts/i18n/globe.mjs stamps it, before the ☰). Under 1180px, or wherever the words don't fit, the ☰ holds the
 * same links and the five maps. Get the App joins them once the Meeting Finder app is on Google Play (shared.json
 * "play", sitenav.mjs PLAY_URL), hidden inside the Android app or an installed copy.
 * The header is `notranslate`: no segments; each language's page gets its words from shared.json.
 *
 * stamp(html, lang, rel) puts it on one page (replacing the old nav.nav or an earlier stamp); scripts/header/stamp.mjs
 * runs it on every page, and scripts/i18n/build.mjs on each page it writes.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const SHARED = JSON.parse(fs.readFileSync(path.join(__dirname, "shared.json"), "utf8"));

// this site's own rules on top: the bar stays fixed at the top as the old one did (style.css leaves var(--nav-height)
// for it), and the language offer line sits under it
const SITE_CSS = `
:root{--nav-height:61px}
.rsn-site{position:fixed;left:0;right:0;top:0;z-index:1000}
body>.rsn-offer{position:fixed;top:var(--nav-height);left:0;right:0;z-index:999}
`;
/* the "Download the app" spot (spotHtml below): the store badges as their owners draw them, under the app's name */
const SPOT_CSS = `
.rsdl{max-width:760px;margin:56px auto 40px;padding:0 16px;text-align:center;font-family:Outfit,system-ui,sans-serif}
.rsdl-h{font-size:22px;font-weight:600;color:#F2F4FF;margin:0 0 14px}
.rsdl-badges{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap}
.rsdl-badges img{display:block;height:64px;width:auto}
.rsdl-tm{margin:12px 0 0;font-size:12px;color:#9AA5C0}
@media (display-mode: standalone){.rsdl{display:none!important}}
html.rs-app .rsdl{display:none!important}
`;
const CSS = `<style id="rsn-css">${SHARED.css}${SITE_CSS}${SPOT_CSS}</style>`;

const esc = (s) => String(s).replace(/&(?![a-z]+;|#\d+;)/gi, "&amp;").replace(/"/g, "&quot;");
// a page of this site in a language: /<lang>/<path>, if that page exists in it, else the English page
function siteUrl(lang, p) {
  if (lang === "en") return p;
  const rel = p.replace(/^\//, "") + "index.html";
  return fs.existsSync(path.join(ROOT, lang, rel)) ? `/${lang}${p}` : p;
}

// The "Download the app" spot, above each page's footer: Google's own "Get it on Google Play" badge (their artwork as it
// comes, assets/badges/google-play/<lang>.png from Google's badge server, with their trademark line), linked to the
// Meeting Finder app's Play listing. Off until the app is live on Play: it is on the pages only while shared.json "play"
// (meeting-finder sitenav.mjs PLAY_URL) holds the listing, the same switch as the header's Get the App. Never inside
// the Android app or an installed copy (SPOT_CSS). An App Store badge goes beside it once APP_STORE_URL is set (its
// artwork, Apple's "Download on the App Store", in assets/badges/app-store/<lang>.svg).
const PLAY_LISTING = "https://play.google.com/store/apps/details?id=org.autogrow.meetingfinder";
const APP_STORE_URL = "";
const TRADEMARK = { play: "Google Play and the Google Play logo are trademarks of Google LLC.", appStore: "App Store is a service mark of Apple Inc." };
function spotHtml(lang, play = SHARED.play) {
  if (!play) return "";
  const w = SHARED.words[lang] || SHARED.words.en;
  const head = lang === "en" ? "Download the app" : w.app; // in the other languages, the header's own word for the app
  const badges = [`<a class="rsdl-play" href="${esc(play)}" rel="noopener"><img src="/assets/badges/google-play/${lang}.png" width="646" height="250" alt="${lang === "en" ? "Get it on Google Play" : `${esc(w.app)}: Google Play`}" loading="lazy"></a>`];
  if (APP_STORE_URL) badges.push(`<a class="rsdl-ios" href="${esc(APP_STORE_URL)}" rel="noopener"><img src="/assets/badges/app-store/${lang}.svg" alt="${esc(w.app)}: App Store" loading="lazy"></a>`);
  const tm = [TRADEMARK.play, APP_STORE_URL ? TRADEMARK.appStore : ""].filter(Boolean).join(" ");
  return `<section class="rsdl notranslate" translate="no" id="get-the-app" aria-label="${esc(head)}">
<h2 class="rsdl-h">${head}</h2>
<div class="rsdl-badges">${badges.join("")}</div>
<p class="rsdl-tm" lang="en">${tm}</p>
</section>
`;
}
const SPOT_RX = /<section class="rsdl[\s\S]*?<\/section>\n/;
// the spot on a page: before its footer, or taken off while it is switched off
function stampSpot(html, lang, play = SHARED.play) {
  html = html.replace(SPOT_RX, "");
  const spot = spotHtml(lang, play);
  return spot ? html.replace(/([ \t]*)<footer\b/, (m, ind) => `${spot}${m}`) : html;
}

function headerHtml(lang) {
  const w = SHARED.words[lang] || SHARED.words.en;
  const hlQ = w.hl ? `?hl=${encodeURIComponent(w.hl)}` : "";
  const map = `<a class="rsn-pill rsn-map" href="/meetings/find/${hlQ}">${w.map}</a>`;
  const online = `<a class="rsn-pill rsn-online" href="/online/${hlQ}">${w.online}</a>`;
  const about = `<a class="rsn-link" href="${siteUrl(lang, "/about/")}">${w.about}</a>`;
  const add = `<a class="rsn-give" href="${siteUrl(lang, "/add-meeting/")}">${w.add}</a>`;
  const app = SHARED.play ? `<a class="rsn-give rsn-getapp" href="${esc(SHARED.play)}" rel="noopener">${w.app}</a>` : "";
  const maps = w.maps.map(([href, name]) => `<a class="rsn-other" href="${href}${hlQ}">${name}</a>`).join("");
  return `<header class="rsn rsn-site notranslate" translate="no"><div class="rsn-in">
<a class="rsn-brand" href="${lang === "en" ? "/" : `/${lang}/`}" aria-label="${esc(w.home)}" title="${esc(w.home)}">Recovery Starts</a>
<nav class="rsn-desk" aria-label="${esc(w.main)}">
<div class="rsn-grp">${map}${online}</div>
<div class="rsn-grp rsn-sep">${about}${add}${app}</div>
</nav>
<details class="rsn-phone"><summary aria-label="${esc(w.menu)}"><span aria-hidden="true">☰</span></summary>
<div class="rsn-sheet"><div class="rsn-pills">${map}${online}</div><div class="rsn-pgroup">${about}${add}${app}</div><div class="rsn-pgroup rsn-maps">${maps}</div></div>
</details>
</div></header>
${SHARED.scripts.join("\n")}`;
}

// the old bar, or an earlier stamp of this one (with its two scripts); the 🌐 inside either is globe.mjs's to put back
const OLD_RX = /[ \t]*<nav class="nav">[\s\S]*?<\/nav>/;
const RX = /<header class="rsn rsn-site[\s\S]*?<\/header>\n(?:<script>\(function\(\)\{[\s\S]*?<\/script>\n?){0,2}/;
const CSS_RX = /<style id="rsn-css">[\s\S]*?<\/style>\n?/;

function stamp(html, lang, rel) {
  const has = RX.test(html) ? RX : OLD_RX.test(html) ? OLD_RX : null;
  if (!has) return html;
  // an earlier stamp's 🌐 stays where it was (globe.mjs restamps it anyway)
  const g = (html.match(has)[0].match(/<details class="rsn-drop rsn-globe">[\s\S]*?<\/details>/) || [""])[0];
  let h = headerHtml(lang);
  if (g) h = h.replace(`\n<details class="rsn-phone">`, `\n${g}\n<details class="rsn-phone">`);
  html = html.replace(has, () => h + (has === RX ? "\n" : ""));
  html = html.replace(CSS_RX, "");
  html = stampSpot(html, lang);
  return html.replace(/<\/head>/i, () => `${CSS}\n</head>`);
}

module.exports = { stamp, headerHtml, spotHtml, stampSpot, PLAY_LISTING, CSS, SHARED };
