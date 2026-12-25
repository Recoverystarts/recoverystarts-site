/* rs-feedback.js — the Feedback button, on the main site and on the meeting pages.
 *
 * One file for both: the main site loads it from app.js, the meeting pages (meeting-finder server/sitenav.mjs) with a
 * <script src="/rs-feedback.js" defer>. It puts a round, glowing feedback bubble in the top bar (the main site's .nav-inner
 * or the meeting pages' .rsn-in), and on the home page a "Feedback · Report or suggest" button at the top, across from
 * "Pick your map", while the hero is on screen. Tapping either opens a panel with three choices: something's broken, a feature idea, or a meeting's
 * info is wrong; that one finds the meeting on our maps: the program first (the main map's, Family's, Substances',
 * Behaviors', Balance's or Relations'), then in person (town → meeting, searched as they type) or online (by the room's name), with
 * "I can't find it" for a plain text box at any step. The panel sits above anything pinned over the bottom of the screen (the sticky ad). Each asks for the visitor's email and posts to /api/feedback (recoverystarts-site
 * functions/api/feedback.js), which emails addict2influencer@gmail.com with the visitor as reply-to.
 * A meeting page's own "Report a problem with this meeting" link (/add-meeting/?page=…&name=…) opens the panel too, at
 * "This meeting's info is wrong" with that meeting picked; without JavaScript the link opens the older form.
 * Plain script, no libraries; everything it adds is classed rsfb- so nothing collides.
 *
 * LANGUAGES. The panel speaks the page's own language, read from <html lang>: English is the table EN below, and each
 * of the site's other languages is one file, /rs-feedback/<code>.js (pt es fr pl fa de sv nl hi ja ru ar tr he), fetched
 * only on a page in that language. A key a language file lacks, or a file that doesn't arrive, shows the English.
 * Persian, Arabic and Hebrew run right to left. Days, clock times and counts are written by the browser's Intl for
 * that language. What goes to our inbox keeps English around the visitor's own words: the meeting line the panel sends
 * is built in English whatever the panel shows, and the page's language rides along as `lang`.
 */
(function () {
  'use strict';
  if (window.__rsfb) return; window.__rsfb = 1;
  var d = document;

  var CSS = [
    '.rsfb-btn{display:inline-flex;align-items:center;gap:7px;flex:none;height:38px;padding:0;padding-inline:11px 14px;border-radius:999px;border:1.5px solid transparent;',
    'background:linear-gradient(#0E111C,#0E111C) padding-box,linear-gradient(120deg,#F5B942,#2DD4BF 55%,#8B5CF6) border-box;color:#F2F4FF;',
    'font:600 14px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer;position:relative;white-space:nowrap;-webkit-tap-highlight-color:transparent;',
    'box-shadow:0 0 18px -4px rgba(245,185,66,.55),0 0 26px -10px rgba(45,212,191,.7)}',
    '.rsfb-btn:hover{box-shadow:0 0 22px -2px rgba(245,185,66,.75),0 0 30px -8px rgba(45,212,191,.85)}',
    '.rsfb-btn:focus-visible{outline:3px solid #2DD4BF;outline-offset:2px}',
    '.rsfb-btn svg{flex:none;color:#F5B942}',
    '.rsfb-btn .rsfb-dot{position:absolute;top:-2px;inset-inline-end:-2px;width:10px;height:10px;border-radius:50%;background:#F5B942;box-shadow:0 0 0 0 rgba(245,185,66,.7);animation:rsfb-ping 2.4s ease-out infinite}',
    '@keyframes rsfb-ping{0%{box-shadow:0 0 0 0 rgba(245,185,66,.7)}70%{box-shadow:0 0 0 9px rgba(245,185,66,0)}100%{box-shadow:0 0 0 0 rgba(245,185,66,0)}}',
    /* the top-bar bubble: icon only, round, the globe's size */
    '.rsfb-bar{width:40px;height:40px;padding:0;padding-inline:0;justify-content:center}.rsfb-bar .rsfb-lab{display:none}.rsfb-bar svg{width:21px;height:21px}',
    /* main-site bar: beside the globe; the globe gives up its auto margin to the button */
    '.nav-inner .rsfb-bar{order:8;margin-inline-start:12px}',
    /* on a desktop the bar spreads its items out (space-between), which would float the bubble away from the globe: the
       menu takes the free space on both sides instead, so it stays where it was and the bubble sits by the globe */
    '@media (min-width:1021px){.rsfb-on:not(.rs-tight) .nav-links:not(.rs-bb~.nav-links){margin-inline:auto}}',
    '@media (max-width:1020px){.nav-inner .rsfb-bar{order:1;margin-inline-start:auto;margin-inline-end:8px}.rsfb-on .rs-globe{margin-inline-start:0!important}}',
    '.rs-tight .nav-inner .rsfb-bar{order:1;margin-inline-start:auto;margin-inline-end:8px}',
    /* meeting-pages bar */
    '.rsn-in .rsfb-bar{margin-inline-start:12px}',
    '@media (max-width:1180px){.rsn-in .rsfb-bar{margin-inline-start:auto;margin-inline-end:8px}.rsfb-on .rsn-globe{margin-inline-start:0!important}}',
    '.rsn-tight .rsn-in .rsfb-bar{margin-inline-start:auto;margin-inline-end:8px}.rsn-tight.rsfb-on .rsn-globe{margin-inline-start:0!important}',
    /* home hero: the side across from Pick your map (top left; top right on a right-to-left page) */
    '.rsfb-fab{position:fixed;z-index:900;inset-inline-start:14px;top:calc(var(--nav-height,64px) + 12px);height:auto;padding:9px 0;padding-inline:12px 16px;border-radius:16px;font-size:15px;line-height:1.15;text-align:start;transition:opacity .25s,transform .25s}',
    /* where Pick your map leaves too little room (a long language on a narrow phone): first without its second line, then the icon alone */
    '.rsfb-fab.rsfb-slim .rsfb-sub,.rsfb-fab.rsfb-tiny .rsfb-lab{display:none}.rsfb-fab.rsfb-tiny{padding:10px;padding-inline:10px}',
    '.rsfb-fab .rsfb-sub{display:block;font-weight:500;font-size:12px;line-height:1.25;color:#9FB0C6;margin-top:3px}',
    '.rsfb-fab.rsfb-gone{opacity:0;transform:translateY(-8px);pointer-events:none}',
    /* the panel */
    '.rsfb-ov{position:fixed;inset:0;z-index:2000;box-sizing:border-box;padding-top:12px;background:rgba(4,6,13,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;transition:padding-bottom .2s}',
    '.rsfb-ov[hidden]{display:none!important}',
    '@media (min-width:640px){.rsfb-ov{align-items:center;padding-top:16px}}',
    '.rsfb-box{width:100%;max-width:520px;max-height:100%;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;background:#12081F;background-image:radial-gradient(120% 60% at 0% 0%,rgba(139,92,246,.18),transparent 60%),radial-gradient(90% 50% at 100% 0%,rgba(45,212,191,.12),transparent 55%);',
    'color:#F2F4FF;border:1px solid rgba(255,255,255,.12);border-radius:22px 22px 0 0;padding:22px 20px 26px;font:16px/1.5 var(--font-ui,system-ui,sans-serif);box-shadow:0 -20px 60px rgba(0,0,0,.6)}',
    '@media (min-width:640px){.rsfb-box{border-radius:22px}}',
    '.rsfb-head{display:flex;align-items:flex-start;gap:12px;margin-bottom:6px}',
    '.rsfb-head h2{flex:1;margin:0;font:600 23px/1.2 var(--font-display,Georgia,serif)}',
    '.rsfb-x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:transparent;color:#F2F4FF;font-size:18px;cursor:pointer}',
    '.rsfb-lede{margin:0 0 16px;color:#B9C3DA;font-size:15px}',
    '.rsfb-choices{display:grid;gap:10px}',
    '.rsfb-choice{display:flex;align-items:center;gap:14px;width:100%;text-align:start;padding:14px 16px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#F2F4FF;cursor:pointer;font:inherit}',
    '.rsfb-choice:hover,.rsfb-choice:focus-visible{border-color:#2DD4BF;background:rgba(45,212,191,.08);outline:none}',
    '.rsfb-choice i{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-style:normal;font-size:20px}',
    '.rsfb-choice b{display:block;font-weight:600}.rsfb-choice span{display:block;color:#9FB0C6;font-size:14px}',
    '.rsfb-form label{display:block;font-weight:600;font-size:14px;margin:14px 0 6px}',
    '.rsfb-form input,.rsfb-form textarea{width:100%;box-sizing:border-box;border:1px solid rgba(255,255,255,.18);background:#0E111C;color:#F2F4FF;border-radius:12px;padding:12px;font:16px/1.4 var(--font-ui,system-ui,sans-serif)}',
    '.rsfb-form textarea{min-height:120px;resize:vertical}',
    '.rsfb-form input:focus,.rsfb-form textarea:focus{outline:2px solid #2DD4BF;outline-offset:1px}',
    '.rsfb-note{color:#9FB0C6;font-size:13px;margin:8px 0 0}',
    '.rsfb-row{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap}',
    '.rsfb-send{flex:1;min-height:48px;border:0;border-radius:14px;background:linear-gradient(120deg,#F5B942,#2DD4BF);color:#0B0F1A;font:700 16px var(--font-ui,system-ui,sans-serif);cursor:pointer}',
    '.rsfb-back{min-height:48px;padding:0 16px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#F2F4FF;font:inherit;cursor:pointer}',
    '.rsfb-send[disabled]{opacity:.6;cursor:default}',
    '.rsfb-msg{margin-top:12px;font-size:15px}.rsfb-msg.err{color:#FCA5A5}',
    '.rsfb-done{text-align:center;padding:10px 0 4px}.rsfb-done p{color:#D0D7EE}',
    /* the meeting finder */
    '.rsfb-seg{display:flex;gap:8px;margin-top:14px}',
    '.rsfb-seg button{flex:1;min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#D0D7EE;font:600 15px var(--font-ui,system-ui,sans-serif);cursor:pointer}',
    '.rsfb-seg button[aria-pressed="true"]{border-color:#2DD4BF;background:rgba(45,212,191,.12);color:#F2F4FF}',
    '.rsfb-form input[type=search]::-webkit-search-cancel-button{filter:invert(1)}',
    '.rsfb-opts{display:grid;gap:6px;margin-top:8px;max-height:min(42vh,320px);overflow-y:auto;overscroll-behavior:contain}',
    '.rsfb-opts:empty{display:none}',
    '.rsfb-opt{display:block;width:100%;text-align:start;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#F2F4FF;font:inherit;cursor:pointer}',
    '.rsfb-opt:hover,.rsfb-opt:focus-visible{border-color:#2DD4BF;background:rgba(45,212,191,.08);outline:none}',
    '.rsfb-opt b{display:block;font-weight:600;font-size:15px}.rsfb-opt span{display:block;color:#9FB0C6;font-size:13px;margin-top:2px}',
    '.rsfb-picked{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(45,212,191,.55);background:rgba(45,212,191,.08)}',
    '.rsfb-picked>div{flex:1;min-width:0}.rsfb-picked b{display:block;font-weight:600}.rsfb-picked span{display:block;color:#B9C3DA;font-size:13px}',
    '.rsfb-picked .rsfb-link{margin:0;flex:none}',
    '.rsfb-pick{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:48px;margin-top:14px;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.06);color:#F2F4FF;font:600 16px/1.3 var(--font-ui,system-ui,sans-serif);text-align:start;cursor:pointer}',
    '.rsfb-pick:hover,.rsfb-pick:focus-visible,.rsfb-pick[aria-expanded="true"]{border-color:#2DD4BF;outline:none}',
    '.rsfb-pick.on{border-color:rgba(45,212,191,.55);background:rgba(45,212,191,.08)}',
    '.rsfb-pick>span{flex:1;min-width:0}.rsfb-pick b{font-weight:600}.rsfb-pick span span{color:#B9C3DA;font-size:13px;font-weight:400;margin-inline-start:8px}',
    '.rsfb-pick::after{content:"";flex:none;width:8px;height:8px;margin:-4px 4px 0;border-right:2px solid #2DD4BF;border-bottom:2px solid #2DD4BF;transform:rotate(45deg)}',
    '.rsfb-pick[aria-expanded="true"]::after{margin-top:4px;transform:rotate(225deg)}',
    '.rsfb-pick+input{margin-top:8px}',
    '.rsfb-link{display:inline-block;margin-top:8px;padding:6px 2px;border:0;background:none;color:#2DD4BF;font:600 14px var(--font-ui,system-ui,sans-serif);text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
    '.rsfb-row2{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.rsfb-row2 .rsfb-link{margin:0}',
    '.rsfb-hp{position:absolute!important;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);opacity:0;pointer-events:none}',
    '@media (prefers-reduced-motion:reduce){.rsfb-btn .rsfb-dot{animation:none}.rsfb-fab,.rsfb-ov{transition:none}}'
  ].join('');

  var ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M12 8v4M12 15.5h.01"/></svg>';
  var MAIL = 'addict2influencer@gmail.com';

  // ---- the words ---------------------------------------------------------------------------------------------------
  // English. A language file (/rs-feedback/<code>.js) carries the same keys. {n}, {a}, {b}, {p} (a fellowship's letters),
  // {town}, {email} and {cant} (the "I can't find it" link's own words) are filled in by T().
  var EN = {
    fb: 'Feedback', fbSub: 'Report or suggest', title: 'Help us make this better', close: 'Close',
    lede: 'Recovery Starts is built by a small team, so you’re our testers. Pick one and tell us. We read every message and write back.',
    brokenT: 'Something’s broken', brokenS: 'A page, a button or the map isn’t working right.',
    brokenQ: 'What went wrong?', brokenPh: 'What you tapped, what you expected, and what happened instead.',
    featureT: 'Suggest a feature', featureS: 'An idea that would make the map better for you.',
    featureQ: 'What would help?', featurePh: 'Tell us the idea, and how you’d use it.',
    meetingT: 'This meeting’s info is wrong', meetingS: 'A time, place, link or a meeting that closed.',
    meetingQ: 'What’s wrong with it?', meetingPh: 'For example: it moved to 7:30, or the Zoom link no longer works.',
    email: 'Your email', emailNote: 'So we can write back and talk it through. We don’t share it or add it to any list.',
    back: 'Back', send: 'Send', sending: 'Sending…',
    doneT: 'Got it, thank you', done: 'It’s in our inbox. We read every one and will write back to the email you left.',
    errPick: 'Please pick the meeting from the list, or tap “{cant}” and type it.',
    errWhat: 'Please tell us what’s wrong with it.', errMsg: 'Please tell us a little about it first.',
    errEmail: 'Please leave an email we can write back to.',
    errSend: 'That didn’t send. Please try again, or email {email}.',
    errNet: 'That didn’t send. Please check your connection, or email {email}.',
    errBusy: 'That’s a lot at once. Please wait a few minutes, or email {email}.',
    where: 'Where the meeting is held', inPerson: 'In person', online: 'Online',
    theMeeting: 'The meeting', thisPage: 'The meeting on this page', change: 'Change', cant: 'I can’t find it',
    which: 'Which meeting?', manualPh: 'Its name and town, or the link to its page', searchInstead: 'Search our list instead',
    town: 'Town or city', whichTown: 'Which town or city?', townPh: 'Start typing, like Calgary', looking: 'Looking…',
    nMeetings: '{n} meetings', noTown: 'No town by that name on our map yet.',
    noLoad: 'That didn’t load. Tap “{cant}” to type it instead.',
    whichFellowship: 'Which program?', progPh: 'Start typing, like Al-Anon', whichProg: 'Which {p} meeting?',
    meetingSearchPh: 'Its name, building or street', loadingList: 'Loading {town}’s {p} meetings…',
    noMatch: 'Nothing matches that. Try fewer words, or tap “{cant}”.',
    showing: 'Showing {a} of {b}. Keep typing to narrow it down.',
    whichOnline: 'Which online meeting?', roomPh: 'Type its name', alsoIn: 'also in {town}', onlineWord: 'online',
    noRoom: 'No online meeting by that name on our map.', more: 'And {n} more. Add a word to narrow it down.'
  };
  var FILES = { pt: 1, es: 1, fr: 1, pl: 1, fa: 1, de: 1, sv: 1, nl: 1, hi: 1, ja: 1, ru: 1, ar: 1, tr: 1, he: 1, it: 1, da: 1, nb: 1, fi: 1 };
  var RTL = { fa: 1, ar: 1, he: 1 };
  var HTML_LANG = d.documentElement.lang || 'en';
  var LANG = HTML_LANG.toLowerCase().split('-')[0];
  if (LANG !== 'en' && !FILES[LANG]) LANG = 'en';
  var TR = null;   // the page language's words, once its file is in
  function T(k, v) {
    var s = (TR && typeof TR[k] === 'string' && TR[k]) || EN[k] || k;
    if (k !== 'cant' && s.indexOf('{cant}') >= 0) s = s.replace('{cant}', T('cant'));
    if (s.indexOf('{email}') >= 0) s = s.replace('{email}', MAIL);
    return v ? s.replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : m; }) : s;
  }
  // a day, a clock time and a count as the page's language writes them; the English the lookups sent on an English page
  function intl(opts, date, en) { if (!TR) return en; try { return new Intl.DateTimeFormat(HTML_LANG, opts).format(date); } catch (e) { return en; } }
  function dayName(n, en) { return n == null || n < 0 || n > 6 ? (en || '') : intl({ weekday: 'long', timeZone: 'UTC' }, new Date(Date.UTC(2023, 0, 1 + (+n))), en || ''); }   // 1 January 2023 was a Sunday
  function clock(hm, en) { var p = /^(\d{1,2}):(\d{2})/.exec(hm || ''); return p ? intl({ hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }, new Date(Date.UTC(2023, 0, 1, +p[1], +p[2])), en || '') : (en || ''); }
  function num(n) { if (!TR) return String(n); try { return new Intl.NumberFormat(HTML_LANG).format(n); } catch (e) { return String(n); } }

  var CHOICES = [
    { k: 'broken', ico: '⚠️', bg: 'rgba(252,165,165,.14)' },
    { k: 'feature', ico: '✨', bg: 'rgba(245,185,66,.16)' },
    { k: 'meeting', ico: '📍', bg: 'rgba(45,212,191,.14)' }
  ];

  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  // a box being typed in reads in the direction of what's typed (Persian typed into the English panel runs right to
  // left); empty, it shows its hint in the panel's own direction
  function flow(i) { if (i.value) i.dir = 'auto'; else i.removeAttribute('dir'); }
  function say(node, sel, text) { var e = node.querySelector(sel); if (e) e.textContent = text; return e; }
  function button(cls, sub) {
    var b = el('button', 'rsfb-btn ' + cls);
    b.type = 'button';
    b.setAttribute('aria-haspopup', 'dialog');
    if (TR) { b.lang = HTML_LANG; b.dir = RTL[LANG] ? 'rtl' : 'ltr'; }
    b.innerHTML = ICON + '<span class="rsfb-lab"><span class="rsfb-w"></span>' + (sub ? '<span class="rsfb-sub"></span>' : '') + '</span><span class="rsfb-dot" aria-hidden="true"></span>';
    say(b, '.rsfb-w', T('fb'));
    if (sub) say(b, '.rsfb-sub', T('fbSub')); else { b.setAttribute('aria-label', T('fb')); b.title = T('fb'); }
    b.addEventListener('click', function () { open(); });
    return b;
  }

  var ov = null, lastFocus = null, prevOverflow = '', liftTimer = null;
  // open(): the three choices. open(meeting): straight to "This meeting's info is wrong" with that meeting picked
  // ({ page, name }, from a meeting page's report link).
  function open(meeting) {
    lastFocus = d.activeElement;
    if (!ov) build();
    if (meeting) showForm(CHOICES[2], meeting); else showChoices();
    if (ov.hidden) prevOverflow = d.documentElement.style.overflow;
    ov.hidden = false;
    d.documentElement.style.overflow = 'hidden';
    lift();
    clearInterval(liftTimer); liftTimer = setInterval(lift, 800);   // the ad can arrive, change size or close while the panel is open
    var f = ov.querySelector(meeting ? '#rsfb-t' : '.rsfb-choice'); if (f) f.focus();
  }
  function close() {
    if (!ov || ov.hidden) return;
    ov.hidden = true;
    clearInterval(liftTimer); liftTimer = null;
    d.documentElement.style.overflow = prevOverflow;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // How much of the bottom of the screen is covered by something drawn above the panel, such as the sticky ad.
  // Looks along the bottom edge: anything listed before the panel is on top of it; its pinned (fixed) container's
  // height is how far the panel moves up.
  function coverH() {
    if (!d.elementsFromPoint) return 0;
    var H = window.innerHeight, W = window.innerWidth, best = 0;
    [0.5, 0.12, 0.88].forEach(function (fx) {
      var list = d.elementsFromPoint(W * fx, H - 3);
      for (var i = 0; i < list.length; i++) {
        var e = list[i];
        if (e === ov || ov.contains(e)) break;
        for (var a = e; a && a !== d.body && a !== d.documentElement; a = a.parentElement) {
          var pos = getComputedStyle(a).position;
          if (pos === 'fixed' || pos === 'sticky') {
            var r = a.getBoundingClientRect();
            if (r.height > 0 && r.top > H * 0.5) best = Math.max(best, H - r.top);
            break;
          }
        }
      }
    });
    return Math.min(Math.ceil(best), Math.round(H * 0.4));
  }
  function lift() {
    if (!ov || ov.hidden) return;
    var h = coverH(), v = h ? (h + 8) + 'px' : '';
    if (ov.style.paddingBottom !== v) ov.style.paddingBottom = v;
  }
  function build() {
    ov = el('div', 'rsfb-ov');
    ov.hidden = true;
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'rsfb-h');
    if (TR) { ov.lang = HTML_LANG; ov.dir = RTL[LANG] ? 'rtl' : 'ltr'; }
    ov.innerHTML = '<div class="rsfb-box"><div class="rsfb-head"><h2 id="rsfb-h"></h2><button type="button" class="rsfb-x">✕</button></div><div class="rsfb-body"></div></div>';
    say(ov, '#rsfb-h', T('title'));
    ov.querySelector('.rsfb-x').setAttribute('aria-label', T('close'));
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.rsfb-x').addEventListener('click', close);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !ov.hidden) close(); });
    window.addEventListener('resize', lift);
    d.body.appendChild(ov);
  }
  function body() { return ov.querySelector('.rsfb-body'); }

  function showChoices() {
    var b = body();
    b.innerHTML = '<p class="rsfb-lede"></p><div class="rsfb-choices"></div>';
    say(b, '.rsfb-lede', T('lede'));
    var list = b.querySelector('.rsfb-choices');
    CHOICES.forEach(function (c) {
      var x = el('button', 'rsfb-choice');
      x.type = 'button';
      x.innerHTML = '<i style="background:' + c.bg + '" aria-hidden="true">' + c.ico + '</i><span><b></b><span></span></span>';
      x.querySelector('b').textContent = T(c.k + 'T');
      x.querySelector('span span').textContent = T(c.k + 'S');
      x.addEventListener('click', function () { showForm(c); });
      list.appendChild(x);
    });
  }

  // ---- "This meeting's info is wrong": find the meeting on our maps ---------------------------------------------
  // Three short steps: the program (one button, "Which program?", that opens a list of every map's programs, narrowed
  // as you type; once picked the button names the program, and a tap on it changes it), then in person, a town and the
  // meeting, searched by name, building or street in that town's list; or online, the room's name. "I can't find it"
  // turns any step into a plain text box. On a meeting's own page the meeting is already picked; on a town page the
  // program and town are; on any page of a map, that map's programs lead the list.
  //
  // THE MAPS. Five maps, each on its own server, each answering the same three lookups under its own address:
  //   <base>/api/cities?q=<typed>&p=<program>    towns where that program meets
  //   <base>/api/meetings?town=<slug>&p=<program> that town's meetings
  //   <base>/api/rooms?q=<typed>&p=<program>      online rooms by name
  // (an answer may carry `statement`, words a program asked to have beside its meetings: they go under the list)
  // and laying its pages out the same way: <base>/<program>/<town>/<meeting>/. A program is on one map only.
  // A picked meeting has two lines: `line`, what the visitor sees, in the page's language; `text`, what our inbox gets,
  // in English.
  var MAPS = [
    { base: '/meetings', progs: [['aa', 'AA', 'Alcoholics Anonymous'], ['na', 'NA', 'Narcotics Anonymous'], ['ca', 'CA', 'Cocaine Anonymous'], ['cma', 'CMA', 'Crystal Meth Anonymous']] },
    { base: '/family', progs: [['al-anon', 'Al-Anon', 'Al-Anon Family Groups'], ['nar-anon', 'Nar-Anon', 'Nar-Anon Family Groups'], ['gam-anon', 'Gam-Anon', 'Gam-Anon Family Groups'], ['families-anonymous', 'Families A.', ''], ['co-anon', 'Co-Anon', 'Co-Anon Family Groups'], ['aca', 'ACA', 'Adult Children of Alcoholics & Dysfunctional Families']] },
    { base: '/substances', progs: [['ma', 'MA', 'Marijuana Anonymous'], ['nica', 'NicA', 'Nicotine Anonymous'], ['daa', 'DAA', 'Drug Addicts Anonymous'], ['ha', 'HA', 'Heroin Anonymous'], ['pa', 'Pills A.', ''], ['daauk', 'DAA UK', 'Drug Addicts Anonymous UK']] },
    { base: '/behaviors', progs: [['ga', 'GA', 'Gamblers Anonymous'], ['coda', 'CoDA', 'Co-Dependents Anonymous'], ['faa', 'FAA', 'Food Addicts Anonymous'], ['gaa', 'GAA', 'Gaming Addicts Anonymous']] },
    { base: '/balance', progs: [['da', 'DA', 'Debtors Anonymous'], ['ua', 'UA', 'Underearners Anonymous'], ['spa', 'SpA', 'Spenders Anonymous'], ['wa', 'WA', 'Workaholics Anonymous'], ['itaa', 'ITAA', 'Internet and Technology Addicts Anonymous'], ['cla', 'CLA', 'Clutterers Anonymous'], ['ea', 'EA', 'Emotions Anonymous']] },
    { base: '/relations', progs: [['slaa', 'S.L.A.A.', 'Sex and Love Addicts Anonymous'], ['sca', 'SCA', 'Sexual Compulsives Anonymous']] }
  ];
  var PROG = {};   // code → { code, label, full, map, words: what a visitor might start typing for it }
  MAPS.forEach(function (m) { m.progs = m.progs.map(function (p) { return (PROG[p[0]] = { code: p[0], label: p[1], full: p[2], map: m, words: fold(p[0] + ' ' + p[1] + ' ' + p[1].replace(/[^A-Za-z ]/g, '') + ' ' + p[2]).split(/[^a-z0-9]+/).filter(Boolean) }); }); });
  // What an address says: which map, which program, a town page or a meeting's own, an online page.
  //   /meetings/aa/calgary/<meeting>/   /family/al-anon/<town>/   /online/aa/…   /family/online/…
  // These words in the town's place are other pages (the program is still known).
  var NOT_TOWN = { online: 1, tonight: 1, holidays: 1, state: 1, country: 1 };
  function placeOf(pathname) {
    var parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean), map = null, online = false, seg = parts.slice(1);
    if (parts[0] === 'online') { map = MAPS[0]; online = true; }
    else MAPS.forEach(function (m) { if (m.base === '/' + parts[0]) map = m; });
    if (map && seg[0] === 'online') { online = true; seg = seg.slice(1); }
    var prog = map && PROG[seg[0]] && PROG[seg[0]].map === map ? seg[0] : null;
    if (prog && seg[1] === 'online') online = true;
    var isTown = prog && !online && seg[1] && !NOT_TOWN[seg[1]];
    return { map: map, online: online, prog: prog, town: isTown && seg.length === 2 ? seg[1] : null, meeting: !!(isTown && seg.length === 3) };
  }
  var SHOW = 30;
  var cache = {};
  function fold(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function getJSON(url) {
    if (cache[url]) return cache[url];
    var p = fetch(url, { headers: { accept: 'application/json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    cache[url] = p;
    p.catch(function () { delete cache[url]; });
    return p;
  }
  function join(parts, sep) { return parts.filter(function (x) { return x; }).join(sep || ' · '); }

  // `from`: the meeting a report link names ({ page, name }); without it, the page the visitor is on says where to start
  function finder(box, from) {
    var here = location.href.split('#')[0].split('?')[0], fromPath = null;
    if (from) { try { fromPath = new URL(from.page, location.href).pathname; } catch (e) {} }
    var loc = placeOf(fromPath || location.pathname);
    var home = placeOf(location.pathname).map || loc.map || MAPS[0];   // whose programs lead the list
    var st = { mode: loc.online ? 'online' : 'place', prog: loc.prog, open: false, town: null, list: null, pick: null, manual: false, manualText: '', manualLead: '', manualPre: '' };
    var seq = 0, timer = null;
    function P() { return PROG[st.prog]; }
    function api(what) { return P().map.base + '/api/' + what; }

    if (fromPath && from.name) {
      // a report link: the meeting it names, whatever page the link is on
      var same = fromPath.replace(/\/+$/, '') === location.pathname.replace(/\/+$/, '');
      st.pick = { name: from.name, line: join([loc.prog && P().label, same && T('thisPage')]), text: join([from.name, loc.prog && P().label, 'from its page']), page: from.page };
    } else if (loc.meeting) {
      var h1 = d.querySelector('main h1, h1');
      var nm = (h1 && h1.textContent.trim()) || d.title.split(/[|·–—]/)[0].trim();
      st.pick = { name: nm, line: join([P().label, T('thisPage')]), text: join([nm, P().label, 'from its page']), page: fromPath ? from.page : here };
    } else if (loc.town) {
      loadList(loc.town, true);
    }

    function loadList(slug, fromPage) {
      st.list = 'loading';
      var my = ++seq;
      getJSON(api('meetings') + '?town=' + encodeURIComponent(slug) + '&p=' + st.prog).then(function (j) {
        if (my !== seq) return;
        if (fromPage && j.town) st.town = { city: j.town.city, slug: j.town.slug, region: j.town.region, country: j.town.country };
        st.said = j.statement || '';
        st.list = (j.meetings || []).map(function (m) {
          return { m: m, hay: fold(join([m.name, m.group, m.venue, m.address, m.day_name, m.start_12h, TR && dayName(m.day, '')], ' ')) };
        });
        render();
      }).catch(function () { if (my !== seq) return; st.list = 'error'; render(); });
      render();
    }

    // the words a program asked to have beside its meetings, in its own English
    function said(p, j) { p.textContent = (j && j.statement) || ''; }
    function saidLine() { var p = el('p', 'rsfb-note'); p.lang = 'en'; p.dir = 'ltr'; return p; }
    function lab(text, forId) { var l = el('label'); if (forId) l.htmlFor = forId; l.textContent = text; return l; }
    function linkBtn(text, fn) { var b = el('button', 'rsfb-link'); b.type = 'button'; b.textContent = text; b.addEventListener('click', fn); return b; }
    // a name is the publisher's, in whatever script it was published: it stays on the panel's side (right on a
    // right-to-left page) and its own words read in their own direction (<bdi>)
    function name(text) { var b = el('b'), i = el('bdi'); i.textContent = text; b.appendChild(i); return b; }
    function picked(title, sub, onChange) {
      var p = el('div', 'rsfb-picked'), t = el('div');
      t.appendChild(name(title));
      if (sub) { var s = el('span'); s.textContent = sub; t.appendChild(s); }
      p.appendChild(t); p.appendChild(linkBtn(T('change'), onChange));
      return p;
    }
    function option(title, sub, fn) {
      var o = el('button', 'rsfb-opt'); o.type = 'button';
      o.appendChild(name(title));
      if (sub) { var s = el('span'); s.textContent = sub; o.appendChild(s); }
      o.addEventListener('click', fn);
      return o;
    }
    function cantFind() {
      return linkBtn(T('cant'), function () {
        st.manual = true;
        // what was already picked goes to our inbox ahead of the visitor's words, and starts the box
        st.manualLead = st.mode === 'online' ? 'Online: ' : '';
        st.manualPre = st.prog ? join([P().label, st.mode !== 'online' && st.town && st.town.city], ', ') + ': ' : '';
        st.manualText = st.manualPre;
        render(); focusIn('#rsfb-m', true);
      });
    }
    function focusIn(sel, end) { var f = box.closest('form'), e = box.querySelector(sel) || (f && f.querySelector(sel)); if (!e) return; e.focus(); if (end && e.setSelectionRange) { var n = e.value.length; e.setSelectionRange(n, n); } }
    function nextBox() { focusIn(st.mode === 'online' || st.town ? '#rsfb-q' : '#rsfb-c'); }
    // a search box whose Enter picks the first match instead of sending the form
    function searchInput(id, ph, onInput) {
      var i = el('input'); i.id = id; i.type = 'search'; i.autocomplete = 'off'; i.setAttribute('autocapitalize', 'off'); i.setAttribute('enterkeyhint', 'search'); i.placeholder = ph;
      i.addEventListener('input', function () { flow(i); });
      i.addEventListener('input', onInput);
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var f = box.querySelector('.rsfb-opt'); if (f) f.click(); } });
      return i;
    }

    // redrawn on every step; the box being typed in keeps its words and the cursor
    function render() {
      var keepId = d.activeElement && box.contains(d.activeElement) ? d.activeElement.id : null;
      var keepVal = keepId ? d.activeElement.value : null;
      draw(keepId, keepVal);
      var f = box.closest('form'), mg = f && f.querySelector('.rsfb-msg.err');
      if (mg) { mg.className = 'rsfb-msg'; mg.textContent = ''; }
      var k = keepId && box.querySelector('#' + keepId);
      if (k && d.activeElement !== k) { k.focus(); if (k.setSelectionRange && k.type !== 'search') { var n = k.value.length; k.setSelectionRange(n, n); } }
    }
    function draw(keepId, keepVal) {
      box.innerHTML = '';
      if (st.pick) {
        box.appendChild(lab(T('theMeeting')));
        box.appendChild(picked(st.pick.name, st.pick.line, function () { st.pick = null; render(); nextBox(); }));
        return;
      }
      if (st.manual) {
        box.appendChild(lab(T('which'), 'rsfb-m'));
        var m = el('input'); m.id = 'rsfb-m'; m.name = 'meeting'; m.autocomplete = 'off'; m.placeholder = T('manualPh'); m.value = st.manualText; flow(m);
        m.addEventListener('input', function () { st.manualText = m.value; flow(m); });
        box.appendChild(m);
        box.appendChild(linkBtn(T('searchInstead'), function () { st.manual = false; render(); if (st.prog) nextBox(); }));
        return;
      }
      if (!st.prog) return renderPrograms(keepId === 'rsfb-p' ? keepVal : '');
      box.appendChild(progButton());
      // in person or online
      var seg = el('div', 'rsfb-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', T('where'));
      [['place', '📍 ' + T('inPerson')], ['online', '💻 ' + T('online')]].forEach(function (x) {
        var b = el('button'); b.type = 'button'; b.textContent = x[1]; b.setAttribute('aria-pressed', String(st.mode === x[0]));
        b.addEventListener('click', function () {
          if (st.mode === x[0]) return;
          seq++; st.mode = x[0]; st.town = null; st.list = null;
          render(); nextBox();
        });
        seg.appendChild(b);
      });
      box.appendChild(seg);
      if (st.mode === 'online') return renderRooms(keepId === 'rsfb-q' ? keepVal : '');
      if (!st.town) return renderTowns(keepId === 'rsfb-c' ? keepVal : '');
      box.appendChild(lab(T('town')));
      box.appendChild(picked(st.town.city, join([st.town.region, st.town.country], ', '), function () { seq++; st.town = null; st.list = null; render(); focusIn('#rsfb-c'); }));
      renderMeetings(keepId === 'rsfb-q' ? keepVal : '');
    }

    // The program: one button. With nothing picked it asks "Which program?"; a tap opens the list under it, every
    // program of every map (the map the visitor is on first), each with its full name, narrowed as they type. With a
    // program picked it names the program, and a tap opens the list again to change it.
    function progButton() {
      var b = el('button', 'rsfb-pick' + (st.prog ? ' on' : '')), t = el('span');
      b.type = 'button'; b.setAttribute('aria-expanded', String(!st.prog && st.open));
      if (st.prog) {
        t.appendChild(name(P().label));
        if (P().full) { var pf = el('span'); pf.textContent = P().full; t.appendChild(pf); }
        b.setAttribute('aria-label', T('whichFellowship') + ' ' + P().label + (P().full ? ', ' + P().full : '') + '. ' + T('change'));
      } else t.textContent = T('whichFellowship');
      b.appendChild(t);
      b.addEventListener('click', function () {
        seq++;
        if (st.prog) { st.prog = null; st.town = null; st.list = null; st.open = true; } else st.open = !st.open;
        render();
        // a phone's keyboard would cover the list it has just opened: there the box waits for a tap
        if (st.open && !(window.matchMedia && matchMedia('(pointer:coarse)').matches)) focusIn('#rsfb-p'); else focusIn('.rsfb-pick');
      });
      return b;
    }
    function renderPrograms(val) {
      box.appendChild(progButton());
      if (!st.open) { box.appendChild(cantFind()); return; }
      var choose = function (code) { st.prog = code; st.open = false; render(); nextBox(); };
      var all = home.progs.slice();
      MAPS.forEach(function (m) { if (m !== home) all = all.concat(m.progs); });
      var opts = el('div', 'rsfb-opts'), note = el('p', 'rsfb-note'); note.setAttribute('aria-live', 'polite');
      opts.setAttribute('role', 'group'); opts.setAttribute('aria-label', T('whichFellowship'));
      var show = function () {
        var words = fold(i.value).replace(/\./g, '').split(/\s+/).filter(Boolean);
        // every typed word starts one of the program's words: "al" finds Al-Anon, "gam" Gamblers and Gam-Anon, "da" DA and DAA
        var hits = all.filter(function (p) { return words.every(function (w) { return p.words.some(function (x) { return x.indexOf(w) === 0; }); }); });
        opts.innerHTML = '';
        hits.forEach(function (p) { opts.appendChild(option(p.label, p.full, function () { choose(p.code); })); });
        note.textContent = hits.length ? '' : T('noMatch');
      };
      var i = searchInput('rsfb-p', T('progPh'), function () { show(); });
      i.setAttribute('aria-label', T('whichFellowship'));
      box.appendChild(i); box.appendChild(opts); box.appendChild(note); box.appendChild(cantFind());
      if (val) { i.value = val; flow(i); }
      show();
    }

    function renderTowns(val) {
      box.appendChild(lab(T('whichTown'), 'rsfb-c'));
      var opts = el('div', 'rsfb-opts'), note = el('p', 'rsfb-note'); note.setAttribute('aria-live', 'polite');
      var i = searchInput('rsfb-c', T('townPh'), function () {
        clearTimeout(timer);
        var q = i.value.trim();
        if (q.length < 2) { opts.innerHTML = ''; note.textContent = ''; return; }
        timer = setTimeout(function () {
          var my = ++seq; note.textContent = T('looking');
          getJSON(api('cities') + '?q=' + encodeURIComponent(q) + '&p=' + st.prog).then(function (j) {
            if (my !== seq) return;
            // a town's own row; a row that stands for a group of towns (a hub, a country) has no list of its own
            var rows = (j.cities || []).filter(function (c) { return c.slug && c.city && !c.hub && !c.area; }).slice(0, 8);
            opts.innerHTML = '';
            rows.forEach(function (c) {
              opts.appendChild(option(c.city, join([join([c.region, c.country], ', '), c.sessions && T('nMeetings', { n: num(c.sessions) })]), function () {
                st.town = { city: c.city, slug: c.slug, region: c.region, country: c.country };
                loadList(c.slug); focusIn('#rsfb-q');
              }));
            });
            note.textContent = rows.length ? '' : T('noTown');
          }).catch(function () { if (my === seq) note.textContent = T('noLoad'); });
        }, 220);
      });
      box.appendChild(i); box.appendChild(opts); box.appendChild(note); box.appendChild(cantFind());
      if (val) { i.value = val; flow(i); i.dispatchEvent(new Event('input')); }
    }

    function renderMeetings(val) {
      box.appendChild(lab(T('whichProg', { p: P().label }), 'rsfb-q'));
      var opts = el('div', 'rsfb-opts'), note = el('p', 'rsfb-note'); note.setAttribute('aria-live', 'polite');
      var i = searchInput('rsfb-q', T('meetingSearchPh'), show), asked = saidLine();
      if (Array.isArray(st.list)) said(asked, { statement: st.said });
      box.appendChild(i); box.appendChild(opts); box.appendChild(note); box.appendChild(asked); box.appendChild(cantFind());
      if (val) { i.value = val; flow(i); }
      show();
      function show() {
        opts.innerHTML = '';
        if (st.list === 'loading' || st.list == null) { note.textContent = T('loadingList', { town: st.town.city, p: P().label }); return; }
        if (st.list === 'error') { note.textContent = T('noLoad'); return; }
        var words = fold(i.value).split(/\s+/).filter(Boolean);
        var hits = st.list.filter(function (r) { return words.every(function (w) { return r.hay.indexOf(w) >= 0; }); });
        hits.slice(0, SHOW).forEach(function (r) {
          var m = r.m, when = join([dayName(m.day, m.day_name), clock(m.start, m.start_12h)], ' '), whenEn = join([m.day_name, m.start_12h], ' ');
          opts.appendChild(option(m.name, join([when, join([m.venue, m.address], ', ')]), function () {
            st.pick = { name: m.name, line: join([P().label, when, m.venue || m.address]),
              text: join([m.name, P().label, whenEn, join([m.venue, m.address], ', ')]), page: m.page || '' };
            render(); focusIn('#rsfb-t');
          }));
        });
        note.textContent = !hits.length ? T('noMatch')
          : hits.length > SHOW ? T('showing', { a: num(SHOW), b: num(hits.length) }) : '';
      }
    }

    function renderRooms(val) {
      box.appendChild(lab(T('whichOnline'), 'rsfb-q'));
      var opts = el('div', 'rsfb-opts'), note = el('p', 'rsfb-note'), asked = saidLine(); note.setAttribute('aria-live', 'polite');
      var i = searchInput('rsfb-q', T('roomPh'), function () {
        clearTimeout(timer);
        var q = i.value.trim();
        if (q.length < 2) { opts.innerHTML = ''; note.textContent = ''; said(asked); return; }
        timer = setTimeout(function () {
          var my = ++seq; note.textContent = T('looking');
          getJSON(api('rooms') + '?q=' + encodeURIComponent(q) + '&p=' + st.prog).then(function (j) {
            if (my !== seq) return;
            opts.innerHTML = '';
            (j.rooms || []).forEach(function (r) {
              var zone = r.timezone ? ' (' + r.timezone.replace(/_/g, ' ') + ')' : '';
              var when = join([dayName(r.day, r.day_name), clock(r.time, r.time_12h)], ' ') + zone, whenEn = join([r.day_name, r.time_12h], ' ') + zone;
              opts.appendChild(option(r.name, join([when, r.town && T('alsoIn', { town: r.town })]), function () {
                st.pick = { name: r.name, line: join([P().label, T('onlineWord'), when]), text: join([r.name, P().label, 'online', whenEn]), page: r.page || '' };
                render(); focusIn('#rsfb-t');
              }));
            });
            said(asked, (j.rooms || []).length ? j : null);
            note.textContent = !(j.rooms || []).length ? T('noRoom')
              : j.more ? T('more', { n: num(j.more) }) : '';
          }).catch(function () { if (my === seq) note.textContent = T('noLoad'); });
        }, 250);
      });
      box.appendChild(i); box.appendChild(opts); box.appendChild(note); box.appendChild(asked); box.appendChild(cantFind());
      if (val) { i.value = val; flow(i); i.dispatchEvent(new Event('input')); }
    }

    render();
    return {
      value: function () {
        if (st.pick) return { meeting: st.pick.text, page: st.pick.page };
        // the typed box: its start alone (the program and town it began with) is not a meeting yet
        if (st.manual) { var typed = st.manualText.trim(); return { meeting: typed && typed !== st.manualPre.trim() ? st.manualLead + typed : '', page: '' }; }
        return { meeting: '', page: '' };
      },
      first: function () { return box.querySelector('#rsfb-c, #rsfb-q, #rsfb-m, .rsfb-pick'); }
    };
  }

  var find = null;
  function showForm(c, meeting) {
    var b = body();
    b.innerHTML = '<form class="rsfb-form" novalidate>' +
      '<p class="rsfb-lede" style="margin-bottom:0"><strong></strong></p>' +
      (c.k === 'meeting' ? '<div class="rsfb-find"></div>' : '') +
      '<label for="rsfb-t"></label><textarea id="rsfb-t" name="message"></textarea>' +
      '<label for="rsfb-e"></label><input id="rsfb-e" name="your_email" type="email" dir="ltr" autocomplete="email" inputmode="email" required placeholder="you@example.com">' +
      '<p class="rsfb-note rsfb-en"></p>' +
      '<div class="rsfb-hp" aria-hidden="true"><label>Leave this empty <input name="website2" tabindex="-1" autocomplete="off"></label></div>' +
      '<div class="rsfb-row"><button type="button" class="rsfb-back"></button><button type="submit" class="rsfb-send"></button></div>' +
      '<div class="rsfb-msg" role="status" aria-live="polite"></div></form>';
    say(b, 'strong', T(c.k + 'T'));
    say(b, 'label[for="rsfb-t"]', T(c.k + 'Q'));
    say(b, 'label[for="rsfb-e"]', T('email'));
    say(b, '.rsfb-en', T('emailNote'));
    say(b, '.rsfb-back', T('back'));
    say(b, '.rsfb-send', T('send'));
    var t = b.querySelector('#rsfb-t'); t.placeholder = T(c.k + 'Ph');
    t.addEventListener('input', function () { flow(t); });
    find = c.k === 'meeting' ? finder(b.querySelector('.rsfb-find'), meeting) : null;
    try { var saved = localStorage.getItem('rsfb-email'); if (saved) b.querySelector('#rsfb-e').value = saved; } catch (e) {}
    b.querySelector('.rsfb-back').addEventListener('click', showChoices);
    b.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); send(c, e.target); });
    var first = find && find.first();
    (first || t).focus();
  }

  // what /api/feedback says back is English, so its `code` picks the panel's own words for it
  var CODES = { no_message: 'errMsg', no_email: 'errEmail', bad_email: 'errEmail', busy: 'errBusy' };
  function send(c, form) {
    var msg = form.querySelector('.rsfb-msg'), btn = form.querySelector('.rsfb-send');
    var data = {
      kind: c.k,
      message: form.message.value.trim(),
      meeting: find ? find.value().meeting : '',
      meeting_page: find ? find.value().page : '',
      your_email: form.your_email.value.trim(),
      website2: form.website2.value,
      page: location.href.split('#')[0],
      lang: HTML_LANG
    };
    msg.className = 'rsfb-msg';
    if (c.k === 'meeting' && !data.meeting) { msg.className = 'rsfb-msg err'; msg.textContent = T('errPick'); var f0 = find && find.first(); if (f0) f0.focus(); return; }
    if (!data.message) { msg.className = 'rsfb-msg err'; msg.textContent = T(c.k === 'meeting' ? 'errWhat' : 'errMsg'); form.message.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.your_email)) { msg.className = 'rsfb-msg err'; msg.textContent = T('errEmail'); form.your_email.focus(); return; }
    btn.disabled = true; btn.textContent = T('sending');
    try { localStorage.setItem('rsfb-email', data.your_email); } catch (e) {}
    fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok) {
          body().innerHTML = '<div class="rsfb-done"><div style="font-size:40px" aria-hidden="true">💛</div><h3 style="margin:6px 0 8px;font:600 21px var(--font-display,Georgia,serif)"></h3><p></p><div class="rsfb-row"><button type="button" class="rsfb-send"></button></div></div>';
          say(body(), 'h3', T('doneT'));
          say(body(), 'p', T('done'));
          say(body(), '.rsfb-send', T('close'));
          body().querySelector('.rsfb-send').addEventListener('click', close);
          body().querySelector('.rsfb-send').focus();
        } else {
          btn.disabled = false; btn.textContent = T('send');
          msg.className = 'rsfb-msg err';
          msg.textContent = T(CODES[res.j && res.j.code] || 'errSend');
        }
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = T('send');
        msg.className = 'rsfb-msg err';
        msg.textContent = T('errNet');
      });
  }

  // ---- a meeting page's "Report a problem with this meeting" link ----------------------------------------------
  // Every meeting page ends with a link to /add-meeting/?page=<the meeting's page>&name=<its name> (meeting-finder
  // server/pages.mjs grp.report; the address is the same in every language). That address is the older form, which
  // stays for a browser without JavaScript. With this script on the page, a plain tap on such a link opens the panel
  // instead, with that meeting picked. A tap with Ctrl/Cmd/Shift, a middle click or a link made to open elsewhere goes
  // to the form as before.
  function reportLink(a) {
    try {
      var u = new URL(a.getAttribute('href'), location.href);
      if (u.hostname !== location.hostname && !/^(www\.)?recoverystarts\.com$/.test(u.hostname)) return null;
      if (!/^\/(?:[a-z]{2}\/)?add-meeting\/?$/.test(u.pathname)) return null;
      var page = u.searchParams.get('page') || '';
      if (!/^https?:\/\/(www\.)?recoverystarts\.com\//.test(page) && page.indexOf(location.origin + '/') !== 0) return null;
      return { page: page, name: (u.searchParams.get('name') || '').trim() };
    } catch (e) { return null; }
  }
  function onClick(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href*="add-meeting/?page="]') : null;
    if (!a || (a.target && a.target !== '_self')) return;
    var m = reportLink(a);
    if (!m) return;
    e.preventDefault();
    open(m);
  }

  function place() {
    d.addEventListener('click', onClick);
    var st = el('style'); st.id = 'rsfb-css'; st.textContent = CSS; d.head.appendChild(st);
    // the top bar: main site (.nav-inner) or meeting pages (.rsn-in), just before the globe
    var bar = d.querySelector('nav.nav .nav-inner') || d.querySelector('header.rsn .rsn-in');
    if (bar) {
      var globe = bar.querySelector('.rs-globe, .rsn-globe');
      var before = globe || bar.querySelector('.nav-toggle, .rsn-phone');
      var b = button('rsfb-bar');
      if (before) bar.insertBefore(b, before); else bar.appendChild(b);
      var host = bar.closest('nav.nav, header.rsn'); if (host) host.classList.add('rsfb-on');
      // the bars measure themselves to choose desktop or phone layout; measure again with the button in
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }
    // the home page: a second button on the side across from Pick your map (top left; top right on a right-to-left
    // page, where Pick your map is on the left), while the hero is in view
    var pick = d.getElementById('pk-fab'), hero = d.getElementById('top');
    if (pick && hero) {
      var f = button('rsfb-fab', true);
      f.setAttribute('aria-label', T('fb') + ': ' + T('fbSub'));
      d.body.appendChild(f);
      // the two buttons share the row: this one takes the room Pick your map leaves, dropping its second line and
      // then its words when a language's are too long for the phone
      var fit = function () {
        f.classList.remove('rsfb-slim', 'rsfb-tiny');
        var r = pick.getBoundingClientRect();
        if (!r.width) return;
        var room = (getComputedStyle(f).direction === 'rtl' ? window.innerWidth - r.right : r.left) - 14 - 8;
        if (f.offsetWidth > room) f.classList.add('rsfb-slim');
        if (f.offsetWidth > room) f.classList.add('rsfb-tiny');
      };
      fit();
      window.addEventListener('resize', fit); window.addEventListener('load', fit);
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { f.classList.toggle('rsfb-gone', !es[0].isIntersecting); }, { rootMargin: '-35% 0px 0px 0px' });
        io.observe(hero);
      }
    }
  }

  // The page's words first, then the buttons: a language file sets window.RSFB_T = { key: words }. No file for English;
  // a file that fails or takes more than 4 seconds leaves the panel in English.
  function start() {
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', place); else place();
  }
  if (LANG === 'en') start();
  else {
    var began = false, go = function () { if (began) return; began = true; if (window.RSFB_T && typeof window.RSFB_T === 'object') TR = window.RSFB_T; start(); };
    try {
      var sc = d.createElement('script');
      sc.src = '/rs-feedback/' + LANG + '.js'; sc.async = true; sc.onload = go; sc.onerror = go;
      d.head.appendChild(sc);
      setTimeout(go, 4000);
    } catch (e) { go(); }
  }
})();
