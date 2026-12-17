// globe.mjs — the 🌐 language menu on every page that exists in more than one language. Each language is written in
// its own name and marked with its own lang. A click stores the choice in rs_hl (localStorage, cookie fallback), the
// key the meeting finder's hl.js also reads.
import { LANGS, tagOf } from "./lib.mjs";
const SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"></path></svg>`;
// The 🌐's look is the header's (scripts/header: the meeting finder's sitenav.mjs CSS), so it carries no style of its
// own any more; an old page's block is taken off when it is stamped.
export const GLOBE_CSS = "";
// here: the page's language; avail: { code: url } for every language this page exists in
export function globeHtml(here, avail) {
  const own = (c) => `lang="${tagOf(c)}"${LANGS[c].dir === "rtl" ? ' dir="rtl"' : ""}`;
  // always in LANGS order (English, Español, Português…), whichever language was built last
  const order = Object.keys(LANGS);
  const items = Object.entries(avail).filter(([c]) => c !== here).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b)).map(([c, u]) => `<a class="hl" href="${u}" data-hl="${c}" hreflang="${tagOf(c)}" ${own(c)}>${LANGS[c].name}</a>`).join("");
  // the header's 🌐, as the map pages have it (sitenav.mjs globe): the language's name beside the globe, the list under it
  return `<details class="rsn-drop rsn-globe"><summary aria-label="Language · Idioma · Langue · Sprache · زبان · Język">${SVG}<span class="rsn-cur" ${own(here)}>${LANGS[here].name}</span></summary><div class="rsn-panel rsn-langs"><span class="rsn-here" ${own(here)}>✓ ${LANGS[here].name}</span>${items}</div>${GO_JS}</details>`;
}
// One remembered choice across recoverystarts.com, /meetings and /online: a reader with rs_hl set ("pt" here, "pt-BR"
// from the meeting finder, matched on the part before the dash) who lands on a page in another language goes to this
// page in theirs, if the 🌐 lists it. Crawlers store nothing, so they get the page they asked for.
const GO_JS = `<script>/*rs-go*/(function(){try{var c=null;try{c=localStorage.getItem('rs_hl')}catch(e){}if(!c){var m=document.cookie.match(/(?:^|; )rs_hl=([^;]*)/);if(m)c=decodeURIComponent(m[1])}if(!c)return;c=String(c).toLowerCase().split('-')[0];var h=(document.documentElement.lang||'en').toLowerCase().split('-')[0];if(c===h)return;var d=document.currentScript&&document.currentScript.parentNode,a=d&&d.querySelector('a[data-hl="'+c+'"]');if(a&&a.getAttribute('href'))location.replace(a.getAttribute('href')+location.hash)}catch(e){}})();</script>`;
// The offer line's words, each in its own language (the meeting finder's sitenav.mjs OFFER_JS and i18n/es.mjs offer)
const OFFER = { en: ["This page is also in English.", "View in English"], es: ["Esta página también está en español.", "Ver en español"], pt: ["Esta página também está em português.", "Ver em português"], fr: ["Cette page existe aussi en français.", "Voir en français"], fa: ["این صفحه به فارسی هم هست.", "خواندن به فارسی"], pl: ["Ta strona jest też po polsku.", "Czytaj po polsku"], de: ["Diese Seite gibt es auch auf Deutsch.", "Auf Deutsch lesen"], sv: ["Den här sidan finns också på svenska.", "Läs på svenska"], nl: ["Deze pagina is er ook in het Nederlands.", "Lees in het Nederlands"], hi: ["यह पेज हिंदी में भी है।", "हिंदी में पढ़ें"], ja: ["このページは日本語でもお読みいただけます。", "日本語で読む"], ru: ["Эта страница есть и на русском.", "Читать на русском"], ar: ["هذه الصفحة متاحة بالعربية أيضًا.", "اقرأ بالعربية"], tr: ["Bu sayfa Türkçe olarak da var.", "Türkçe oku"], he: ["הדף הזה קיים גם בעברית.", "לקריאה בעברית"] };
// remember a pick (the meeting finder's hl.js reads rs_hl) — one line, no dependencies
export const GLOBE_JS = `<script>/*rs-globe*/document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.rsn-globe a[data-hl],.rsn-offer a[data-hl]');if(!a)return;var v=a.getAttribute('data-hl');try{localStorage.setItem('rs_hl',v)}catch(x){}try{document.cookie='rs_hl='+encodeURIComponent(v)+'; path=/; max-age=31536000; SameSite=Lax'}catch(x){}},true);
(function(){try{if(localStorage.getItem('rs_lang_offer')||localStorage.getItem('rs_hl'))return}catch(e){return}if(/(?:^|; )rs_hl=/.test(document.cookie))return;
var cur=(document.documentElement.lang||'en').toLowerCase().split('-')[0],want=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']).map(function(x){return String(x).toLowerCase().split('-')[0]});
if(!want[0]||want[0]===cur)return;var T=${JSON.stringify(OFFER)},pick=null;document.querySelectorAll('.rsn-globe a[data-hl]').forEach(function(a){var c=(a.getAttribute('data-hl')||'').split('-')[0];if(!pick&&T[c]&&want.indexOf(c)>-1)pick=a});if(!pick)return;
var c=pick.getAttribute('data-hl').split('-')[0],bar=document.createElement('div');bar.className='rsn-offer';bar.lang=pick.getAttribute('lang')||c;bar.dir=pick.getAttribute('dir')||'ltr';
var s=document.createElement('span');s.textContent=T[c][0];var a=document.createElement('a');a.href=pick.getAttribute('href');a.textContent=T[c][1];a.setAttribute('data-hl',pick.getAttribute('data-hl'));
var x=document.createElement('button');x.type='button';x.setAttribute('aria-label','×');x.textContent='×';function seen(){try{localStorage.setItem('rs_lang_offer','1')}catch(e){}}
a.addEventListener('click',seen);x.addEventListener('click',function(){seen();bar.remove()});bar.appendChild(s);bar.appendChild(a);bar.appendChild(x);document.body.appendChild(bar)})();</script>`;
// put the globe into a page's menu (replacing one already there), and its style and script once
export function stampGlobe(html, here, avail) {
  // (each removal takes the line break the stamp put before it, so stamping again changes nothing)
  html = html.replace(/\n[ \t]*<details class="rs-globe">[\s\S]*?<\/details>/, "").replace(/\n<details class="rsn-drop rsn-globe">[\s\S]*?<\/details>/, "").replace(/<style id="rs-globe-css">[\s\S]*?<\/style>\n/, "").replace(/\n?<script>\/\*rs-globe\*\/[\s\S]*?<\/script>/, "");
  if (Object.keys(avail).length < 2) return html;
  const g = globeHtml(here, avail);
  // in the header (scripts/header/header.js), before the ☰
  html = html.replace(/\n<details class="rsn-phone">/, (m) => `\n${g}${m}`);
  return (GLOBE_CSS ? html.replace(/<\/head>/i, () => `${GLOBE_CSS}\n</head>`) : html).replace(/<\/body>/i, () => `\n${GLOBE_JS}</body>`);
}
