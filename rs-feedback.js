/* rs-feedback.js — the Feedback button, on the main site and on the meeting pages.
 *
 * One file for both: the main site loads it from app.js, the meeting pages (meeting-finder server/sitenav.mjs) with a
 * <script src="/rs-feedback.js" defer>. It puts a round, glowing feedback bubble in the top bar (the main site's .nav-inner
 * or the meeting pages' .rsn-in), and on the home page a "Feedback · Report or suggest" button at the top left, beside
 * "Pick your map", while the hero is on screen. Tapping either opens a panel with three choices: something's broken, a feature idea, or a meeting's
 * info is wrong; that one finds the meeting on our map: in person (town → fellowship → meeting, searched as they type) or
 * online (by the room's name), with "I can't find it" for a plain text box at any step. The panel sits above anything pinned over the bottom of the screen (the sticky ad). Each asks for the visitor's email and posts to /api/feedback (recoverystarts-site
 * functions/api/feedback.js), which emails addict2influencer@gmail.com with the visitor as reply-to.
 * Plain script, no libraries; everything it adds is classed rsfb- so nothing collides. English for now.
 */
(function () {
  'use strict';
  if (window.__rsfb) return; window.__rsfb = 1;
  var d = document;

  var CSS = [
    '.rsfb-btn{display:inline-flex;align-items:center;gap:7px;flex:none;height:38px;padding:0 14px 0 11px;border-radius:999px;border:1.5px solid transparent;',
    'background:linear-gradient(#0E111C,#0E111C) padding-box,linear-gradient(120deg,#F5B942,#2DD4BF 55%,#8B5CF6) border-box;color:#F2F4FF;',
    'font:600 14px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer;position:relative;white-space:nowrap;-webkit-tap-highlight-color:transparent;',
    'box-shadow:0 0 18px -4px rgba(245,185,66,.55),0 0 26px -10px rgba(45,212,191,.7)}',
    '.rsfb-btn:hover{box-shadow:0 0 22px -2px rgba(245,185,66,.75),0 0 30px -8px rgba(45,212,191,.85)}',
    '.rsfb-btn:focus-visible{outline:3px solid #2DD4BF;outline-offset:2px}',
    '.rsfb-btn svg{flex:none;color:#F5B942}',
    '.rsfb-btn .rsfb-dot{position:absolute;top:-2px;right:-2px;width:10px;height:10px;border-radius:50%;background:#F5B942;box-shadow:0 0 0 0 rgba(245,185,66,.7);animation:rsfb-ping 2.4s ease-out infinite}',
    '@keyframes rsfb-ping{0%{box-shadow:0 0 0 0 rgba(245,185,66,.7)}70%{box-shadow:0 0 0 9px rgba(245,185,66,0)}100%{box-shadow:0 0 0 0 rgba(245,185,66,0)}}',
    /* the top-bar bubble: icon only, round, the globe's size */
    '.rsfb-bar{width:40px;height:40px;padding:0;justify-content:center}.rsfb-bar .rsfb-lab{display:none}.rsfb-bar svg{width:21px;height:21px}',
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
    /* home hero: top left, the mirror of Pick your map */
    '.rsfb-fab{position:fixed;z-index:900;left:14px;max-width:calc(50vw - 24px);top:calc(var(--nav-height,64px) + 12px);height:auto;padding:9px 16px 9px 12px;border-radius:16px;font-size:15px;transition:opacity .25s,transform .25s}',
    '.rsfb-fab .rsfb-sub{display:block;font-weight:500;font-size:12px;color:#9FB0C6;margin-top:3px}',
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
    '.rsfb-choice{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:14px 16px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#F2F4FF;cursor:pointer;font:inherit}',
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
    '.rsfb-opt{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#F2F4FF;font:inherit;cursor:pointer}',
    '.rsfb-opt:hover,.rsfb-opt:focus-visible{border-color:#2DD4BF;background:rgba(45,212,191,.08);outline:none}',
    '.rsfb-opt b{display:block;font-weight:600;font-size:15px}.rsfb-opt span{display:block;color:#9FB0C6;font-size:13px;margin-top:2px}',
    '.rsfb-picked{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(45,212,191,.55);background:rgba(45,212,191,.08)}',
    '.rsfb-picked>div{flex:1;min-width:0}.rsfb-picked b{display:block;font-weight:600}.rsfb-picked span{display:block;color:#B9C3DA;font-size:13px}',
    '.rsfb-picked .rsfb-link{margin:0;flex:none}',
    '.rsfb-chips{display:flex;flex-wrap:wrap;gap:8px}',
    '.rsfb-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:#F2F4FF;font:600 15px var(--font-ui,system-ui,sans-serif);cursor:pointer}',
    '.rsfb-chip span{font-weight:500;font-size:13px;color:#9FB0C6}',
    '.rsfb-chip:hover,.rsfb-chip:focus-visible{border-color:#2DD4BF;outline:none}',
    '.rsfb-link{display:inline-block;margin-top:8px;padding:6px 2px;border:0;background:none;color:#2DD4BF;font:600 14px var(--font-ui,system-ui,sans-serif);text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
    '.rsfb-row2{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.rsfb-row2 .rsfb-link{margin:0}',
    '.rsfb-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}',
    '@media (prefers-reduced-motion:reduce){.rsfb-btn .rsfb-dot{animation:none}.rsfb-fab,.rsfb-ov{transition:none}}'
  ].join('');

  var ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M12 8v4M12 15.5h.01"/></svg>';
  var CHOICES = [
    { k: 'broken', ico: '⚠️', bg: 'rgba(252,165,165,.14)', t: "Something's broken", s: 'A page, a button or the map isn’t working right.',
      q: 'What went wrong?', ph: 'What you tapped, what you expected, and what happened instead.' },
    { k: 'feature', ico: '✨', bg: 'rgba(245,185,66,.16)', t: 'Suggest a feature', s: 'An idea that would make the map better for you.',
      q: 'What would help?', ph: 'Tell us the idea, and how you’d use it.' },
    { k: 'meeting', ico: '📍', bg: 'rgba(45,212,191,.14)', t: "This meeting's info is wrong", s: 'A time, place, link or a meeting that closed.',
      q: 'What’s wrong with it?', ph: 'For example: it moved to 7:30, or the Zoom link no longer works.' }
  ];

  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function button(cls, sub) {
    var b = el('button', 'rsfb-btn ' + cls);
    b.type = 'button';
    b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = ICON + '<span class="rsfb-lab">Feedback' + (sub ? '<span class="rsfb-sub">' + sub + '</span>' : '') + '</span><span class="rsfb-dot" aria-hidden="true"></span>';
    if (!sub) { b.setAttribute('aria-label', 'Feedback'); b.title = 'Feedback'; }
    b.addEventListener('click', open);
    return b;
  }

  var ov = null, lastFocus = null, prevOverflow = '', liftTimer = null;
  function open() {
    lastFocus = d.activeElement;
    if (!ov) build();
    showChoices();
    if (ov.hidden) prevOverflow = d.documentElement.style.overflow;
    ov.hidden = false;
    d.documentElement.style.overflow = 'hidden';
    lift();
    clearInterval(liftTimer); liftTimer = setInterval(lift, 800);   // the ad can arrive, change size or close while the panel is open
    var f = ov.querySelector('.rsfb-choice'); if (f) f.focus();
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
    ov.innerHTML = '<div class="rsfb-box"><div class="rsfb-head"><h2 id="rsfb-h">Help us make this better</h2><button type="button" class="rsfb-x" aria-label="Close">✕</button></div><div class="rsfb-body"></div></div>';
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.rsfb-x').addEventListener('click', close);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !ov.hidden) close(); });
    window.addEventListener('resize', lift);
    d.body.appendChild(ov);
  }
  function body() { return ov.querySelector('.rsfb-body'); }

  function showChoices() {
    var b = body();
    b.innerHTML = '<p class="rsfb-lede">Recovery Starts is built by a small team, so you’re our testers. Pick one and tell us. We read every message and write back.</p><div class="rsfb-choices"></div>';
    var list = b.querySelector('.rsfb-choices');
    CHOICES.forEach(function (c) {
      var x = el('button', 'rsfb-choice');
      x.type = 'button';
      x.innerHTML = '<i style="background:' + c.bg + '" aria-hidden="true">' + c.ico + '</i><span><b></b><span></span></span>';
      x.querySelector('b').textContent = c.t;
      x.querySelector('span span').textContent = c.s;
      x.addEventListener('click', function () { showForm(c); });
      list.appendChild(x);
    });
  }

  // ---- "This meeting's info is wrong": find the meeting on our map ----------------------------------------------
  // In person: a town (the map's own town search, /meetings/api/cities), then a fellowship that meets there (with its
  // count), then the meeting, searched by name, building or street in that town's list (/meetings/api/meetings).
  // Online: the room's name (/meetings/api/rooms). "I can't find it" turns any step into a plain text box. On a meeting's
  // own page the meeting is already picked; on a town page the town and fellowship are.
  var FELLOWSHIPS = { aa: 'AA', na: 'NA', ca: 'CA', cma: 'CMA' };
  var FULL = { aa: 'Alcoholics Anonymous', na: 'Narcotics Anonymous', ca: 'Cocaine Anonymous', cma: 'Crystal Meth Anonymous' };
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

  function finder(box) {
    var st = { mode: 'place', town: null, prog: null, list: null, pick: null, manual: false, manualText: '' };
    var seq = 0, timer = null;
    var path = location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);   // ["meetings","aa","calgary","group"]
    var progHere = path[0] === 'meetings' && FELLOWSHIPS[path[1]] ? path[1] : null;
    // /meetings/aa/<town>/ is a town page and /meetings/aa/<town>/<group>/ a meeting's; these words are other pages
    var other = { online: 1, tonight: 1, holidays: 1, state: 1, country: 1 };
    if (path[0] === 'online' || (progHere && path[2] === 'online')) st.mode = 'online';
    if (progHere && other[path[2]]) progHere = null;
    if (progHere && path.length === 4) {
      var h1 = d.querySelector('main h1, h1');
      var nm = (h1 && h1.textContent.trim()) || d.title.split(/[|·–—]/)[0].trim();
      st.pick = { name: nm, line: 'The meeting on this page', text: join([nm, FELLOWSHIPS[progHere], 'from its page']), page: location.href.split('#')[0].split('?')[0] };
    } else if (progHere && path.length === 3) {
      loadList(path[2], progHere, true);
    }

    function loadList(slug, prog, fromPage) {
      st.prog = prog; st.list = 'loading';
      var my = ++seq;
      getJSON('/meetings/api/meetings?town=' + encodeURIComponent(slug) + '&p=' + prog).then(function (j) {
        if (my !== seq) return;
        if (fromPage && j.town) { var c = {}; c[prog] = j.count; st.town = { city: j.town.city, slug: j.town.slug, region: j.town.region, country: j.town.country, progs: c }; }
        st.list = (j.meetings || []).map(function (m) {
          return { m: m, hay: fold(join([m.name, m.group, m.venue, m.address, m.day_name, m.start_12h], ' ')) };
        });
        render();
      }).catch(function () { if (my !== seq) return; st.list = 'error'; render(); });
      render();
    }

    function lab(text, forId) { var l = el('label'); if (forId) l.htmlFor = forId; l.textContent = text; return l; }
    function linkBtn(text, fn) { var b = el('button', 'rsfb-link'); b.type = 'button'; b.textContent = text; b.addEventListener('click', fn); return b; }
    function picked(title, sub, onChange) {
      var p = el('div', 'rsfb-picked'), t = el('div');
      var b = el('b'); b.textContent = title; t.appendChild(b);
      if (sub) { var s = el('span'); s.textContent = sub; t.appendChild(s); }
      p.appendChild(t); p.appendChild(linkBtn('Change', onChange));
      return p;
    }
    function option(title, sub, fn) {
      var o = el('button', 'rsfb-opt'); o.type = 'button';
      var b = el('b'); b.textContent = title; o.appendChild(b);
      if (sub) { var s = el('span'); s.textContent = sub; o.appendChild(s); }
      o.addEventListener('click', fn);
      return o;
    }
    function cantFind() {
      return linkBtn('I can’t find it', function () {
        st.manual = true;
        st.manualText = st.mode === 'online' ? 'Online: ' : st.town ? join([st.prog && FELLOWSHIPS[st.prog], st.town.city], ', ') + ': ' : '';
        render(); focusIn('#rsfb-m', true);
      });
    }
    function focusIn(sel, end) { var f = box.closest('form'), e = box.querySelector(sel) || (f && f.querySelector(sel)); if (!e) return; e.focus(); if (end && e.setSelectionRange) { var n = e.value.length; e.setSelectionRange(n, n); } }
    // a search box whose Enter picks the first match instead of sending the form
    function searchInput(id, ph, onInput) {
      var i = el('input'); i.id = id; i.type = 'search'; i.autocomplete = 'off'; i.setAttribute('autocapitalize', 'off'); i.setAttribute('enterkeyhint', 'search'); i.placeholder = ph;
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
      // in person or online
      var seg = el('div', 'rsfb-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Where the meeting is held');
      [['place', '📍 In person'], ['online', '💻 Online']].forEach(function (x) {
        var b = el('button'); b.type = 'button'; b.textContent = x[1]; b.setAttribute('aria-pressed', String(st.mode === x[0]));
        b.addEventListener('click', function () {
          if (st.mode === x[0]) return;
          seq++; st = { mode: x[0], town: null, prog: null, list: null, pick: null, manual: false, manualText: '' };
          render(); focusIn(x[0] === 'online' ? '#rsfb-q' : '#rsfb-c');
        });
        seg.appendChild(b);
      });
      box.appendChild(seg);

      if (st.pick) {
        box.appendChild(lab('The meeting'));
        box.appendChild(picked(st.pick.name, st.pick.line, function () { st.pick = null; render(); focusIn('#rsfb-q'); }));
        return;
      }
      if (st.manual) {
        box.appendChild(lab('Which meeting?', 'rsfb-m'));
        var m = el('input'); m.id = 'rsfb-m'; m.name = 'meeting'; m.autocomplete = 'off'; m.placeholder = 'Its name and town, or the link to its page'; m.value = st.manualText;
        m.addEventListener('input', function () { st.manualText = m.value; });
        box.appendChild(m);
        box.appendChild(linkBtn('Search our list instead', function () { st.manual = false; render(); focusIn(st.mode === 'online' || st.prog ? '#rsfb-q' : '#rsfb-c'); }));
        return;
      }
      if (st.mode === 'online') return renderRooms(keepId === 'rsfb-q' ? keepVal : '');
      if (!st.town) return renderTowns(keepId === 'rsfb-c' ? keepVal : '');
      box.appendChild(lab('Town or city'));
      box.appendChild(picked(st.town.city, join([st.town.region, st.town.country], ', '), function () { seq++; st.town = null; st.prog = null; st.list = null; render(); focusIn('#rsfb-c'); }));
      if (!st.prog) return renderFellowships();
      renderMeetings(keepId === 'rsfb-q' ? keepVal : '');
    }

    function renderTowns(val) {
      box.appendChild(lab('Which town or city?', 'rsfb-c'));
      var opts = el('div', 'rsfb-opts'), note = el('p', 'rsfb-note'); note.setAttribute('aria-live', 'polite');
      var i = searchInput('rsfb-c', 'Start typing, like Calgary', function () {
        clearTimeout(timer);
        var q = i.value.trim();
        if (q.length < 2) { opts.innerHTML = ''; note.textContent = ''; return; }
        timer = setTimeout(function () {
          var my = ++seq; note.textContent = 'Looking…';
          getJSON('/meetings/api/cities?q=' + encodeURIComponent(q)).then(function (j) {
            if (my !== seq) return;
            var rows = (j.cities || []).filter(function (c) { return c.slug && c.progs && Object.keys(c.progs).some(function (k) { return FELLOWSHIPS[k] && c.progs[k] > 0; }); }).slice(0, 8);
            opts.innerHTML = '';
            rows.forEach(function (c) {
              opts.appendChild(option(c.city, join([join([c.region, c.country], ', '), (c.total || c.sessions) + ' meetings']), function () {
                st.town = { city: c.city, slug: c.slug, region: c.region, country: c.country, progs: c.progs };
                var ks = Object.keys(c.progs).filter(function (k) { return FELLOWSHIPS[k] && c.progs[k] > 0; });
                if (ks.length === 1) loadList(c.slug, ks[0]); else render();
                focusIn(ks.length === 1 ? '#rsfb-q' : '.rsfb-chip');
              }));
            });
            note.textContent = rows.length ? '' : 'No town by that name on our map yet.';
          }).catch(function () { if (my === seq) note.textContent = 'That didn’t load. Tap “I can’t find it” to type it instead.'; });
        }, 220);
      });
      box.appendChild(i); box.appendChild(opts); box.appendChild(note); box.appendChild(cantFind());
      if (val) { i.value = val; i.dispatchEvent(new Event('input')); }
    }

    function renderFellowships() {
      box.appendChild(lab('Which fellowship?'));
      var chips = el('div', 'rsfb-chips');
      Object.keys(FELLOWSHIPS).forEach(function (k) {
        var n = st.town.progs && st.town.progs[k];
        if (!n) return;
        var b = el('button', 'rsfb-chip'); b.type = 'button'; b.title = FULL[k];
        b.innerHTML = '<b></b><span></span>'; b.querySelector('b').textContent = FELLOWSHIPS[k]; b.querySelector('span').textContent = n;
        b.addEventListener('click', function () { loadList(st.town.slug, k); focusIn('#rsfb-q'); });
        chips.appendChild(b);
      });
      box.appendChild(chips); box.appendChild(cantFind());
    }

    function renderMeetings(val) {
      var head = el('div', 'rsfb-row2');
      head.appendChild(lab('Which ' + FELLOWSHIPS[st.prog] + ' meeting?', 'rsfb-q'));
      head.appendChild(linkBtn('Other fellowship', function () { seq++; st.prog = null; st.list = null; render(); focusIn('.rsfb-chip'); }));
      box.appendChild(head);
      var opts = el('div', 'rsfb-opts'), note = el('p', 'rsfb-note'); note.setAttribute('aria-live', 'polite');
      var i = searchInput('rsfb-q', 'Its name, building or street', show);
      box.appendChild(i); box.appendChild(opts); box.appendChild(note); box.appendChild(cantFind());
      if (val) i.value = val;
      show();
      function show() {
        opts.innerHTML = '';
        if (st.list === 'loading' || st.list == null) { note.textContent = 'Loading ' + st.town.city + '’s ' + FELLOWSHIPS[st.prog] + ' meetings…'; return; }
        if (st.list === 'error') { note.textContent = 'That list didn’t load. Tap “I can’t find it” to type it instead.'; return; }
        var words = fold(i.value).split(/\s+/).filter(Boolean);
        var hits = st.list.filter(function (r) { return words.every(function (w) { return r.hay.indexOf(w) >= 0; }); });
        hits.slice(0, SHOW).forEach(function (r) {
          var m = r.m;
          opts.appendChild(option(m.name, join([m.day_name + ' ' + m.start_12h, join([m.venue, m.address], ', ')]), function () {
            st.pick = { name: m.name, line: join([FELLOWSHIPS[st.prog], m.day_name + ' ' + m.start_12h, m.venue || m.address]),
              text: join([m.name, FELLOWSHIPS[st.prog], m.day_name + ' ' + m.start_12h, join([m.venue, m.address], ', ')]), page: m.page || '' };
            render(); focusIn('#rsfb-t');
          }));
        });
        note.textContent = !hits.length ? 'Nothing matches that. Try fewer words, or tap “I can’t find it”.'
          : hits.length > SHOW ? 'Showing ' + SHOW + ' of ' + hits.length + '. Keep typing to narrow it down.' : '';
      }
    }

    function renderRooms(val) {
      box.appendChild(lab('Which online meeting?', 'rsfb-q'));
      var opts = el('div', 'rsfb-opts'), note = el('p', 'rsfb-note'); note.setAttribute('aria-live', 'polite');
      var i = searchInput('rsfb-q', 'Type its name', function () {
        clearTimeout(timer);
        var q = i.value.trim();
        if (q.length < 2) { opts.innerHTML = ''; note.textContent = ''; return; }
        timer = setTimeout(function () {
          var my = ++seq; note.textContent = 'Looking…';
          getJSON('/meetings/api/rooms?q=' + encodeURIComponent(q)).then(function (j) {
            if (my !== seq) return;
            opts.innerHTML = '';
            (j.rooms || []).forEach(function (r) {
              var when = join([r.day_name, r.time_12h], ' ') + (r.timezone ? ' (' + r.timezone.replace(/_/g, ' ') + ')' : '');
              opts.appendChild(option(r.name, join([r.fellowship, when, r.town && 'also in ' + r.town]), function () {
                st.pick = { name: r.name, line: join([r.fellowship, 'online', when]), text: join([r.name, r.fellowship, 'online', when]), page: r.page || '' };
                render(); focusIn('#rsfb-t');
              }));
            });
            note.textContent = !(j.rooms || []).length ? 'No online meeting by that name on our map.'
              : j.more ? 'And ' + j.more + ' more. Add a word to narrow it down.' : '';
          }).catch(function () { if (my === seq) note.textContent = 'That didn’t load. Tap “I can’t find it” to type it instead.'; });
        }, 250);
      });
      box.appendChild(i); box.appendChild(opts); box.appendChild(note); box.appendChild(cantFind());
      if (val) { i.value = val; i.dispatchEvent(new Event('input')); }
    }

    render();
    return {
      value: function () {
        if (st.pick) return { meeting: st.pick.text, page: st.pick.page };
        if (st.manual) return { meeting: st.manualText.trim(), page: '' };
        return { meeting: '', page: '' };
      },
      first: function () { return box.querySelector('#rsfb-c, #rsfb-q, #rsfb-m'); }
    };
  }

  var find = null;
  function showForm(c) {
    var b = body();
    b.innerHTML = '<form class="rsfb-form" novalidate>' +
      '<p class="rsfb-lede" style="margin-bottom:0"><strong></strong></p>' +
      (c.k === 'meeting' ? '<div class="rsfb-find"></div>' : '') +
      '<label for="rsfb-t"></label><textarea id="rsfb-t" name="message"></textarea>' +
      '<label for="rsfb-e">Your email</label><input id="rsfb-e" name="your_email" type="email" autocomplete="email" inputmode="email" required placeholder="you@example.com">' +
      '<p class="rsfb-note">So we can write back and talk it through. We don’t share it or add it to any list.</p>' +
      '<div class="rsfb-hp" aria-hidden="true"><label>Leave this empty <input name="website2" tabindex="-1" autocomplete="off"></label></div>' +
      '<div class="rsfb-row"><button type="button" class="rsfb-back">Back</button><button type="submit" class="rsfb-send">Send</button></div>' +
      '<div class="rsfb-msg" role="status" aria-live="polite"></div></form>';
    b.querySelector('strong').textContent = c.t;
    b.querySelector('label[for="rsfb-t"]').textContent = c.q;
    var t = b.querySelector('#rsfb-t'); t.placeholder = c.ph;
    find = c.k === 'meeting' ? finder(b.querySelector('.rsfb-find')) : null;
    try { var saved = localStorage.getItem('rsfb-email'); if (saved) b.querySelector('#rsfb-e').value = saved; } catch (e) {}
    b.querySelector('.rsfb-back').addEventListener('click', showChoices);
    b.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); send(c, e.target); });
    var first = find && find.first();
    (first || t).focus();
  }

  function send(c, form) {
    var msg = form.querySelector('.rsfb-msg'), btn = form.querySelector('.rsfb-send');
    var data = {
      kind: c.k,
      message: form.message.value.trim(),
      meeting: find ? find.value().meeting : '',
      meeting_page: find ? find.value().page : '',
      your_email: form.your_email.value.trim(),
      website2: form.website2.value,
      page: location.href.split('#')[0]
    };
    msg.className = 'rsfb-msg';
    if (c.k === 'meeting' && !data.meeting) { msg.className = 'rsfb-msg err'; msg.textContent = 'Please pick the meeting from the list, or tap “I can’t find it” and type it.'; var f0 = find && find.first(); if (f0) f0.focus(); return; }
    if (!data.message) { msg.className = 'rsfb-msg err'; msg.textContent = c.k === 'meeting' ? 'Please tell us what’s wrong with it.' : 'Please tell us a little about it first.'; form.message.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.your_email)) { msg.className = 'rsfb-msg err'; msg.textContent = 'Please leave an email we can write back to.'; form.your_email.focus(); return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    try { localStorage.setItem('rsfb-email', data.your_email); } catch (e) {}
    fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok) {
          body().innerHTML = '<div class="rsfb-done"><div style="font-size:40px" aria-hidden="true">💛</div><h3 style="margin:6px 0 8px;font:600 21px var(--font-display,Georgia,serif)">Got it, thank you</h3><p></p><div class="rsfb-row"><button type="button" class="rsfb-send">Close</button></div></div>';
          body().querySelector('p').textContent = (res.j && res.j.message) || 'It’s in our inbox, and we’ll write back.';
          body().querySelector('.rsfb-send').addEventListener('click', close);
          body().querySelector('.rsfb-send').focus();
        } else {
          btn.disabled = false; btn.textContent = 'Send';
          msg.className = 'rsfb-msg err';
          msg.textContent = (res.j && res.j.message) || 'That didn’t send. Please try again, or email addict2influencer@gmail.com.';
        }
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Send';
        msg.className = 'rsfb-msg err';
        msg.textContent = 'That didn’t send. Please check your connection, or email addict2influencer@gmail.com.';
      });
  }

  function place() {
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
    // the home page: a second button at the top left, beside Pick your map, while the hero is in view
    var pick = d.getElementById('pk-fab'), hero = d.getElementById('top');
    if (pick && hero) {
      var f = button('rsfb-fab', 'Report or suggest');
      d.body.appendChild(f);
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { f.classList.toggle('rsfb-gone', !es[0].isIntersecting); }, { rootMargin: '-35% 0px 0px 0px' });
        io.observe(hero);
      }
    }
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', place); else place();
})();
