/**
 * header.js — puts the one header (rs-shell/shell.cjs, filled in by rs-shell/render.cjs) on this site's pages, with this
 * site's addresses, and the "Download the app" spot above each page's footer while the shell's `play` switch is set.
 * The map and online pages render the same shell on their own servers (meeting-finder reads rs-shell/shell.json).
 *
 * stamp(html, lang, rel): one page (replacing the old nav.nav or an earlier stamp; the 🌐 inside is globe.mjs's to put
 * back). scripts/header/stamp.mjs runs it on every page, scripts/i18n/build.mjs on each page it writes; CI fails a
 * change whose pages don't match the shell (stamp.mjs --check).
 */
const fs = require("fs");
const path = require("path");
const SHELL = require("../../rs-shell/shell.cjs");
const R = require("../../rs-shell/render.cjs");

const ROOT = path.join(__dirname, "..", "..");
// this site's language folders → the shell's (the map pages') language codes
const CODE = { en: "en", es: "es", pt: "pt-BR", fr: "fr", fa: "fa", pl: "pl", de: "de", sv: "sv", nl: "nl", hi: "hi", ja: "ja", ru: "ru", ar: "ar", tr: "tr", he: "he", it: "it", da: "da", nb: "nb", fi: "fi" };

// this site's own rules on top of the shell's: the bar stays fixed at the top as the old one did (style.css leaves
// var(--nav-height) for it), and the language offer line sits under it
const SITE_CSS = `
:root{--nav-height:61px}
.rsn-site{position:fixed;left:0;right:0;top:0;z-index:1000}
body>.rsn-offer{position:fixed;top:var(--nav-height);left:0;right:0;z-index:999}
`;
// the shell's look, this site's rules, and the shell's head script (the Android app's mark, before anything paints)
const CSS = `<style id="rsn-css">${SHELL.css}${SITE_CSS}</style>${SHELL.head ? "\n" + SHELL.head : ""}`;

// a page of this site in a language: /<lang>/<path>, if that page exists in it, else the English page
function siteUrl(lang, p) {
  if (lang === "en") return p;
  return fs.existsSync(path.join(ROOT, lang, p.replace(/^\//, ""), "index.html")) ? `/${lang}${p}` : p;
}
function headerHtml(lang, globe = "") {
  const code = CODE[lang] || "en", hlQ = code === "en" ? "" : `?hl=${encodeURIComponent(code)}`;
  return R.header(SHELL, {
    code, hlQ, globe, cls: " rsn-site notranslate", attrs: ' translate="no"',
    links: { home: lang === "en" ? "/" : `/${lang}/`, map: `/meetings/find/${hlQ}`, online: `/online/${hlQ}`, about: siteUrl(lang, "/about/"), add: siteUrl(lang, "/add-meeting/") },
  }) + "\n" + SHELL.scripts;
}
const spotHtml = (lang) => R.spot(SHELL, CODE[lang] || "en");

// the old bar, or an earlier stamp of this one (with the scripts after it)
const OLD_RX = /[ \t]*<nav class="nav">[\s\S]*?<\/nav>/;
// (\r?\n: a Windows checkout has CRLF line ends)
const RX = /<header class="rsn rsn-site[\s\S]*?<\/header>\r?\n(?:<script>\(function\(\)\{[\s\S]*?<\/script>\r?\n?){0,2}(?:<script>\/\*rsn-\w+\*\/[\s\S]*?<\/script>\r?\n?)*/; // the shell's two scripts, then the ones it names (rsn-langbox, rsn-auto)
const CSS_RX = /<style id="rsn-css">[\s\S]*?<\/style>\r?\n?(?:<script id="rsn-twa">[\s\S]*?<\/script>\r?\n?)?/; // the style and the head script after it
const SPOT_RX = /<section class="rsdl[\s\S]*?<\/section>\r?\n/;

// the /app/ page marks where its own badge goes: the spot's badge and trademark line, in the page's language. That page
// gets no spot below it, and its map link and in-app redirect go to the map in its language (the header's map link).
const BADGE_RX = /<!--rs-app-badge-->[\s\S]*?<!--\/rs-app-badge-->/;
function stampAppPage(html, lang) {
  const spot = spotHtml(lang);
  const badge = (spot.match(/<div class="rsdl-badges">[\s\S]*?<\/div>\r?\n?<p class="rsdl-tm"[\s\S]*?<\/p>/) || [""])[0];
  const map = (headerHtml(lang, "").match(/class="rsn-pill rsn-map[^"]*" href="([^"]*)"/) || [, "/meetings/find/"])[1];
  return html
    .replace(BADGE_RX, () => `<!--rs-app-badge-->${badge}<!--/rs-app-badge-->`)
    .replace(/(<a class="rsapp-map" href=")[^"]*"/, (m, a) => `${a}${map}"`)
    .replace(/(<script id="rs-app-go">[\s\S]*?M=")[^"]*"/, (m, a) => `${a}${map}"`);
}
function stampSpot(html, lang) {
  html = html.replace(SPOT_RX, "");
  if (BADGE_RX.test(html)) return stampAppPage(html, lang);
  const spot = spotHtml(lang);
  return spot ? html.replace(/[ \t]*<footer\b/, (m) => `${spot}${m}`) : html;
}
function stamp(html, lang, rel) {
  const has = RX.test(html) ? RX : OLD_RX.test(html) ? OLD_RX : null;
  if (!has) return html;
  const g = (html.match(has)[0].match(/<details class="rsn-drop rsn-globe">[\s\S]*?<\/details>/) || [""])[0];
  html = html.replace(has, () => headerHtml(lang, g) + (has === RX ? "\n" : ""));
  html = stampSpot(html.replace(CSS_RX, ""), lang);
  return html.replace(/<\/head>/i, () => `${CSS}\n</head>`);
}

module.exports = { stamp, headerHtml, spotHtml, stampSpot, CSS, SHELL, R, CODE };
