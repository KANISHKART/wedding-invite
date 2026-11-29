/* SECTION 3 : DATE REVEAL + LIVE COUNTDOWN
   - gold scratch foil (canvas). When ~25% is scratched the card opens, the foil fades away and petals are thrown from both sides.
   - live countdown (days / hours / mins / secs).
   - the foil never reads pixels back (a tiny separate "mask" canvas tracks the coverage), so it also works when the
     site is opened straight from disk (file://), where browsers block reading a canvas that holds a local image. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  W.date = { init: function () {
    var sec = document.getElementById('date');
    if (!sec) return;
    var cfg = (W.config && W.config.date) || {};
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var open = false;

    /* ---------- 1) text from js/config.js ---------- */
    Array.prototype.forEach.call(sec.querySelectorAll('[data-bind]'), function (el) {
      var v = cfg[el.getAttribute('data-bind')];
      if (typeof v === 'string' && v) el.textContent = v;
    });

    /* squeeze/stretch the big date so it spans ~90% of the card, whatever font the device ends up using */
    var dateText = sec.querySelector('.date__dateText');
    function fitDate() {
      if (!dateText) return;
      var panel = dateText.closest('.date__panel');
      dateText.style.transform = 'none';
      var nat = dateText.getBoundingClientRect().width, pw = panel.getBoundingClientRect().width;
      if (!nat || !pw) return;
      var k = Math.max(0.7, Math.min(1.25, (pw * 0.9) / nat));
      dateText.style.transform = 'scaleX(' + k.toFixed(4) + ')';
    }
    fitDate();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitDate);
    window.addEventListener('resize', fitDate);

    /* ---------- 2) live countdown ---------- */
    var target = new Date(cfg.target || '2027-02-14T09:00:00+05:30').getTime();
    var cd = {};
    Array.prototype.forEach.call(sec.querySelectorAll('[data-cd]'), function (el) { cd[el.getAttribute('data-cd')] = el; });
    var shown = {};
    function pad(n, len) { n = String(n); while (n.length < len) n = '0' + n; return n; }
    function tick(first) {
      var s = isNaN(target) ? 0 : Math.max(0, Math.floor((target - Date.now()) / 1000));
      var v = { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), mins: Math.floor((s % 3600) / 60), secs: s % 60 };
      for (var k in v) {
        if (!cd[k]) continue;
        var txt = pad(v[k], k === 'days' ? 2 : 2);
        if (shown[k] === txt) continue;
        shown[k] = txt; cd[k].textContent = txt;
        if (!first && !reduce) { cd[k].classList.remove('tick'); void cd[k].offsetWidth; cd[k].classList.add('tick'); }
      }
    }
    function loop() { tick(false); setTimeout(loop, 1000 - (Date.now() % 1000) + 5); }
    tick(true); setTimeout(loop, 1000 - (Date.now() % 1000) + 5);

    /* ---------- 3) entrance + scroll-linked backdrop ---------- */
    if (!('IntersectionObserver' in window)) sec.classList.add('is-in');
    else {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { sec.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.15 });
      io.observe(sec);
    }
    var bg = sec.querySelector('.date__bg');
    if (bg && W.scroll && !reduce) {
      W.scroll.subscribe(function () {
        var r = sec.getBoundingClientRect(), vh = window.innerHeight || 800;
        if (r.bottom < -50 || r.top > vh + 50) return;
        var prog = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);        // -1 … 1
        bg.style.transform = 'translate3d(0,' + (prog * -r.height * 0.045).toFixed(1) + 'px,0)';
      });
    }

    /* ---------- 4) effects canvas: petals + gold dust ---------- */
    var fx = document.getElementById('dateFx'), fctx = fx && fx.getContext('2d');
    /* petals must paint over EVERY section (photos, frames, borders): a fixed canvas inside #date is trapped in its stacking context, so lift it to <body> */
    if (fx && fx.parentNode !== document.body) document.body.appendChild(fx);
    var FW = 0, FH = 0, parts = [], raf = 0, lastT = 0, petalImgs = [];
    function fxSize() {
      if (!fx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), r = fx.getBoundingClientRect();
      FW = r.width; FH = r.height;
      fx.width = Math.round(FW * dpr); fx.height = Math.round(FH * dpr);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function loadPetals() {
      for (var i = 1; i <= 12; i++) { var im = new Image(); im.decoding = 'async'; im.src = 'assets/date/petal-' + (i < 10 ? '0' : '') + i + '.webp'; petalImgs.push(im); }
    }
    if (fx) { fxSize(); window.addEventListener('resize', fxSize); loadPetals(); }

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function throwPetals(perSide) {
      if (!fx || reduce) return;
      fxSize();
      var sc = FW / 390;
      for (var side = -1; side <= 1; side += 2) {
        for (var i = 0; i < perSide; i++) {
          var up = rnd(22, 72) * Math.PI / 180, sp = rnd(750, 1500) * sc;
          parts.push({
            kind: 'petal', img: petalImgs[(Math.random() * petalImgs.length) | 0],
            delay: (i / perSide) * 1.7 + rnd(0, 0.25),
            x: side < 0 ? -30 : FW + 30, y: FH * rnd(0.42, 0.85),
            vx: -side * Math.cos(up) * sp, vy: -Math.sin(up) * sp,
            w: FW * rnd(0.032, 0.068), rot: rnd(0, 6.28), vr: rnd(-3.5, 3.5),
            flip: rnd(0, 6.28), vf: rnd(2.5, 6), sway: rnd(0, 6.28), swayF: rnd(1.5, 3.2), swayA: rnd(30, 90) * sc,
            age: 0, life: 14
          });
        }
      }
      startFx();
    }
    function dust(cx, cy) {
      if (!fx || reduce) return;
      var r = fx.getBoundingClientRect();
      for (var i = 0; i < 2; i++) {
        parts.push({ kind: 'dust', delay: 0, x: cx - r.left + rnd(-8, 8), y: cy - r.top + rnd(-8, 8),
          vx: rnd(-40, 40), vy: rnd(-90, -20), r: rnd(1.2, 3), c: Math.random() < .5 ? '#ffe39a' : '#f0b93c', age: 0, life: rnd(.5, .9) });
      }
      startFx();
    }
    function startFx() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(stepFx); } }
    function stepFx(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      fctx.clearRect(0, 0, FW, FH);
      var sc = FW / 390, alive = [];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.delay > 0) { p.delay -= dt; alive.push(p); continue; }
        p.age += dt;
        if (p.kind === 'petal') {
          var k = Math.exp(-2.1 * dt);                         // air drag
          p.vx *= k; p.vy = p.vy * k + 330 * sc * dt;           // gravity, so they settle into a slow fall
          p.x += (p.vx + Math.sin(p.age * p.swayF + p.sway) * p.swayA) * dt; p.y += p.vy * dt;
          p.rot += p.vr * dt; p.flip += p.vf * dt;
          if (p.y > FH + 80 || p.age > p.life) continue;
          if (!p.img || !p.img.complete || !p.img.naturalWidth) { alive.push(p); continue; }
          var h = p.w * p.img.naturalHeight / p.img.naturalWidth, f = 0.18 + 0.82 * Math.abs(Math.cos(p.flip));
          fctx.save(); fctx.globalAlpha = Math.min(1, p.age * 6) * (p.age > p.life - 1 ? p.life - p.age : 1);
          fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.scale(1, f);
          fctx.drawImage(p.img, -p.w / 2, -h / 2, p.w, h); fctx.restore();
        } else {
          p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.age > p.life) continue;
          fctx.globalAlpha = 1 - p.age / p.life; fctx.fillStyle = p.c;
          fctx.beginPath(); fctx.arc(p.x, p.y, p.r, 0, 6.283); fctx.fill(); fctx.globalAlpha = 1;
        }
        alive.push(p);
      }
      parts = alive;
      raf = parts.length ? requestAnimationFrame(stepFx) : 0;
      if (!parts.length) fctx.clearRect(0, 0, FW, FH);
    }

    /* ---------- 5) the scratch foil ---------- */
    var canvas = document.getElementById('dateScratch');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var MS = 80, mask = document.createElement('canvas'); mask.width = mask.height = MS;
    var mctx = mask.getContext('2d', { willReadFrequently: true });
    mctx.strokeStyle = '#fff'; mctx.fillStyle = '#fff'; mctx.lineCap = mctx.lineJoin = 'round';
    var foil = new Image(), painted = false, drawing = false, last = null, lastCheck = 0, started = false;
    var thr = Math.min(0.6, Math.max(0.1, cfg.threshold || 0.25));
    var CORNER_LOSS = 0.985;                                    // rounded corners of the foil are not scratchable

    function paint() {
      var r = canvas.getBoundingClientRect(); if (!r.width) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (painted && canvas.width === w && canvas.height === h) return;
      var old = null;
      if (painted && canvas.width) { old = document.createElement('canvas'); old.width = canvas.width; old.height = canvas.height; old.getContext('2d').drawImage(canvas, 0, 0); }
      canvas.width = w; canvas.height = h;
      ctx.globalCompositeOperation = 'source-over';
      if (old) ctx.drawImage(old, 0, 0, w, h);
      else if (foil.complete && foil.naturalWidth) ctx.drawImage(foil, 0, 0, w, h);
      else { var g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f6d56a'); g.addColorStop(.5, '#d9a02a'); g.addColorStop(1, '#f0c24f'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
      painted = true;
    }
    foil.onload = function () { painted = false; paint(); };
    foil.onerror = function () { painted = false; paint(); };
    foil.src = 'assets/date/scratch-card.webp';
    paint(); window.addEventListener('resize', paint);

    function pt(e) { var r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, cx: e.clientX, cy: e.clientY }; }
    function stroke(a, b) {
      var w = canvas.width, h = canvas.height, bw = w * 0.115;
      ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.fillStyle = '#000';
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = bw;
      ctx.beginPath(); ctx.moveTo(a.x * w, a.y * h); ctx.lineTo(b.x * w + 0.01, b.y * h); ctx.stroke();
      mctx.lineWidth = bw / w * MS;
      mctx.beginPath(); mctx.moveTo(a.x * MS, a.y * MS); mctx.lineTo(b.x * MS + 0.01, b.y * MS); mctx.stroke();
    }
    function coverage() {
      var d = mctx.getImageData(0, 0, MS, MS).data, n = 0;
      for (var i = 3; i < d.length; i += 4) if (d[i] > 127) n++;
      return Math.min(1, n / (MS * MS * CORNER_LOSS));
    }
    /* the "Scratch to reveal" label is engraved in the foil: it stays visible until scratched away (mask = inverse of the scratch mask) */
    var rib = sec.querySelector('.date__ribbon'), inv = document.createElement('canvas'); inv.width = inv.height = MS;
    var ictx = inv.getContext('2d');
    function ribbonMask() {
      if (!rib || !canvas.offsetWidth) return;
      ictx.globalCompositeOperation = 'source-over'; ictx.clearRect(0, 0, MS, MS);
      ictx.fillStyle = '#fff'; ictx.fillRect(0, 0, MS, MS);
      ictx.globalCompositeOperation = 'destination-out'; ictx.drawImage(mask, 0, 0);
      var url = 'url(' + inv.toDataURL() + ')', sz = canvas.offsetWidth + 'px ' + canvas.offsetHeight + 'px',
          pos = (canvas.offsetLeft - rib.offsetLeft) + 'px ' + (canvas.offsetTop - rib.offsetTop) + 'px';
      rib.style.webkitMaskImage = rib.style.maskImage = url;
      rib.style.webkitMaskSize = rib.style.maskSize = sz;
      rib.style.webkitMaskPosition = rib.style.maskPosition = pos;
    }
    function check(force) {
      var now = performance.now();
      if (!force && now - lastCheck < 110) return;
      lastCheck = now;
      ribbonMask();
      var p = coverage();
      sec.style.setProperty('--p', Math.min(1, p / thr).toFixed(3));
      if (p >= thr) reveal();
    }

    function reveal() {
      if (open) return;
      open = true; drawing = false;
      sec.classList.add('is-scratching', 'is-open');
      if (navigator.vibrate) try { navigator.vibrate([14, 50, 14]); } catch (e) {}
      throwPetals(cfg.petals || 24);
      try { sec.dispatchEvent(new CustomEvent('wedding:date-revealed', { bubbles: true })); } catch (e) {}
      setTimeout(function () { canvas.style.display = 'none'; }, 1400);
    }
    W.date.reveal = reveal;

    canvas.addEventListener('pointerdown', function (e) {
      if (open) return;
      drawing = true; try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
      last = pt(e); stroke(last, last); dust(last.cx, last.cy);
      if (!started) { started = true; sec.classList.add('is-scratching'); }
      sec.classList.add('is-touched'); clearTimeout(idleT);      // demo hand hides while the guest is scratching
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing || open) return;
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!evs || !evs.length) evs = [e];
      for (var i = 0; i < evs.length; i++) { var p = pt(evs[i]); stroke(last, p); last = p; }
      dust(last.cx, last.cy); check(false);
    });
    var idleT = 0;
    function end() {
      if (!drawing) return; drawing = false; check(true);
      clearTimeout(idleT);                                           // guest stopped: show the demo hand again after a few idle seconds
      idleT = setTimeout(function () { if (!open) sec.classList.remove('is-touched'); }, 4500);
    }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('lostpointercapture', end);
    ['touchstart', 'touchmove'].forEach(function (t) { canvas.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
    canvas.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });

    /* after the reveal, tapping the card throws another handful of petals */
    var panel = sec.querySelector('.date__panel');
    if (panel) panel.addEventListener('click', function () { if (open) throwPetals(Math.round((cfg.petals || 24) * 0.5)); });

    /* debug helper: add ?reveal to the URL (or run Wedding.date.reveal()) to skip scratching */
    if (/[?&]reveal\b/.test(location.search)) setTimeout(reveal, 400);
  } };
})();
