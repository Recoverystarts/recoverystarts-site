#!/usr/bin/env node
/**
 * home-bar.js — THE top bar of the homepage, /add-meeting/ and /meetings/, defined once here and stamped on all three.
 *
 * The bar: the brand, the ☰ toggle, Meetings Map · Online Meetings · Add a Meeting, then the language globe. The
 * globe is each page's own (scripts/i18n/globe.mjs stamps it with links to that page in every language), so it is
 * kept from the page and put back right after </ul>, where the globe build puts it.
 *
 * fix-nav.js calls stamp() on these pages; this script can also be run on its own:
 * Usage: node scripts/home-bar.js           stamp the bar on the three pages
 *        node scripts/home-bar.js --check   change nothing; exit 1 if any page's bar differs from BAR
 */
const fs = require("fs");
const path = require("path");

const PAGES = ["index.html", "add-meeting/index.html", "meetings/index.html"];

const BAR = `  <nav class="nav"><div class="nav-inner">
    <a href="/" class="nav-brand">Recovery Starts</a>
    <button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="nav-menu" onclick="document.querySelector('.nav-links').classList.toggle('open');this.setAttribute('aria-expanded',document.querySelector('.nav-links').classList.contains('open'))">☰</button>
    <ul class="nav-links" id="nav-menu">
      <li><a href="/" class="nav-cta nav-cta-map">Meetings Map</a></li>
      <li><a href="/#online" class="nav-cta nav-cta-online">Online Meetings</a></li>
      <li class="nav-group-start nav-util"><a href="/add-meeting/" class="nav-add-meeting">Add a Meeting</a></li>
    </ul>`;

const NAV_RX = /[ \t]*<nav class="nav">[\s\S]*?<\/nav>/;
const GLOBE_RX = /<details class="rs-globe">[\s\S]*?<\/details>/;

// one page's HTML → the HTML with the shared bar (its own globe kept); unchanged if it has no bar to replace
function stamp(html) {
  const nav = html.match(NAV_RX);
  if (!nav) return html;
  const globe = nav[0].match(GLOBE_RX);
  const want = `${BAR}${globe ? `\n    ${globe[0]}` : ""}\n  </div></nav>`;
  return html.replace(NAV_RX, () => want);
}

module.exports = { PAGES, BAR, stamp };

if (require.main === module) {
  const ROOT = path.join(__dirname, "..");
  const CHECK = process.argv.includes("--check");
  let bad = 0;
  for (const rel of PAGES) {
    const file = path.join(ROOT, rel);
    const html = fs.readFileSync(file, "utf8");
    if (!NAV_RX.test(html)) { console.log(`  ${rel}: no bar found`); bad++; continue; }
    const out = stamp(html);
    if (out === html) { console.log(`  ${rel}: bar up to date`); continue; }
    if (CHECK) { console.log(`  ${rel}: bar differs from scripts/home-bar.js`); bad++; continue; }
    fs.writeFileSync(file, out);
    console.log(`  ${rel}: bar stamped`);
  }
  if (bad) process.exit(1);
}
