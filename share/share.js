/* The card maker on /share/ (2026-12-24): draws one 3.5 x 2 inch card on a canvas, and everything else (the 10-up sheet, the print
   shop file, the pictures) comes from that one drawing. The QR code is made here too (qrcode.js, MIT), so nothing typed on the page
   leaves the device. The whole-map code opens /card, which can be pointed somewhere else later without printing new cards. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, W = 1050, H = 600, MAP = 'https://recoverystarts.com/card';
  var canvas = $('sh-card'), icon = new Image(), ready = false;
  if (!canvas || !window.qrcode) return;
  var pick = function (n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; };
  var val = function (id) { return $(id).value.trim(); };

  function code(text) { var q = qrcode(0, 'M'); q.addData(text); q.make(); return q; }
  function drawCode(c, text, x, y, size, ink) {
    var q = code(text), n = q.getModuleCount(), m = size / n; c.fillStyle = ink || '#12081F';
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(x + k * m, y + r * m, m + .35, m + .35);
  }
  function box(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  var font = function (weight, px) { return weight + ' ' + px + 'px Outfit, system-ui, sans-serif'; };
  function lines(c, text, width) {
    var out = [], line = '';
    text.split(/\s+/).forEach(function (w) { var t = line ? line + ' ' + w : w; if (c.measureText(t).width <= width || !line) line = t; else { out.push(line); line = w; } });
    if (line) out.push(line); return out;
  }
  /* the biggest size that fits: writes it, returns where the next line can go */
  function put(c, text, x, y, width, weight, big, small, most, lead) {
    var px = big, l; for (; px >= small; px -= 2) { c.font = font(weight, px); l = lines(c, text, width); if (l.length <= most && l.every(function (s) { return c.measureText(s).width <= width; })) break; }
    if (px < small) { px = small; c.font = font(weight, px); l = lines(c, text, width).slice(0, most); }
    l.forEach(function (s, i) { while (c.measureText(s).width > width && s.length > 4) s = s.slice(0, -2) + '…'; c.fillText(s, x, y + px * .8 + i * px * (lead || 1.16)); });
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
  function show() { var c = canvas.getContext('2d'); c.clearRect(0, 0, 2100, 1200); c.drawImage(card(2), 0, 0); }

  function save(cv, name) { cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, 'image/png'); }
  function fileName(end) { var n = pick('sh-what') === 'one' ? val('sh-name') : ''; return ((n || 'recovery-starts').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'meeting') + end + '.png'; }

  /* ten on a page: 2 across, 5 down, with small cut marks in the margins */
  function print() {
    var a4 = pick('sh-paper') === 'a4', w = a4 ? 8.268 : 8.5, h = a4 ? 11.693 : 11, x0 = (w - 7) / 2, y0 = (h - 10) / 2, s = $('sh-sheet'), st = $('sh-page'), src = card(2).toDataURL('image/png'), t = '', i;
    if (!s) { s = document.createElement('div'); s.id = 'sh-sheet'; document.body.appendChild(s); st = document.createElement('style'); st.id = 'sh-page'; document.head.appendChild(st); }
    st.textContent = '@page{size:' + (a4 ? 'A4' : 'letter') + ' portrait;margin:0}'; s.style.cssText = 'width:' + w + 'in;height:' + (h - .02) + 'in';
    for (i = 0; i < 10; i++) t += '<img alt="" src="' + src + '" style="left:' + (x0 + (i % 2) * 3.5) + 'in;top:' + (y0 + Math.floor(i / 2) * 2) + 'in">';
    for (i = 0; i <= 5; i++) t += '<i style="left:' + (x0 - .3) + 'in;top:' + (y0 + i * 2) + 'in;width:.2in;height:.007in"></i><i style="left:' + (x0 + 7.1) + 'in;top:' + (y0 + i * 2) + 'in;width:.2in;height:.007in"></i>';
    for (i = 0; i <= 2; i++) t += '<i style="left:' + (x0 + i * 3.5) + 'in;top:' + (y0 - .3) + 'in;width:.007in;height:.2in"></i><i style="left:' + (x0 + i * 3.5) + 'in;top:' + (y0 + 10.1) + 'in;width:.007in;height:.2in"></i>';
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

  document.addEventListener('input', function (e) { if (!e.target.closest('.sh-form')) return; if (e.target.id === 'sh-link') look(); if (e.target.name === 'sh-what') document.querySelectorAll('.sh-form [data-for]').forEach(function (x) { x.hidden = x.getAttribute('data-for') !== pick('sh-what'); }); show(); });
  $('sh-print').onclick = print;
  $('sh-save').onclick = function () { save(card(2), fileName('-card')); };
  $('sh-shop').onclick = function () { save(card(2, 37.5), fileName('-print-shop')); };
  $('sh-code').onclick = function () { var cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = cv.height = 1200; c.fillStyle = '#fff'; c.fillRect(0, 0, 1200, 1200); drawCode(c, pick('sh-what') === 'one' ? meetingUrl() || 'https://recoverystarts.com/' : MAP, 110, 110, 980, '#000'); save(cv, fileName('-code')); };
  document.querySelectorAll('[data-copy]').forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText($(b.getAttribute('data-copy')).textContent).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1800); }); }; });
  icon.onload = function () { ready = true; show(); }; icon.src = '/assets/app/icon-192.png';
  var q = new URLSearchParams(location.search).get('meeting'); if (q) { document.querySelector('input[name="sh-what"][value="one"]').checked = true; $('sh-link').value = q; document.querySelectorAll('.sh-form [data-for]').forEach(function (x) { x.hidden = x.getAttribute('data-for') !== 'one'; }); look(); }
  show(); if (document.fonts && document.fonts.load) Promise.all([400, 500, 600].map(function (w) { return document.fonts.load(w + ' 40px Outfit'); })).then(show, show);
})();
