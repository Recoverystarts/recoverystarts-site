// sync.mjs — bring the one header's look, scripts and words over from the meeting finder.
// node scripts/header/sync.mjs <path to a meeting-finder checkout>
// The header on every page of recoverystarts.com is meeting-finder's server/sitenav.mjs: the map and online pages
// render it there; this site's pages wear the same markup (scripts/header/header.js) and read its CSS, its two small
// scripts and its words from scripts/header/shared.json, which this writes. Run it after sitenav.mjs changes, then
// node scripts/header/stamp.mjs.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";

const MF = path.resolve(process.argv[2] || "../meeting-finder");
const nav = await import(pathToFileURL(path.join(MF, "server", "sitenav.mjs")).href);
const { tr, LANGS } = await import(pathToFileURL(path.join(MF, "server", "i18n.mjs")).href);
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "shared.json");

// this site's language codes → the meeting finder's
const CODES = { en: "en", es: "es", pt: "pt-BR", fr: "fr", fa: "fa", pl: "pl", de: "de", sv: "sv", nl: "nl", hi: "hi", ja: "ja", ru: "ru", ar: "ar", tr: "tr", he: "he" };
const words = {};
for (const [site, code] of Object.entries(CODES)) {
  const L = Object.values(LANGS).find((x) => x?.code === code);
  if (!L) throw new Error(`meeting-finder has no language ${code}`);
  const t = (k, en) => tr(L, k, en);
  const [about, app] = nav.navMore(L);
  // the five maps, by the chooser's names: otherMaps with a "here" that is none of them lists all five
  const maps = [...nav.otherMaps(L, "", "none").matchAll(/<a class="rsn-other" href="([^"]*)">([^<]*)<\/a>/g)].map((m) => [m[1].replace(/^\/\/recoverystarts\.com/, ""), m[2]]);
  if (maps.length !== 5) throw new Error(`${code}: ${maps.length} maps`);
  words[site] = { home: t("nav.home", "Home"), main: t("nav.main", "Main"), menu: t("nav.menu", "Menu"), map: t("nav.meetingsMap", "Meetings Map"), online: t("nav.onlineMeetings", "Online Meetings"), about, add: t("nav.addMeeting", "Add a Meeting"), app, maps, hl: code === "en" ? "" : code };
}
// the bar's two scripts (fit + in-app, and closing an open 🌐), as siteNav writes them after </header>
const en = Object.values(LANGS).find((x) => x?.code === "es");
const html = nav.siteNav({ L: { ...en, alt: true } });
const scripts = [...html.matchAll(/<script>\(function\(\)\{[\s\S]*?<\/script>/g)].map((m) => m[0]).filter((s) => !s.includes("rs_lang_offer"));
if (scripts.length !== 2 || !scripts[0].includes("rs-app") || !scripts[1].includes(".rsn-drop")) throw new Error("sitenav.mjs's scripts changed shape");
let commit = "";
try { commit = execSync("git rev-parse HEAD", { cwd: MF }).toString().trim(); } catch {}
fs.writeFileSync(OUT, JSON.stringify({ from: "Recoverystarts/meeting-finder server/sitenav.mjs", commit, css: nav.SITENAV_CSS, play: nav.PLAY_URL ?? "", scripts, words }, null, 1) + "\n");
console.log(`header: shared.json from meeting-finder ${commit.slice(0, 7)} (${Object.keys(words).length} languages)`);
