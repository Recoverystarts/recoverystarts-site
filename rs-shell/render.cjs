/**
 * rs-shell/render.cjs — fills in rs-shell/shell.cjs's templates (the header, the 🌐, the app spot). Pure functions, no
 * imports: the website's build uses this file, and meeting-finder keeps the same file (server/rs-render.cjs) to fill in
 * the shell.json its servers read. A page passes its own addresses; the look, markup and words are the shell's.
 */
const fill = (t, v) => String(t).replace(/\{\{(\w+)\}\}/g, (m, k) => (v[k] == null ? "" : String(v[k])));
const text = (s) => String(s).replace(/&(?![a-z]+;|#\d+;)/gi, "&amp;").replace(/</g, "&lt;");
const attr = (s) => text(s).replace(/"/g, "&quot;");
const words = (shell, code) => shell.words[code] || shell.words.en;

// o: { code (the language, as the map pages name it: en, pt-BR …), links: { home, map, online, about, add },
//      on ("map" | "online" | null), here (the map the page is on, left out of the ☰), mapHref(key, path) (a map's
//      address on this page; default its path), hlQ (added to each map's address), globe (its HTML, or ""),
//      cls (more classes for <header>, with a leading space), attrs (more attributes, with a leading space) }
function header(shell, o) {
  const w = words(shell, o.code), T = shell.templates;
  const a = (k, href, t, on) => fill(T[k], { href: attr(href), text: text(t), on: on ? " rsn-on" : "" });
  const maps = shell.maps.map(([k, p], i) => (k === o.here ? "" : fill(T.other, { href: attr((o.mapHref ? o.mapHref(k, p) : p) + (o.hlQ || "")), text: text(w.maps[i]) }))).join("");
  return fill(T.header, {
    cls: "", class: o.cls || "", attrs: o.attrs || "", home: attr(o.links.home), w_home: attr(w.home), w_main: attr(w.main), w_menu: attr(w.menu),
    map: a("map", o.links.map, w.map, o.on === "map"), online: a("online", o.links.online, w.online, o.on === "online"),
    about: a("about", o.links.about, w.about), add: a("add", o.links.add, w.add),
    app: shell.play ? a("app", shell.play, w.app) : "",
    globe: o.globe ? o.globe + "\n" : "", maps, stores: stores(shell, o.code),
  });
}
// the store badges beside the name (templates.store): Google Play's while play is set, the App Store's beside it once
// appStore is; the artwork in the page's language, the alt text as the "Download the app" spot words it
function stores(shell, code) {
  const T = shell.templates;
  if (!shell.play || !T.store) return "";
  const w = words(shell, code), site = w.site || "en", en = !code || code === "en";
  let out = fill(T.store, { kind: "play", href: attr(shell.play), folder: "google-play", site, ext: "png", size: ' width="646" height="250"', alt: attr(en ? "Get it on Google Play" : `${w.app}: Google Play`) });
  if (shell.appStore) out += fill(T.store, { kind: "ios", href: attr(shell.appStore), folder: "app-store", site, ext: "svg", size: "", alt: attr(en ? "Download on the App Store" : `${w.app}: App Store`) });
  return `<span class="rsn-stores">${out}</span>`;
}
// the 🌐: own (the lang / dir attributes of the page's language), name (its own name), links (lang() of each other
// language), extra (HTML after the list, inside the 🌐)
const globe = (shell, g) => fill(shell.templates.globe, { own: g.own, name: text(g.name), links: g.links, extra: g.extra || "" });
const lang = (shell, l) => fill(shell.templates.lang, { href: attr(l.href), code: attr(l.code), tag: attr(l.tag), own: l.own, name: text(l.name) });
// the "Download the app" spot: nothing until shell.play is set
function spot(shell, code) {
  if (!shell.play) return "";
  const w = words(shell, code), T = shell.templates;
  const site = w.site || "en";
  const badges = [fill(T.play, { href: attr(shell.play), site, alt: attr(code === "en" ? "Get it on Google Play" : `${w.app}: Google Play`) })];
  const tm = [shell.trademarks.play];
  if (shell.appStore) { badges.push(fill(T.appStore, { href: attr(shell.appStore), site, alt: attr(code === "en" ? "Download on the App Store" : `${w.app}: App Store`) })); tm.push(shell.trademarks.appStore); }
  return fill(T.spot, { w_spot: attr(w.spot), badges: badges.join(""), trademarks: text(tm.join(" ")) });
}
module.exports = { fill, header, globe, lang, spot, words, stores };
