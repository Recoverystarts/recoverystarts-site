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
/* the language box: small cards in a pop-up over the page (a modal <dialog>, opened by the script below). Each card says
   the language's own name, and under it its name in the page's language. A browser without <dialog> keeps the plain
   list under the button. */
.rsn-langs{margin:0;color:#D0D7EE;font-family:Outfit,system-ui,sans-serif}
.rsn-here{padding:8px 10px;color:#2DD4BF;font-size:14px;font-weight:600}
.rsn-langs a{font-size:15px}
.rsn-langh{display:none}
.rsn-globe .rsn-langs[open]{position:fixed;inset:0;margin:auto;width:min(680px,calc(100vw - 24px));height:fit-content;max-width:none;max-height:min(680px,calc(100dvh - 32px));overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(146px,1fr));gap:10px;padding:0 18px 18px;border-radius:20px;outline:0}
.rsn-langs::backdrop{background:rgba(2,3,8,.66);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.rsn-langs[open] .rsn-langh{display:flex;align-items:center;justify-content:space-between;gap:12px;grid-column:1/-1;position:sticky;top:0;z-index:1;margin:0 -18px;padding:12px 10px 10px 18px;background:#0E111C;border-bottom:1px solid rgba(255,255,255,.09);color:#F2F4FF;font-size:18px;font-weight:600;line-height:1.25}
.rsn-langh button{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:none;color:#D0D7EE;font-size:26px;line-height:1;cursor:pointer}
.rsn-langh button:hover{background:rgba(255,255,255,.08)}
.rsn-langs[open] a,.rsn-langs[open] .rsn-here{display:flex;flex-direction:column;justify-content:center;gap:3px;min-height:64px;padding:10px 14px;border:1px solid rgba(255,255,255,.13);border-radius:14px;background:rgba(255,255,255,.04);color:#F2F4FF;font-size:17px;font-weight:600;line-height:1.25;text-align:center;align-items:center}
.rsn-langs[open] a:hover{border-color:#2DD4BF;background:rgba(45,212,191,.10);color:#F2F4FF}
.rsn-langs[open] :is(a,button):focus-visible{outline:2px solid #2DD4BF;outline-offset:2px}
.rsn-langs[open] .rsn-here{border-color:#2DD4BF;background:rgba(45,212,191,.14);color:#5EEAD4}
.rsn-langs small{font:400 13px/1.3 Outfit,system-ui,sans-serif;color:#A9B4CE}
.rsn-langs:not([open]) small{margin-inline-start:8px}
@media (max-width:480px){.rsn-globe .rsn-langs[open]{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:0 12px 12px}.rsn-langs[open] .rsn-langh{margin:0 -12px;padding-left:14px}.rsn-langs[open] a,.rsn-langs[open] .rsn-here{padding:9px 12px;font-size:16px}}
.rsn-langs a:lang(hi),.rsn-langs a:lang(ru),.rsn-langs a:lang(he){font-family:system-ui,sans-serif}
.rsn-offer{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;background:#0E3B36;color:#E6FFFA;padding:8px 16px;font:14px/1.4 Outfit,system-ui,sans-serif}
.rsn-offer a{color:#5EEAD4;font-weight:600;text-decoration:underline}
/* the way back after the phone's own language was opened: a small pill under the bar, gone by itself after a while */
.rsn-back{display:flex;align-items:center;background:#0E3B36;color:#E6FFFA;font:14px/1.4 Outfit,system-ui,sans-serif;position:fixed;z-index:899;top:calc(var(--rsn-h) + 10px);left:50%;right:auto;bottom:auto;margin:0;transform:translateX(-50%);animation:none;width:max-content;max-width:calc(100vw - 24px);gap:2px;flex-wrap:nowrap;padding:2px 4px 2px 18px;border:1px solid #2DD4BF;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.rsn-back a{padding:10px 0;color:#5EEAD4;font-weight:600;text-decoration:underline}
.rsn-offer button,.rsn-back button{background:none;border:0;color:inherit;font-size:22px;line-height:1;min-width:36px;min-height:36px;cursor:pointer}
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

  // after </header>: measure the bar (rsn-snug / rsn-tight), mark a visit from inside the app (rs-app), close an open 🌐;
  // then the language box (rsn-langbox): it opens as a pop-up, and each card gets the language's name in the page's own
  // language from the browser (Intl.DisplayNames), so a new language needs no list of names here; then the phone's own
  // language (rsn-auto): a first visit to an ENGLISH page on a phone set to a language this page has opens the page in
  // that language, with one line to go back to English. It moves people off English pages only: search engines read
  // with an English browser, so every page they ask for is the page they get. A picked language (rs_hl), a closed offer
  // (rs_lang_offer) or a ?hl= in the address is the reader's word and is left alone. Someone who came from a search
  // keeps that as their source (utm_*), which the move would hide from Analytics.
  scripts: `<script>(function(){try{if(/^android-app:/.test(document.referrer))sessionStorage.setItem('rs_app','1');if(sessionStorage.getItem('rs_app')||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)document.documentElement.classList.add('rs-app')}catch(e){}var h=document.querySelector('header.rsn'),i=h&&h.querySelector('.rsn-in');function over(){return i.scrollWidth>i.clientWidth+1}function fit(){if(!i)return;h.classList.remove('rsn-tight','rsn-snug');if(over())h.classList.add('rsn-snug');if(over())h.classList.add('rsn-tight')}fit();addEventListener('resize',fit);addEventListener('load',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit)})();</script>
<script>(function(){var d=document.querySelectorAll('.rsn-drop');document.addEventListener('click',function(e){d.forEach(function(x){if(!x.contains(e.target))x.removeAttribute('open')})});document.addEventListener('keydown',function(e){if(e.key==='Escape')d.forEach(function(x){x.removeAttribute('open')})});/* the phone's Back button closes the open menu, not the page */if(window.CloseWatcher)document.querySelectorAll('.rsn-phone').forEach(function(x){var w=null;x.addEventListener('toggle',function(){if(x.open&&!w){try{w=new CloseWatcher();w.onclose=function(){w=null;x.removeAttribute('open')}}catch(e){}}else if(!x.open&&w){w.destroy();w=null}})})})();</script>
<script>/*rsn-langbox*/(function(){var g=document.querySelector('.rsn-globe'),p=g&&g.querySelector('dialog.rsn-langs');if(!p||!p.showModal)return;
var here=(document.documentElement.lang||'en'),b=here.toLowerCase().split('-')[0];
var T={en:'Choose your language',es:'Elige tu idioma',pt:'Escolha seu idioma',fr:'Choisissez votre langue',fa:'زبان خود را انتخاب کنید',pl:'Wybierz język',de:'Sprache wählen',sv:'Välj språk',nl:'Kies je taal',hi:'अपनी भाषा चुनें',ja:'言語を選ぶ',ru:'Выберите язык',ar:'اختر لغتك',tr:'Dilinizi seçin',he:'בחירת שפה',it:'Scegli la lingua',da:'Vælg sprog',nb:'Velg språk',fi:'Valitse kieli'};
var done=0;function dress(){if(done)return;done=1;var n=null;try{n=new Intl.DisplayNames([here],{type:'language'})}catch(e){}
p.querySelectorAll('a[data-hl]').forEach(function(a){var c=(a.getAttribute('data-hl')||'').split('-')[0],t='';try{t=n?n.of(c==='nb'?'no':c):''}catch(e){}if(!t||t===c)return;t=t.charAt(0).toLocaleUpperCase(here)+t.slice(1);var s=document.createElement('small');s.lang=here;s.dir='auto';s.textContent=t;a.appendChild(s)});
var h=document.createElement('div');h.className='rsn-langh';var w=document.createElement('span');w.id='rsn-langt';w.textContent=T[b]||T.en;var x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label','×');x.onclick=function(){p.close()};h.appendChild(w);h.appendChild(x);p.insertBefore(h,p.firstChild);p.setAttribute('aria-labelledby','rsn-langt')}
g.addEventListener('toggle',function(){if(g.open&&!p.open){dress();p.showModal();document.documentElement.style.overflow='hidden'}else if(!g.open&&p.open)p.close()});
p.addEventListener('close',function(){document.documentElement.style.overflow='';g.open=false});
p.addEventListener('click',function(e){if(e.target!==p)return;var r=p.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)p.close()})})();</script>
<script>/*rsn-auto*/(function(){try{var S=sessionStorage,L=localStorage,g=document.querySelector('.rsn-globe'),h=document.querySelector('header.rsn');if(!g)return;
var cur=(document.documentElement.lang||'en').toLowerCase().split('-')[0],find=function(c){var o=null;g.querySelectorAll('a[data-hl]').forEach(function(a){if(!o&&(a.getAttribute('data-hl')||'').toLowerCase().split('-')[0]===c)o=a});return o};
if(S.getItem('rs_auto')==='1'&&cur!=='en'){S.setItem('rs_auto','2');var e=find('en');if(!e)return;var o=document.querySelector('.rsn-offer');if(o)o.remove();
var bar=document.createElement('div');bar.className='rsn-back';bar.lang='en';bar.dir='ltr';var a=document.createElement('a');a.href=e.getAttribute('href');a.setAttribute('data-hl','en');a.textContent='View in English';a.onclick=function(){try{L.setItem('rs_hl','en')}catch(e){}};var x=document.createElement('button');x.type='button';x.setAttribute('aria-label','×');x.textContent='×';x.onclick=function(){bar.remove()};bar.appendChild(a);bar.appendChild(x);h.parentNode.insertBefore(bar,h.nextSibling);setTimeout(function(){bar.remove()},12000);return}
if(cur!=='en'||navigator.webdriver||S.getItem('rs_auto')||L.getItem('rs_hl')||L.getItem('rs_lang_offer')||L.getItem('rs_hl_nooffer')||/(?:^|; )rs_hl=/.test(document.cookie)||/[?&]hl=/.test(location.search)||/bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent))return;
var first=String((navigator.languages&&navigator.languages[0])||navigator.language||'').toLowerCase().split('-')[0];if(first==='nn'||first==='no')first='nb';if(!first||first==='en')return;var to=find(first);if(!to)return;
var u=new URL(to.getAttribute('href'),location.href);if(u.origin!==location.origin)return;
var m=/(?:^|\\.)(google|bing|duckduckgo|yahoo|yandex|ecosia|baidu)\\./.exec(document.referrer?new URL(document.referrer).hostname:'');if(m&&!u.searchParams.has('utm_source')){u.searchParams.set('utm_source',m[1]);u.searchParams.set('utm_medium','organic')}
if(location.hash)u.hash=location.hash;S.setItem('rs_auto','1');location.replace(u.href)}catch(e){}})();</script>`,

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
    globe: `<details class="rsn-drop rsn-globe"><summary aria-label="Language · Idioma · Langue · زبان · Język · Sprache · Språk · Taal · भाषा · 言語 · Язык · اللغة · Dil · שפה"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"></path></svg><span class="rsn-cur" {{own}}>{{name}}</span></summary><dialog class="rsn-panel rsn-langs"><span class="rsn-here" {{own}}>✓ {{name}}</span>{{links}}</dialog>{{extra}}</details>`,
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

  // the six maps, in the ☰ (a page leaves out the one it is on), named in each language as below
  maps: [["meetings", "/meetings/find/"], ["family", "/family/find/"], ["substances", "/substances/find/"], ["behaviors", "/behaviors/find/"], ["balance", "/balance/find/"], ["relations", "/relations/find/"]],

  // each language: the bar's words, the maps' names (in the order above), the spot's heading, and the website's own
  // folder for it (/es/, /pt/ …). Keys are the map pages' language codes.
  words: {
  "en": {"home": "Home", "main": "Main", "menu": "Menu", "map": "Meetings Map", "online": "Online Meetings", "about": "About", "add": "Add a Meeting", "app": "Get the App", "maps": ["Main map", "Family & friends", "Substances", "Behaviors", "Balance", "Relations"], "spot": "Download the app", "site": "en"},
  "es": {"home": "Inicio", "main": "Principal", "menu": "Menú", "map": "Mapa de reuniones", "online": "Reuniones en línea", "about": "Quiénes somos", "add": "Agregar reunión", "app": "La app", "maps": ["Mapa principal", "Familiares y amigos", "Sustancias", "Conductas", "Equilibrio", "Relaciones"], "spot": "La app", "site": "es"},
  "pt-BR": {"home": "Início", "main": "Principal", "menu": "Menu", "map": "Mapa de reuniões", "online": "Reuniões on-line", "about": "Quem somos", "add": "Adicionar uma reunião", "app": "Baixe o app", "maps": ["Mapa principal", "Familiares e amigos", "Substâncias", "Comportamentos", "Equilíbrio", "Relações"], "spot": "Baixe o app", "site": "pt"},
  "fr": {"home": "Accueil", "main": "Principal", "menu": "Menu", "map": "Carte des réunions", "online": "Réunions en ligne", "about": "À propos", "add": "Ajouter une réunion", "app": "L’appli", "maps": ["Carte principale", "Famille et amis", "Substances", "Comportements", "Équilibre", "Relations"], "spot": "L’appli", "site": "fr"},
  "fa": {"home": "خانه", "main": "اصلی", "menu": "منو", "map": "نقشهٔ جلسه‌ها", "online": "جلسه‌های آنلاین", "about": "دربارهٔ ما", "add": "افزودن جلسه", "app": "اپلیکیشن", "maps": ["نقشهٔ اصلی", "خانواده و دوستان", "مواد", "رفتارها", "تعادل", "روابط"], "spot": "اپلیکیشن", "site": "fa"},
  "pl": {"home": "Strona główna", "main": "Menu główne", "menu": "Otwórz lub zamknij menu", "map": "Mapa mityngów", "online": "Mityngi online", "about": "O nas", "add": "Dodaj mityng", "app": "Aplikacja", "maps": ["Mapa główna", "Rodzina i przyjaciele", "Substancje", "Zachowania", "Równowaga", "Relacje"], "spot": "Aplikacja", "site": "pl"},
  "de": {"home": "Startseite", "main": "Hauptmenü", "menu": "Menü öffnen oder schließen", "map": "Meeting-Karte", "online": "Online-Meetings", "about": "Über uns", "add": "Meeting melden", "app": "App", "maps": ["Hauptkarte", "Angehörige & Freunde", "Substanzen", "Verhalten", "Balance", "Beziehungen"], "spot": "App", "site": "de"},
  "sv": {"home": "Hem", "main": "Huvudmeny", "menu": "Öppna eller stäng menyn", "map": "Möteskarta", "online": "Onlinemöten", "about": "Om oss", "add": "Lägg till ett möte", "app": "Appen", "maps": ["Huvudkarta", "Familj och vänner", "Substanser", "Beteenden", "Balans", "Relationer"], "spot": "Appen", "site": "sv"},
  "nl": {"home": "Home", "main": "Hoofdmenu", "menu": "Menu openen of sluiten", "map": "Meetingkaart", "online": "Online meetings", "about": "Over ons", "add": "Meeting toevoegen", "app": "De app", "maps": ["Hoofdkaart", "Familie en vrienden", "Middelen", "Gedrag", "Balans", "Relaties"], "spot": "De app", "site": "nl"},
  "hi": {"home": "होम", "main": "मुख्य मेन्यू", "menu": "मेन्यू खोलें या बंद करें", "map": "मीटिंग्स का नक्शा", "online": "ऑनलाइन मीटिंग्स", "about": "हमारे बारे में", "add": "मीटिंग जोड़ें", "app": "ऐप पाएँ", "maps": ["मुख्य नक्शा", "परिवार और दोस्त", "नशीले पदार्थ", "व्यवहार", "संतुलन", "रिश्ते"], "spot": "ऐप पाएँ", "site": "hi"},
  "ja": {"home": "ホーム", "main": "メインメニュー", "menu": "メニューを開く／閉じる", "map": "ミーティングマップ", "online": "オンラインミーティング", "about": "このサイトについて", "add": "ミーティングを知らせる", "app": "アプリを入手", "maps": ["メインマップ", "家族・友人", "物質", "行動", "バランス", "人間関係"], "spot": "アプリを入手", "site": "ja"},
  "ru": {"home": "Главная", "main": "Главное меню", "menu": "Открыть или закрыть меню", "map": "Карта собраний", "online": "Онлайн-собрания", "about": "О проекте", "add": "Добавить собрание", "app": "Скачать приложение", "maps": ["Основная карта", "Родные и друзья", "Вещества", "Поведение", "Баланс", "Отношения"], "spot": "Скачать приложение", "site": "ru"},
  "ar": {"home": "الرئيسية", "main": "القائمة الرئيسية", "menu": "فتح القائمة أو إغلاقها", "map": "خريطة الاجتماعات", "online": "اجتماعات عبر الإنترنت", "about": "من نحن", "add": "أضف اجتماعًا", "app": "حمّل التطبيق", "maps": ["الخريطة الرئيسية", "الأسرة والأصدقاء", "المواد", "السلوكيات", "التوازن", "العلاقات"], "spot": "حمّل التطبيق", "site": "ar"},
  "tr": {"home": "Ana sayfa", "main": "Ana menü", "menu": "Menüyü aç/kapat", "map": "Toplantı Haritası", "online": "Çevrim İçi Toplantılar", "about": "Hakkımızda", "add": "Toplantı ekle", "app": "Uygulamayı indir", "maps": ["Ana harita", "Aile ve arkadaşlar", "Maddeler", "Davranışlar", "Denge", "İlişkiler"], "spot": "Uygulamayı indir", "site": "tr"},
  "he": {"home": "דף הבית", "main": "התפריט הראשי", "menu": "פתיחה וסגירה של התפריט", "map": "מפת הפגישות", "online": "פגישות אונליין", "about": "אודות", "add": "להוספת פגישה", "app": "להורדת האפליקציה", "maps": ["המפה הראשית", "משפחה וחברים", "חומרים", "התנהגויות", "איזון", "מערכות יחסים"], "spot": "להורדת האפליקציה", "site": "he"},
  "it": {"home": "Home", "main": "Menu principale", "menu": "Apri o chiudi il menu", "map": "Mappa delle riunioni", "online": "Riunioni online", "about": "Chi siamo", "add": "Aggiungi una riunione", "app": "L'app", "maps": ["Mappa principale", "Familiari e amici", "Sostanze", "Comportamenti", "Equilibrio", "Relazioni"], "spot": "L'app", "site": "it"},
  "da": {"home": "Hjem", "main": "Hovedmenu", "menu": "Åbn eller luk menuen", "map": "Mødekort", "online": "Onlinemøder", "about": "Om os", "add": "Tilføj et møde", "app": "Appen", "maps": ["Hovedkort", "Familie og venner", "Stoffer", "Adfærd", "Balance", "Relationer"], "spot": "Appen", "site": "da"},
  "nb": {"home": "Hjem", "main": "Hovedmeny", "menu": "Åpne eller lukk menyen", "map": "Møtekart", "online": "Onlinemøter", "about": "Om oss", "add": "Legg til et møte", "app": "Appen", "maps": ["Hovedkart", "Familie og venner", "Rusmidler", "Atferd", "Balanse", "Relasjoner"], "spot": "Appen", "site": "nb"},
  "fi": {"home": "Etusivu", "main": "Päävalikko", "menu": "Avaa tai sulje valikko", "map": "Kokouskartta", "online": "Verkkokokoukset", "about": "Tietoa meistä", "add": "Lisää kokous", "app": "Sovellus", "maps": ["Pääkartta", "Omaiset ja ystävät", "Aineet", "Käyttäytyminen", "Tasapaino", "Ihmissuhteet"], "spot": "Sovellus", "site": "fi"}
  },
};
