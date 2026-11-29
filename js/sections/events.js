/* ===== SECTION 4 : EVENTS / FUNCTIONS =====
   Builds the schedule from Wedding.config.events, then drives the scroll-synced lotus.
   Lotus path = waypoints: line start -> ring 1 -> ring 2 ... -> end of day's line -> (next day) ring ... -> closing divider.
   The lotus DWELLS on each ring while the ring crosses the reading line, then glides to the next one.
   Only transform / opacity / the lit-line height are changed per frame. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  var E = (W.events = {});
  var HOLD_U = 62;       // lotus dwell half-range around a ring, in u (reference px)
  var GLOW_U = 150;      // distance over which a ring's glow fades in/out, in u
  var READ_AT = 0.56;    // reading line, as a share of the viewport height

  var body, lotus, rows = [], tracks = [], way = [], rvs = [], closeDiv = null, u = 1, lastLotusY = -1;

  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function px(n) { return 'calc(var(--u)*' + n + ')'; }

  var LOTUS_OUTLINE = '<svg viewBox="-20 -16 40 32" aria-hidden="true"><g fill="none" stroke="#b98a2c" stroke-width="1.5" stroke-linejoin="round">' +
    '<path d="M-4,10 C-13,8 -18,0 -17,-7 C-10,-5 -5,0 -4,10Z"/><path d="M4,10 C13,8 18,0 17,-7 C10,-5 5,0 4,10Z"/>' +
    '<path d="M-3,11 C-11,6 -12,-4 -8,-11 C-3,-6 -1,0 -3,11Z"/><path d="M3,11 C11,6 12,-4 8,-11 C3,-6 1,0 3,11Z"/>' +
    '<path d="M0,12 C-6,5 -6,-6 0,-15 C6,-6 6,5 0,12Z"/></g></svg>';
  var PIN = '<svg viewBox="0 0 15 19" aria-hidden="true"><path d="M7.5 0C3.4 0 0 3.2 0 7.3 0 12.6 7.5 19 7.5 19S15 12.6 15 7.3C15 3.2 11.6 0 7.5 0Zm0 10.2a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8Z" fill="#a97a1c"/></svg>';
  var SPRIG = '<svg viewBox="0 0 30 32" aria-hidden="true"><g fill="none" stroke="#b98a2c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M2 17 C8 17 14 16 28 15"/><path d="M8 17 C5 11 7 6 13 3 C16 8 14 14 8 17Z"/><path d="M14 16 C13 22 17 27 24 28 C25 22 21 17 14 16Z"/><path d="M19 15.6 C20 11 23 8 27 8 C27 12 24 15 19 15.6Z"/></g></svg>';

  function divider(cls, lotusPx, rv) {
    return '<div class="ev-div ' + cls + '"' + (rv ? ' data-rv' : '') + '><b></b><i></i><img src="assets/events/lotus.webp" alt="" decoding="async"><i></i><b></b></div>';
  }
  function scriptImg(src, cls, topU, text, rv) {
    if (src) return '<img class="ev-script ' + cls + '" ' + (rv ? 'data-rv ' : '') + 'style="top:' + px(topU) + '" src="' + esc(src) + '" alt="' + esc(text) + '" decoding="async">';
    return '<h2 class="ev-script ev-scripttext" ' + (rv ? 'data-rv ' : '') + 'style="top:' + px(topU) + ';transform:none">' + esc(text) + '</h2>';
  }
  function dateLine(text, topU) {
    return '<div class="ev-date" data-rv style="top:' + px(topU) + '">' + LOTUS_OUTLINE + '<span class="fit" data-max="450">' + esc(text) + '</span>' + LOTUS_OUTLINE + '</div>';
  }

  function eventRow(ev, cy) {
    var icon = 'assets/events/icon-' + esc(ev.icon || 'haldi') + '.webp';
    var map = ev.map || '#';
    return '<article class="ev" style="--cy:' + cy + '">' +
      '<i class="ev__halo" aria-hidden="true"></i>' +
      '<img class="ev__icon" src="' + icon + '" alt="" decoding="async">' +
      '<img class="ev__ring" src="assets/events/ring.webp" alt="" decoding="async">' +
      '<img class="ev__ring ev__ring--glow" src="assets/events/ring-glow.webp" alt="" decoding="async" aria-hidden="true">' +
      '<div class="ev__time"><span class="fit" data-max="224">' + esc(ev.time) + '<span class="ap">' + esc(ev.ampm || '') + '</span></span></div>' +
      '<i class="ev__rule" aria-hidden="true"></i>' +
      '<div class="ev__label"><span class="fit" data-max="224">' + esc(ev.label || ev.name) + '</span></div>' +
      '<h3 class="ev__name fit" data-max="246">' + esc(ev.name) + '</h3>' +
      '<p class="ev__tag fit" data-max="248">' + esc(ev.tagline || '') + '</p>' +
      '<p class="ev__venue fit" data-max="246">' + esc(ev.venue || '') + '</p>' +
      '<span class="ev__sprig ev__sprig--l" aria-hidden="true">' + SPRIG + '</span>' +
      '<a class="ev__map" href="' + esc(map) + '" target="_blank" rel="noopener" aria-label="Open map for ' + esc(ev.name) + '">' + PIN + '<span>MAP</span></a>' +
      '<span class="ev__sprig ev__sprig--r" aria-hidden="true">' + SPRIG + '</span>' +
      '</article>';
  }

  function build(cfg) {
    var h = '', days = cfg.days || [];
    for (var d = 0; d < days.length; d++) {
      var day = days[d], n = (day.events || []).length, last = d === days.length - 1;
      if (d === 0) {
        h += '<div class="ev-head">' +
          '<img class="ev-script ev-script--title" data-rv src="' + esc(cfg.titleImage || 'assets/events/script-schedule.png') + '" alt="' + esc(cfg.title || 'Schedule of Events') + '" decoding="async">' +
          divider('ev-div--title', 95, true) +
          scriptImg(day.labelImage, 'ev-script--day1', 397, day.label, true) +
          dateLine(day.date, 483) + '</div>';
      } else {
        h += '<div class="ev-gap">' + divider('ev-div--mid', 66, true) +
          scriptImg(day.labelImage, 'ev-script--day2', 133, day.label, true) +
          dateLine(day.date, 213) + '</div>';
      }
      var th = 163 + (n - 1) * 340 + (last ? 183 : 205);
      h += '<div class="ev-track ' + (d === 0 ? 'ev-track--start' : '') + (last ? '' : ' ev-track--mid') + (d > 0 ? ' ev-track--day2' : '') + '" style="--th:' + th + '"><i class="ev-line"></i><i class="ev-line__lit"></i>';
      for (var i = 0; i < n; i++) h += eventRow(day.events[i], 163 + i * 340);
      if (last) h += '<div class="ev-close">' + divider('ev-div--close', 66, false) + '</div>';
      h += '</div>';
    }
    h += '<div class="ev-tail"></div>';
    h += '<div class="events__lotus" aria-hidden="true"><i class="events__aura"></i><img src="assets/events/lotus.webp" alt="" decoding="async"></div>';
    body.innerHTML = h;
    lotus = body.querySelector('.events__lotus');
    closeDiv = body.querySelector('.ev-close .ev-div');
  }

  function fit() {
    var els = body.querySelectorAll('.fit'), i, e, k;
    for (i = 0; i < els.length; i++) { e = els[i]; e.style.transform = ''; }
    for (i = 0; i < els.length; i++) {
      e = els[i]; var max = parseFloat(e.getAttribute('data-max')) * u, w = e.offsetWidth;
      if (w > max && w > 0) { k = max / w; e.style.transform = 'scale(' + k.toFixed(4) + ')'; }
    }
  }

  function measure() {
    var br = body.getBoundingClientRect();
    u = body.clientWidth / 941;
    var tr = body.querySelectorAll('.ev-track'), i, j;
    tracks = []; rows = []; way = [];
    for (i = 0; i < tr.length; i++) {
      var r = tr[i].getBoundingClientRect();
      var t = { el: tr[i], lit: tr[i].querySelector('.ev-line__lit'), top: r.top - br.top, h: r.height, shown: -1 };
      tracks.push(t);
      if (i === 0) way.push({ y: t.top + 62 * u, hold: 0 });   // starts just under the date line, so it never covers the heading
      var rs = tr[i].querySelectorAll('.ev');
      for (j = 0; j < rs.length; j++) {
        var rr = rs[j].querySelector('.ev__ring').getBoundingClientRect();
        var cy = rr.top - br.top + rr.height / 2;
        var row = { el: rs[j], y: cy, g: -1, done: false, shown: false };
        rows.push(row);
        way.push({ y: cy, hold: HOLD_U * u, gap: j === 0 && i > 0 });
      }
      if (i < tr.length - 1) way.push({ y: t.top + t.h, hold: HOLD_U * u });   // end of this day's line (lotus rests here, like the reference)
      else way.push({ y: t.top + t.h, hold: 0 });                              // closing divider
    }
    rvs = [];
    var rv = body.querySelectorAll('[data-rv]');
    for (i = 0; i < rv.length; i++) rvs.push({ el: rv[i], y: rv[i].getBoundingClientRect().top - br.top, on: rv[i].classList.contains('is-in') });
    lastLotusY = -1;
  }

  function lotusAt(s) {
    var n = way.length, i, a, b, st, en, t;
    if (s <= way[0].y + way[0].hold) return { y: way[0].y, o: 1 };
    for (i = 0; i < n - 1; i++) {
      a = way[i]; b = way[i + 1];
      st = a.y + a.hold; en = b.y - b.hold; if (en < st + 1) en = st + 1;
      if (s < st) return { y: a.y, o: 1 };
      if (s < en) {
        t = (s - st) / (en - st);
        var o = 1;
        if (b.gap) o = sm((Math.abs(2 * t - 1) - 0.12) / 0.38);   // fades out while crossing the Day 2 heading, fades back in on its line
        return { y: a.y + (b.y - a.y) * sm(t), o: o };
      }
    }
    return { y: way[n - 1].y, o: 1 };
  }

  function onScroll() {
    if (!lotus) return;
    var vh = window.innerHeight || 700, br = body.getBoundingClientRect();
    if (br.bottom < -300 || br.top > vh + 300) return;
    var rem = br.bottom - vh;                                   // page still below the viewport
    var f = READ_AT + 0.24 * (1 - sm(rem / (vh * 0.5)));        // reading line drifts down near the end so the last stops can be reached
    var s = vh * f - br.top, i, L = lotusAt(s), ly = L.y, o = L.o;

    // end of the whole path: the big lotus melts into the closing divider lotus, which glows
    var endY = way[way.length - 1].y, endU = 96 * u, cg = sm((ly - (endY - endU)) / (endU * 0.8));
    o *= 1 - cg;
    if (closeDiv) closeDiv.style.setProperty('--cg', cg.toFixed(3));

    lotus.style.transform = 'translate3d(0,' + ly.toFixed(1) + 'px,0)';
    lotus.style.opacity = o.toFixed(3);
    // lit line = from the top of each day's line down to the lotus
    for (i = 0; i < tracks.length; i++) {
      var t = tracks[i], lit = Math.max(0, Math.min(t.h, ly - t.top));
      if (Math.abs(lit - t.shown) > 0.4) { t.lit.style.height = lit.toFixed(1) + 'px'; t.shown = lit; }
    }
    // ring glow follows lotus distance; rows reveal as they enter
    var range = GLOW_U * u;
    for (i = 0; i < rows.length; i++) {
      var r = rows[i], g = 1 - sm(Math.abs(ly - r.y) / range);
      if (ly > r.y + HOLD_U * u * 0.5) r.done = true; else if (ly < r.y - range) r.done = false;
      if (r.done && g < 0.22) g = 0.22;
      if (Math.abs(g - r.g) > 0.01) { r.el.style.setProperty('--g', g.toFixed(3)); r.g = g; }
      if (!r.shown && br.top + r.y < vh * 0.9) { r.shown = true; r.el.classList.add('is-in'); }
    }
    for (i = 0; i < rvs.length; i++) {
      var v = rvs[i];
      if (!v.on && br.top + v.y < vh * 0.93) { v.on = true; v.el.classList.add('is-in'); }
    }
  }

  E.init = function () {
    var root = document.getElementById('events');
    var cfg = W.config && W.config.events;
    if (!root || !cfg) return;
    body = root.querySelector('.events__body');
    build(cfg);
    measure(); fit();
    W.scroll.subscribe(onScroll);
    window.addEventListener('resize', function () { measure(); fit(); W.scroll.refresh(); });
    window.addEventListener('load', function () { measure(); fit(); W.scroll.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); W.scroll.refresh(); });
  };
})();
