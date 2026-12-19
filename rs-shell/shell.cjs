/**
 * rs-shell/shell.cjs — THE header of every page on recoverystarts.com, its language control (the 🌐) and the
 * "Download the app" spot: one piece for both deploys.
 *
 * The website's pages (this repo, Cloudflare Pages) are stamped from it at every Pages build (scripts/pages-dist.sh →
 * scripts/header/stamp.mjs). The map and online pages (meeting-finder, Railway) render it on their servers: they read
 * https://recoverystarts-site.pages.dev/rs-shell/shell.json (this file as data, written by the same build) every few
 * minutes, and keep a copy for when it can't be reached. So a change here reaches every page of the site: the website
 * at its next deploy, the maps minutes after that. The fill-in is rs-shell/render.cjs (a copy lives in meeting-finder).
 *
 * Data only: CSS, the browser's two small scripts, HTML templates with {{blanks}}, words in every language, the
 * maps, and the switches. Nothing here runs on a server.
 */
module.exports = {
  // Meeting Finder on Google Play (live since 2026-12-17): the header shows Get the App and every website page gets the
  // "Download the app" spot (never inside the Android app or an installed copy). Empty takes both away.
  play: "https://play.google.com/store/apps/details?id=org.autogrow.meetingfinder",
  // the App Store listing, once there is one: its badge joins the spot (Apple's artwork in /assets/badges/app-store/)
  appStore: "",

  css: `
:root{--rsn-h:60px}
.rsn{position:sticky;top:0;z-index:900;background:rgba(4,6,13,.94);border-bottom:1px solid rgba(255,255,255,.08);font-family:Outfit,system-ui,sans-serif;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.rsn a{text-decoration:none}
.rsn-in{max-width:1400px;margin:0 auto;padding:0 16px;min-height:60px;display:flex;align-items:center;gap:14px}
/* just the name, then the store badges (Derick, 2026-12-18: no logo tile, a smaller name) */
.rsn-brand{display:inline-flex;align-items:center;color:#F2F4FF;font-weight:600;font-size:14px;white-space:nowrap}
.rsn-brand:hover{color:#2DD4BF}
.rsn-desk{flex:1;display:flex;align-items:center;justify-content:flex-end;gap:12px}
.rsn-grp{display:flex;align-items:center;gap:12px}
.rsn-sep{border-left:1px solid rgba(255,255,255,.13);padding-left:12px}
.rsn-pill{white-space:nowrap;padding:5px 13px;border-radius:999px;font-size:13px;font-weight:600;border:1px solid rgba(45,212,191,.55);background:rgba(45,212,191,.12);color:#2DD4BF}
.rsn-map{background:rgba(167,139,250,.12);border-color:rgba(167,139,250,.55);color:#C4B5FD}
.rsn-online{background:rgba(59,130,246,.16);border-color:rgba(59,130,246,.55);color:#BFDBFE}
.rsn-pill:hover,.rsn-on{filter:brightness(1.18)}
.rsn-on{box-shadow:0 0 16px rgba(167,139,250,.35)}
.rsn-drop summary{color:#D0D7EE;font-size:14px;white-space:nowrap;cursor:pointer}
.rsn-drop summary:hover{color:#2DD4BF}
.rsn-give{color:#2DD4BF;font-size:13px;font-weight:600;white-space:nowrap}
.rsn-give:hover{color:#5EEAD4}
.rsn-link{color:#D0D7EE;font-size:13px;font-weight:600;white-space:nowrap}
.rsn-link:hover{color:#2DD4BF}
/* inside the Android app (or an installed copy) there is no app to get */
@media (display-mode: standalone){.rsn-getapp{display:none!important}}
html.rs-app .rsn-getapp{display:none!important}
/* the store badges beside the name (templates.store): Google's own "Get it on Google Play" artwork, and the App Store's
   beside it once appStore is set. On the website only, never inside the app: html.rs-twa (the head script below, and the map
   pages' own gate), html.rs-app and an installed copy hide them. On a wide screen they take the place of Get the App. */
.rsn-stores{display:inline-flex;align-items:center;gap:6px;flex:none}
.rsn-store{display:block;line-height:0;border-radius:6px}
.rsn-store img{display:block;height:40px;width:auto}
.rsn-store:focus-visible{outline:2px solid #2DD4BF;outline-offset:2px}
.rsn-desk .rsn-getapp{display:none}
html.rs-twa .rsn-stores,html.rs-app .rsn-stores{display:none!important}
@media (display-mode: standalone){.rsn-stores{display:none!important}}
.rsn-lang a{color:#9AA5C0;font-size:13px;margin-left:8px}
.rsn-drop{position:relative}
.rsn-drop summary{list-style:none}
.rsn-drop summary::-webkit-details-marker{display:none}
.rsn-drop summary::after{content:"▾";font-size:10px;margin-left:5px;color:#9AA5C0}
.rsn-panel{position:absolute;top:calc(100% + 14px);left:50%;transform:translateX(-50%);min-width:230px;background:#0E111C;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:8px;box-shadow:0 24px 56px rgba(0,0,0,.55);display:flex;flex-direction:column}
.rsn-panel a{padding:8px 10px;border-radius:8px;color:#D0D7EE;font-size:14px}
.rsn-panel a:hover{background:rgba(45,212,191,.10);color:#2DD4BF}
.rsn-phone{display:none;margin-left:auto}
.rsn-phone summary{list-style:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:12px;color:#F2F4FF;font-size:22px;cursor:pointer}
.rsn-phone summary::-webkit-details-marker{display:none}
.rsn-sheet{position:absolute;left:0;right:0;top:100%;z-index:901;background:#04060D;border-bottom:1px solid rgba(255,255,255,.1);padding:14px 18px 20px;max-height:calc(100vh - 60px);overflow-y:auto;display:flex;flex-direction:column;gap:14px}
.rsn-pills{display:flex;gap:8px;flex-wrap:wrap}
.rsn-pills .rsn-pill{flex:1 1 140px;text-align:center;padding:10px 12px;font-size:14px}
.rsn-pgroup{display:flex;flex-direction:column;border-top:1px solid rgba(255,255,255,.08);padding-top:10px}
.rsn-pgroup a{padding:9px 0;color:#D0D7EE;font-size:16px}
.rsn-pgroup a.rsn-give{color:#2DD4BF}
.rsn-pgroup a.rsn-pill{align-self:flex-start;margin-top:6px;padding:8px 16px;font-size:14px}
.rsn-pgroup.rsn-lang{flex-direction:row;gap:14px}
.rsn-pgroup.rsn-lang a{margin:0}
.rsn-globe summary{display:flex;align-items:center;gap:6px;min-height:40px;padding:0 10px;border:1px solid rgba(255,255,255,.18);border-radius:999px;color:#F2F4FF;font-size:13px}
.rsn-globe summary::after{content:none}
.rsn-globe .rsn-panel{left:auto;right:0;transform:none;min-width:180px}
.rsn-here{padding:8px 10px;color:#2DD4BF;font-size:14px;font-weight:600}
.rsn-langs a{font-size:15px}
.rsn-langs a:lang(hi),.rsn-langs a:lang(ru),.rsn-langs a:lang(he){font-family:system-ui,sans-serif}
.rsn-offer{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;background:#0E3B36;color:#E6FFFA;padding:8px 16px;font:14px/1.4 Outfit,system-ui,sans-serif}
.rsn-offer a{color:#5EEAD4;font-weight:600;text-decoration:underline}
.rsn-offer button{background:none;border:0;color:inherit;font-size:22px;line-height:1;min-width:36px;min-height:36px;cursor:pointer}
/* any width where the bar's words don't fit (a longer language, a big font): rsn-snug hides the globe's word and tightens
   the gaps; if they still don't fit, rsn-tight takes the phone layout. Set by the few lines in siteNav that measure it. */
.rsn-snug .rsn-cur{display:none}.rsn-snug .rsn-desk,.rsn-snug .rsn-grp{gap:10px}.rsn-snug .rsn-sep{padding-left:10px}
.rsn-tight .rsn-desk{display:none}.rsn-tight .rsn-phone{display:block}.rsn-tight .rsn-globe{margin-left:auto}.rsn-tight .rsn-globe+.rsn-phone{margin-left:0}
@media (max-width:1180px){.rsn-desk{display:none}.rsn-phone{display:block}.rsn-globe{margin-left:auto}.rsn-globe+.rsn-phone{margin-left:0}}
@media (max-width:420px){.rsn-cur{display:none}}
/* phones: the name and the badge share the room; a 360px phone keeps the menu inside the bar, and under 360px both stay */
@media (max-width:600px){.rsn-in{gap:8px;padding:0 10px}.rsn-brand{font-size:12.5px}.rsn-store img{height:32px}}
@media (max-width:380px){.rsn-in{gap:6px}.rsn-brand{font-size:11px}.rsn-store img{height:30px}}
@media (max-width:359px){.rsn-in{gap:4px;padding:0 8px}.rsn-brand{font-size:10px}.rsn-store img{height:26px}}

.rsdl{max-width:760px;margin:56px auto 40px;padding:0 16px;text-align:center;font-family:Outfit,system-ui,sans-serif}
.rsdl-h{font-size:22px;font-weight:600;color:#F2F4FF;margin:0 0 14px}
.rsdl-badges{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap}
.rsdl-badges img{display:block;height:64px;width:auto}
.rsdl-tm{margin:12px 0 0;font-size:12px;color:#9AA5C0}
@media (display-mode: standalone){.rsdl{display:none!important}}
html.rs-app .rsdl{display:none!important}
`,

  // in <head>, before anything paints: the Android app's mark (html.rs-twa), from its start address (?src=twa), its own
  // android-app:// referrer, or the tab's sessionStorage rs_twa, which the map pages keep (meeting-finder server/adsense.mjs
  // APP_GATE marks their pages the same way). The store badges hide by it.
  head: `<script id="rsn-twa">(function(){try{var s=sessionStorage;if(document.referrer.indexOf('android-app://org.autogrow.meetingfinder')===0||/[?&]src=twa(?:&|$)/.test(location.search))s.setItem('rs_twa','1');if(s.getItem('rs_twa'))document.documentElement.classList.add('rs-twa')}catch(e){}})();</script>`,

  // after </header>: measure the bar (rsn-snug / rsn-tight), mark a visit from inside the app (rs-app), close an open 🌐
  scripts: `<script>(function(){try{if(/^android-app:/.test(document.referrer))sessionStorage.setItem('rs_app','1');if(sessionStorage.getItem('rs_app')||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)document.documentElement.classList.add('rs-app')}catch(e){}var h=document.querySelector('header.rsn'),i=h&&h.querySelector('.rsn-in');function over(){return i.scrollWidth>i.clientWidth+1}function fit(){if(!i)return;h.classList.remove('rsn-tight','rsn-snug');if(over())h.classList.add('rsn-snug');if(over())h.classList.add('rsn-tight')}fit();addEventListener('resize',fit);addEventListener('load',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit)})();</script>
<script>(function(){var d=document.querySelectorAll('.rsn-drop');document.addEventListener('click',function(e){d.forEach(function(x){if(!x.contains(e.target))x.removeAttribute('open')})});document.addEventListener('keydown',function(e){if(e.key==='Escape')d.forEach(function(x){x.removeAttribute('open')})})})();</script>`,

  templates: {
    header: `<header class="rsn{{class}}"{{attrs}}><div class="rsn-in">
<a class="rsn-brand" href="{{home}}" aria-label="{{w_home}}" title="{{w_home}}">Recovery Starts</a>{{stores}}
<nav class="rsn-desk" aria-label="{{w_main}}">
<div class="rsn-grp">{{map}}{{online}}</div>
<div class="rsn-grp rsn-sep">{{about}}{{add}}{{app}}</div>
</nav>
{{globe}}<details class="rsn-phone"><summary aria-label="{{w_menu}}"><span aria-hidden="true">☰</span></summary>
<div class="rsn-sheet"><div class="rsn-pills">{{map}}{{online}}</div><div class="rsn-pgroup">{{about}}{{add}}{{app}}</div><div class="rsn-pgroup rsn-maps">{{maps}}</div></div>
</details>
</div></header>`,
    map: `<a class="rsn-pill rsn-map{{on}}" href="{{href}}">{{text}}</a>`,
    online: `<a class="rsn-pill rsn-online{{on}}" href="{{href}}">{{text}}</a>`,
    about: `<a class="rsn-link" href="{{href}}">{{text}}</a>`,
    add: `<a class="rsn-give" href="{{href}}">{{text}}</a>`,
    app: `<a class="rsn-give rsn-getapp" href="{{href}}" rel="noopener">{{text}}</a>`,
    other: `<a class="rsn-other" href="{{href}}">{{text}}</a>`,
    globe: `<details class="rsn-drop rsn-globe"><summary aria-label="Language · Idioma · Langue · زبان · Język · Sprache · Språk · Taal · भाषा · 言語 · Язык · اللغة · Dil · שפה"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"></path></svg><span class="rsn-cur" {{own}}>{{name}}</span></summary><div class="rsn-panel rsn-langs"><span class="rsn-here" {{own}}>✓ {{name}}</span>{{links}}</div>{{extra}}</details>`,
    lang: `<a class="hl" href="{{href}}" data-hl="{{code}}" hreflang="{{tag}}" {{own}}>{{name}}</a>`,
    spot: `<section class="rsdl notranslate" translate="no" id="get-the-app" aria-label="{{w_spot}}">
<h2 class="rsdl-h">{{w_spot}}</h2>
<div class="rsdl-badges">{{badges}}</div>
<p class="rsdl-tm" lang="en">{{trademarks}}</p>
</section>
`,
    play: `<a class="rsdl-play" href="{{href}}" rel="noopener"><img src="https://recoverystarts.com/assets/badges/google-play/{{site}}.png" width="646" height="250" alt="{{alt}}" loading="lazy"></a>`,
    // a store badge in the bar (render.cjs stores): kind play / ios, folder google-play / app-store, ext png / svg
    store: `<a class="rsn-store rsn-{{kind}}" href="{{href}}" rel="noopener"><img src="https://recoverystarts.com/assets/badges/{{folder}}/{{site}}.{{ext}}"{{size}} alt="{{alt}}"></a>`,
    appStore: `<a class="rsdl-ios" href="{{href}}" rel="noopener"><img src="https://recoverystarts.com/assets/badges/app-store/{{site}}.svg" alt="{{alt}}" loading="lazy"></a>`,
  },
  trademarks: { play: "Google Play and the Google Play logo are trademarks of Google LLC.", appStore: "App Store is a service mark of Apple Inc." },

  // the five maps, in the ☰ (a page leaves out the one it is on), named in each language as below
  maps: [["meetings", "/meetings/find/"], ["family", "/family/find/"], ["substances", "/substances/find/"], ["behaviors", "/behaviors/find/"], ["balance", "/balance/find/"]],

  // each language: the bar's words, the maps' names (in the order above), the spot's heading, and the website's own
  // folder for it (/es/, /pt/ …). Keys are the map pages' language codes.
  words: {
  "en": {"home": "Home", "main": "Main", "menu": "Menu", "map": "Meetings Map", "online": "Online Meetings", "about": "About", "add": "Add a Meeting", "app": "Get the App", "maps": ["Main map", "Family & friends", "Substances", "Behaviors", "Balance"], "spot": "Download the app", "site": "en"},
  "es": {"home": "Inicio", "main": "Principal", "menu": "Menú", "map": "Mapa de reuniones", "online": "Reuniones en línea", "about": "Quiénes somos", "add": "Agregar reunión", "app": "La app", "maps": ["Mapa principal", "Familiares y amigos", "Sustancias", "Conductas", "Equilibrio"], "spot": "La app", "site": "es"},
  "pt-BR": {"home": "Início", "main": "Principal", "menu": "Menu", "map": "Mapa de reuniões", "online": "Reuniões on-line", "about": "Quem somos", "add": "Adicionar uma reunião", "app": "Baixe o app", "maps": ["Mapa principal", "Familiares e amigos", "Substâncias", "Comportamentos", "Equilíbrio"], "spot": "Baixe o app", "site": "pt"},
  "fr": {"home": "Accueil", "main": "Principal", "menu": "Menu", "map": "Carte des réunions", "online": "Réunions en ligne", "about": "À propos", "add": "Ajouter une réunion", "app": "L’appli", "maps": ["Carte principale", "Famille et amis", "Substances", "Comportements", "Équilibre"], "spot": "L’appli", "site": "fr"},
  "fa": {"home": "خانه", "main": "اصلی", "menu": "منو", "map": "نقشهٔ جلسه‌ها", "online": "جلسه‌های آنلاین", "about": "دربارهٔ ما", "add": "افزودن جلسه", "app": "اپلیکیشن", "maps": ["نقشهٔ اصلی", "خانواده و دوستان", "مواد", "رفتارها", "تعادل"], "spot": "اپلیکیشن", "site": "fa"},
  "pl": {"home": "Strona główna", "main": "Menu główne", "menu": "Otwórz lub zamknij menu", "map": "Mapa mityngów", "online": "Mityngi online", "about": "O nas", "add": "Dodaj mityng", "app": "Aplikacja", "maps": ["Mapa główna", "Rodzina i przyjaciele", "Substancje", "Zachowania", "Równowaga"], "spot": "Aplikacja", "site": "pl"},
  "de": {"home": "Startseite", "main": "Hauptmenü", "menu": "Menü öffnen oder schließen", "map": "Meeting-Karte", "online": "Online-Meetings", "about": "Über uns", "add": "Meeting melden", "app": "App", "maps": ["Hauptkarte", "Angehörige & Freunde", "Substanzen", "Verhalten", "Balance"], "spot": "App", "site": "de"},
  "sv": {"home": "Hem", "main": "Huvudmeny", "menu": "Öppna eller stäng menyn", "map": "Möteskarta", "online": "Onlinemöten", "about": "Om oss", "add": "Lägg till ett möte", "app": "Appen", "maps": ["Huvudkarta", "Familj och vänner", "Substanser", "Beteenden", "Balans"], "spot": "Appen", "site": "sv"},
  "nl": {"home": "Home", "main": "Hoofdmenu", "menu": "Menu openen of sluiten", "map": "Meetingkaart", "online": "Online meetings", "about": "Over ons", "add": "Meeting toevoegen", "app": "De app", "maps": ["Hoofdkaart", "Familie en vrienden", "Middelen", "Gedrag", "Balans"], "spot": "De app", "site": "nl"},
  "hi": {"home": "होम", "main": "मुख्य मेन्यू", "menu": "मेन्यू खोलें या बंद करें", "map": "मीटिंग्स का नक्शा", "online": "ऑनलाइन मीटिंग्स", "about": "हमारे बारे में", "add": "मीटिंग जोड़ें", "app": "ऐप पाएँ", "maps": ["मुख्य नक्शा", "परिवार और दोस्त", "नशीले पदार्थ", "व्यवहार", "संतुलन"], "spot": "ऐप पाएँ", "site": "hi"},
  "ja": {"home": "ホーム", "main": "メインメニュー", "menu": "メニューを開く／閉じる", "map": "ミーティングマップ", "online": "オンラインミーティング", "about": "このサイトについて", "add": "ミーティングを知らせる", "app": "アプリを入手", "maps": ["メインマップ", "家族・友人", "物質", "行動", "バランス"], "spot": "アプリを入手", "site": "ja"},
  "ru": {"home": "Главная", "main": "Главное меню", "menu": "Открыть или закрыть меню", "map": "Карта собраний", "online": "Онлайн-собрания", "about": "О проекте", "add": "Добавить собрание", "app": "Скачать приложение", "maps": ["Основная карта", "Родные и друзья", "Вещества", "Поведение", "Баланс"], "spot": "Скачать приложение", "site": "ru"},
  "ar": {"home": "الرئيسية", "main": "القائمة الرئيسية", "menu": "فتح القائمة أو إغلاقها", "map": "خريطة الاجتماعات", "online": "اجتماعات عبر الإنترنت", "about": "من نحن", "add": "أضف اجتماعًا", "app": "حمّل التطبيق", "maps": ["الخريطة الرئيسية", "الأسرة والأصدقاء", "المواد", "السلوكيات", "التوازن"], "spot": "حمّل التطبيق", "site": "ar"},
  "tr": {"home": "Ana sayfa", "main": "Ana menü", "menu": "Menüyü aç/kapat", "map": "Toplantı Haritası", "online": "Çevrim İçi Toplantılar", "about": "Hakkımızda", "add": "Toplantı ekle", "app": "Uygulamayı indir", "maps": ["Ana harita", "Aile ve arkadaşlar", "Maddeler", "Davranışlar", "Denge"], "spot": "Uygulamayı indir", "site": "tr"},
  "he": {"home": "דף הבית", "main": "התפריט הראשי", "menu": "פתיחה וסגירה של התפריט", "map": "מפת הפגישות", "online": "פגישות אונליין", "about": "אודות", "add": "להוספת פגישה", "app": "להורדת האפליקציה", "maps": ["המפה הראשית", "משפחה וחברים", "חומרים", "התנהגויות", "איזון"], "spot": "להורדת האפליקציה", "site": "he"}
  },
};
