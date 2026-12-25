/* The maker on /share/ (2026-12-24): a 3.5 x 2 inch card, a full-page sign or a square picture to post, each drawn on a canvas from the
   same few fields; the 10-up sheet, the print shop file and the pictures all come from those drawings. The QR code is made here too (qrcode.js, MIT), so nothing typed on the page
   leaves the device. The whole-map code opens /card, which can be pointed somewhere else later without printing new cards. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, W = 1050, H = 600, MAP = 'https://recoverystarts.com/card';
  var canvas = $('sh-card'), icon = new Image(), ready = false;
  if (!canvas || !window.qrcode) return;
  var pick = function (n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; };
  var val = function (id) { var v = $(id).value.trim(); return id === 'sh-when' ? v.replace(/ (?=[ap]\.?m\b)/gi, '\u00a0') : v; };

  function code(text) { var q = qrcode(0, 'M'); q.addData(text); q.make(); return q; }
  function drawCode(c, text, x, y, size, ink) {
    var q = code(text), n = q.getModuleCount(), m = size / n; c.fillStyle = ink || '#12081F';
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(x + k * m, y + r * m, m + .35, m + .35);
  }
  function box(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  var font = function (weight, px) { return weight + ' ' + px + 'px Outfit, system-ui, sans-serif'; };
  function lines(c, text, width) {
    var out = [], line = '';
    text.split(/[ \n]+/).forEach(function (w) { var t = line ? line + ' ' + w : w; if (c.measureText(t).width <= width || !line) line = t; else { out.push(line); line = w; } });
    if (line) out.push(line); return out;
  }
  /* the biggest size that fits: writes it, returns where the next line can go (dry: only measures) */
  var dry = false;
  function put(c, text, x, y, width, weight, big, small, most, lead) {
    var px = big, l; for (; px >= small; px -= 2) { c.font = font(weight, px); l = lines(c, text, width); if (l.length <= most && l.every(function (s) { return c.measureText(s).width <= width; })) break; }
    if (px < small) { px = small; c.font = font(weight, px); l = lines(c, text, width).slice(0, most); }
    l.forEach(function (s, i) { while (c.measureText(s).width > width && s.length > 4) s = s.slice(0, -2) + '…'; if (!dry) c.fillText(s, x, y + px * .8 + i * px * (lead || 1.16)); });
    return y + px * .8 + (l.length - 1) * px * (lead || 1.16) + px * .28;
  }
  function meetingUrl() {
    try { var u = new URL(val('sh-link'), location.origin); return /(^|\.)recoverystarts\.com$/.test(u.hostname) && /^\/(meetings|online|family|substances|behaviors|balance)\/.+/.test(u.pathname) ? 'https://recoverystarts.com' + u.pathname : ''; } catch (e) { return ''; }
  }

  function card(scale, bleed) {
    var cv = document.createElement('canvas'), b = bleed || 0, c, night = pick('sh-look') !== 'paper', one = pick('sh-what') === 'one', url = one ? meetingUrl() || 'https://recoverystarts.com/' : MAP;
    cv.width = Math.round((W + 2 * b) * scale); cv.height = Math.round((H + 2 * b) * scale); c = cv.getContext('2d'); c.scale(scale, scale); c.translate(b, b); c.textBaseline = 'alphabetic';
    if (night) { var g = c.createLinearGradient(0, -b, 260, H + b); g.addColorStop(0, '#5A33B2'); g.addColorStop(.55, '#35207A'); g.addColorStop(1, '#1B1040'); c.fillStyle = g; } else c.fillStyle = '#fff';
    c.fillRect(-b, -b, W + 2 * b, H + 2 * b);
    var ink = night ? '#fff' : '#1B1040', soft = night ? '#D9D2F5' : '#4A4361', teal = night ? '#4FE3CF' : '#0B7D70', L = 58, TW = 560;

    /* the code, on white, with its quiet edge */
    var S = 344, X = W - 58 - S, Y = 74; if (night) { c.fillStyle = '#fff'; box(c, X, Y, S, S, 22); c.fill(); }
    drawCode(c, url, X + 30, Y + 30, S - 60, '#160B33');
    c.textAlign = 'center'; c.fillStyle = soft; c.font = font(500, 28); c.fillText(one ? (val('sh-where') ? 'Scan for directions' : 'Scan for its page') : 'Scan to open the map', X + S / 2, Y + S + 44);
    c.fillStyle = ink; c.font = font(600, 32); c.fillText('recoverystarts.com', X + S / 2, Y + S + 86); c.textAlign = 'left';

    if (one) {
      /* the filler words only show while the card is empty, so they never print */
      var blank = !val('sh-name') && !val('sh-when') && !val('sh-where'), kind = val('sh-kind'), when = val('sh-when') || (blank ? 'Day and time' : ''), place = (val('sh-where') || (blank ? 'The place, then the address' : '')).split(/,\s*/), first = place.shift();
      var y = put(c, val('sh-name') || (blank ? 'Your meeting’s name' : 'Meeting'), L, 62, TW, 600, 72, 40, 3, 1.1);
      if (kind) { c.fillStyle = teal; y = put(c, /meeting/i.test(kind) ? kind : kind + ' meeting', L, y + 14, TW, 600, 34, 26, 1); }
      c.fillStyle = ink; if (when) y = put(c, when, L, y + 26, TW, 600, 44, 28, 2);
      if (first) y = put(c, first, L, y + 26, TW, 500, 34, 26, 2);
      c.fillStyle = soft; if (place.length) put(c, place.join(', '), L, y + 6, TW, 400, 32, 25, 3, 1.22);
    } else {
      if (ready) { c.save(); box(c, L, 60, 112, 112, 26); c.clip(); c.drawImage(icon, L, 60, 112, 112); c.restore(); }
      c.fillStyle = ink; c.font = font(600, 50); c.fillText('Meeting Finder', L + 136, 112); c.fillStyle = teal; c.font = font(500, 30); c.fillText('Free, no sign-up', L + 137, 156);
      c.fillStyle = ink; put(c, 'AA, NA, Al-Anon', L, 228, TW, 600, 62, 40, 1); var y2 = put(c, '& more. One free map.', L, 300, TW, 600, 56, 40, 1);
      c.fillStyle = soft; c.font = font(400, 32); c.fillText('In person and online', L, y2 + 34);
      var from = val('sh-from'); if (from) { c.fillStyle = teal; put(c, from, L, y2 + 62, TW, 600, 36, 24, 1); }
    }
    c.fillStyle = soft; c.font = font(400, 23); c.fillText('Independent. Not affiliated with any fellowship.', L, H - 44);
    if (!night && !b) { c.strokeStyle = '#D5D0E3'; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, H - 2); }
    return cv;
  }
  /* a full-page sign or a square picture: the same words, big, with the code along the bottom */
  function tall(w, h, scale, most) {
    var cv = document.createElement('canvas'), c, u = w / 1080, M = 84 * u, night = pick('sh-look') !== 'paper', one = pick('sh-what') === 'one', url = one ? meetingUrl() || 'https://recoverystarts.com/' : MAP;
    cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); c = cv.getContext('2d'); c.scale(scale, scale); c.textBaseline = 'alphabetic';
    if (night) { var g = c.createLinearGradient(0, 0, w * .35, h); g.addColorStop(0, '#5A33B2'); g.addColorStop(.55, '#35207A'); g.addColorStop(1, '#1B1040'); c.fillStyle = g; } else c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    var ink = night ? '#fff' : '#1B1040', soft = night ? '#D9D2F5' : '#4A4361', teal = night ? '#4FE3CF' : '#0B7D70', T = w - 2 * M, S = 356 * u, X = M, Y = h - M - S, R = X + S + 46 * u, RW = w - M - R;
    var blank = !val('sh-name') && !val('sh-when') && !val('sh-where'), kind = val('sh-kind'), when = val('sh-when') || (blank ? 'Day and time' : ''), place = (val('sh-where') || (blank ? 'The place, then the address' : '')).split(/,\s*/), first = place.shift();
    function words(f) {
      var y = M, z = f * u;
      if (one) {
        if (kind) { c.fillStyle = teal; y = put(c, /meeting/i.test(kind) ? kind : kind + ' meeting', M, y, T, 600, 56 * z, 30 * u, 1) + 20 * z; }
        c.fillStyle = ink; y = put(c, val('sh-name') || (blank ? 'Your meeting’s name' : 'Meeting'), M, y, T, 600, 138 * z, 54 * u, 3, 1.06) + 34 * z;
        if (when) y = put(c, when, M, y, T, 600, 84 * z, 40 * u, 2, 1.12) + 34 * z;
        if (first) y = put(c, first, M, y, T, 500, 60 * z, 34 * u, 2) + 4 * z;
        c.fillStyle = soft; if (place.length) y = put(c, place.join(', '), M, y, T, 400, 50 * z, 30 * u, 3, 1.22);
      } else {
        var i = 124 * z; if (ready && !dry) { c.save(); box(c, M, y, i, i, i * .23); c.clip(); c.drawImage(icon, M, y, i, i); c.restore(); }
        c.fillStyle = ink; put(c, 'Meeting Finder', M + i + 30 * z, y + 14 * z, T - i, 600, 58 * z, 30 * u, 1); c.fillStyle = teal; put(c, 'Free, no sign-up', M + i + 30 * z, y + 78 * z, T - i, 500, 38 * z, 24 * u, 1); y += i + 60 * z;
        c.fillStyle = ink; y = put(c, 'Find a meeting near you', M, y, T, 600, 150 * z, 70 * u, 2, 1.04) + 34 * z;
        c.fillStyle = soft; y = put(c, 'AA, NA, Al-Anon & more. One free map.', M, y, T, 400, 48 * z, 32 * u, 1); y = put(c, 'In person and online.', M, y + 2 * z, T, 400, 48 * z, 32 * u, 1) + 26 * z;
        var from = val('sh-from'); if (from) { c.fillStyle = teal; y = put(c, from, M, y, T, 600, 56 * z, 34 * u, 2); }
      }
      return y;
    }
    var f = most; dry = true; while (f > .4 && words(f) > Y - 30 * u) f -= .05; dry = false; words(f);
    if (night) { c.fillStyle = '#fff'; box(c, X, Y, S, S, 24 * u); c.fill(); }
    var pad = night ? 30 * u : 0; drawCode(c, url, X + pad, Y + pad, S - 2 * pad, '#160B33');
    c.fillStyle = ink; var y = put(c, one ? (val('sh-where') ? 'Scan for directions' : 'Scan for its page') : 'Scan to open the map', R, Y + 40 * u, RW, 600, 50 * u, 30 * u, 1) + 14 * u;
    c.fillStyle = teal; put(c, 'recoverystarts.com', R, y, RW, 600, 50 * u, 30 * u, 1); c.fillStyle = soft; put(c, 'Independent. Not affiliated with any fellowship.', R, Y + S - 74 * u, RW, 400, 28 * u, 22 * u, 2, 1.25);
    return cv;
  }
  var make = function () { return pick('sh-make') || 'card'; }, sheet = function () { return pick('sh-paper') === 'a4' ? [1240, 1754] : [1275, 1650]; };
  function draw(big) { var p = sheet(), m = make(); return m === 'sign' ? tall(p[0], p[1], big ? 2 : 1, 1.3) : m === 'post' ? tall(1080, 1080, big ? 2 : 1, 1) : card(2); }
  function show() { var d = draw(false), c = canvas.getContext('2d'); if (canvas.width !== d.width || canvas.height !== d.height) { canvas.width = d.width; canvas.height = d.height; } c.clearRect(0, 0, d.width, d.height); c.drawImage(d, 0, 0); }
  /* what each kind needs on the page: its buttons, its size, its tip */
  function dress() { var m = make(); document.querySelectorAll('.sh-wrap [data-make]').forEach(function (x) { x.hidden = x.getAttribute('data-make').split(' ').indexOf(m) < 0; }); $('sh-print').textContent = m === 'sign' ? 'Print the sign' : 'Print 10 on a page'; canvas.setAttribute('aria-label', m === 'sign' ? 'Your sign' : m === 'post' ? 'Your picture' : 'Your card'); }

  function save(cv, name) { cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, 'image/png'); }
  function fileName(end) { var n = pick('sh-what') === 'one' ? val('sh-name') : ''; return ((n || 'recovery-starts').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'meeting') + end + '.png'; }

  /* ten cards on a page: 2 across, 5 down, with small cut marks in the margins; or one sign that fills it */
  function print() {
    var a4 = pick('sh-paper') === 'a4', w = a4 ? 8.268 : 8.5, h = a4 ? 11.693 : 11, x0 = (w - 7) / 2, y0 = (h - 10) / 2, s = $('sh-sheet'), st = $('sh-page'), sign = make() === 'sign', src = draw(true).toDataURL('image/png'), t = '', i;
    if (!s) { s = document.createElement('div'); s.id = 'sh-sheet'; document.body.appendChild(s); st = document.createElement('style'); st.id = 'sh-page'; document.head.appendChild(st); }
    st.textContent = '@page{size:' + (a4 ? 'A4' : 'letter') + ' portrait;margin:0}'; s.style.cssText = 'width:' + w + 'in;height:' + (h - .02) + 'in';
    if (sign) t = '<img alt="" src="' + src + '" style="left:0;top:0;width:' + w + 'in;height:' + (h - .02) + 'in">';
    else {
    for (i = 0; i < 10; i++) t += '<img alt="" src="' + src + '" style="left:' + (x0 + (i % 2) * 3.5) + 'in;top:' + (y0 + Math.floor(i / 2) * 2) + 'in">';
    for (i = 0; i <= 5; i++) t += '<i style="left:' + (x0 - .3) + 'in;top:' + (y0 + i * 2) + 'in;width:.2in;height:.007in"></i><i style="left:' + (x0 + 7.1) + 'in;top:' + (y0 + i * 2) + 'in;width:.2in;height:.007in"></i>';
    for (i = 0; i <= 2; i++) t += '<i style="left:' + (x0 + i * 3.5) + 'in;top:' + (y0 - .3) + 'in;width:.007in;height:.2in"></i><i style="left:' + (x0 + i * 3.5) + 'in;top:' + (y0 + 10.1) + 'in;width:.007in;height:.2in"></i>';
    }
    s.innerHTML = t; var root = document.documentElement, imgs = [].slice.call(s.querySelectorAll('img'));
    Promise.all(imgs.map(function (m) { return m.decode ? m.decode().catch(function () {}) : 0; })).then(function () {
      root.classList.add('sh-printing'); var off = function () { root.classList.remove('sh-printing'); window.removeEventListener('afterprint', off); };
      window.addEventListener('afterprint', off); window.print();
    });
  }

  /* the meeting's own page says its name, times and place: read them into the card */
  var D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], FULL = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];
  function days(list) {
    var at = {}; list.forEach(function (s) { var m = /^(\w+days)\s+at\s+(\d{1,2}:\d\d\s*[AP]M)/i.exec(s.replace(/\u202f|\u00a0/g, ' ')), d = m && FULL.indexOf(m[1]); if (m && d >= 0) (at[m[2]] = at[m[2]] || []).push(d); });
    var one = function (ds) { ds = ds.filter(function (d, i) { return ds.indexOf(d) === i; }).sort(function (a, b) { return a - b; }); if (ds.length === 7) return 'Every day'; if (ds.length === 1) return FULL[ds[0]]; if (ds.length > 2 && ds[ds.length - 1] - ds[0] === ds.length - 1) return D[ds[0]] + ' to ' + D[ds[ds.length - 1]]; return ds.map(function (d) { return D[d]; }).join(', '); };
    return Object.keys(at).map(function (t) { return one(at[t]) + ', ' + t.replace(':00', ''); }).join(' · ');
  }
  var asked = '', say = $('sh-say');
  function tell(t, bad) { say.textContent = t; say.className = 'sh-say' + (bad ? ' bad' : ''); }
  function look() {
    var u = meetingUrl(), typed = val('sh-link'); if (!typed) { asked = ''; return tell(''); } if (!u) { asked = ''; return tell('That needs to be a meeting’s page on recoverystarts.com.', true); }
    if (u === asked) return; asked = u; tell('Reading the page…');
    fetch(u.replace('https://recoverystarts.com', '')).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
      if (u !== asked) return; var d = new DOMParser().parseFromString(h, 'text/html'), h1 = d.querySelector('h1'), row = {};
      d.querySelectorAll('.card > div').forEach(function (r) { if (r.children.length === 2) row[r.children[0].textContent.trim()] = r.children[1]; });
      if (!h1 || !(row.When || row.Where)) throw 0;
      var bd = d.querySelector('.sub .badge'); $('sh-kind').value = bd ? bd.textContent.trim().slice(0, 20) : '';
      $('sh-name').value = h1.textContent.trim().slice(0, 70);
      $('sh-when').value = row.When ? days(row.When.querySelector('div') ? [].map.call(row.When.children, function (x) { return x.textContent.trim(); }) : [row.When.textContent.trim()]).slice(0, 60) : '';
      $('sh-where').value = row.Where ? row.Where.innerHTML.replace(/<br\s*\/?>/gi, ', ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/, (Canada|USA|United States)$/, '').trim().slice(0, 120) : '';
      tell('Filled in from its page. Change anything you like.'); show();
    }).catch(function () { if (u === asked) { tell('We couldn’t read that page, so please type it in below. The code still opens it.', true); show(); } });
  }

  document.addEventListener('input', function (e) { if (!e.target.closest('.sh-form')) return; if (e.target.id === 'sh-link') look(); if (e.target.name === 'sh-make') { document.querySelector('input[name="sh-look"][value="' + (make() === 'sign' ? 'paper' : 'night') + '"]').checked = true; dress(); } if (e.target.name === 'sh-what') document.querySelectorAll('.sh-form [data-for]').forEach(function (x) { x.hidden = x.getAttribute('data-for') !== pick('sh-what'); }); show(); });
  $('sh-print').onclick = print;
  $('sh-save').onclick = function () { save(draw(true), fileName('-' + make())); };
  $('sh-shop').onclick = function () { save(card(2, 37.5), fileName('-print-shop')); };
  $('sh-code').onclick = function () { var cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = cv.height = 1200; c.fillStyle = '#fff'; c.fillRect(0, 0, 1200, 1200); drawCode(c, pick('sh-what') === 'one' ? meetingUrl() || 'https://recoverystarts.com/' : MAP, 110, 110, 980, '#000'); save(cv, fileName('-code')); };
  document.querySelectorAll('[data-copy]').forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText($(b.getAttribute('data-copy')).textContent).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1800); }); }; });
  dress();
  icon.onload = function () { ready = true; show(); }; icon.src = '/assets/app/icon-192.png';
  var q = new URLSearchParams(location.search).get('meeting'); if (q) { document.querySelector('input[name="sh-what"][value="one"]').checked = true; $('sh-link').value = q; document.querySelectorAll('.sh-form [data-for]').forEach(function (x) { x.hidden = x.getAttribute('data-for') !== 'one'; }); look(); }
  show(); if (document.fonts && document.fonts.load) Promise.all([400, 500, 600].map(function (w) { return document.fonts.load(w + ' 40px Outfit'); })).then(show, show);
})();
