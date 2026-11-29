/* SECTION 1 : HERO — parallax + intro.
   Each layer has data-rate = apparent scroll speed (1 = same as page).
   Layer is nudged by (1 - rate) * scrollY, so rate<1 lags (looks like it sinks), rate~0 stays almost pinned.
   Rates measured from the reference recording:
     sky .70 | names .06 (hidden behind temple) | temple scene .60 (Dagdusheth theme: no separate trees layer) */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  W.hero = { init: function () {
    var hero = document.getElementById('hero');
    if (!hero) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var layers = Array.prototype.map.call(hero.querySelectorAll('[data-rate]'), function (el) {
      return { el: el, rate: parseFloat(el.getAttribute('data-rate')) };
    }).filter(function (l) { return l.rate !== 1; });
    var H = hero.offsetHeight, last = -1;

    function fitHeroNames() {
      var hw = hero.getBoundingClientRect().width;
      if (!hw) return;
      var spans = hero.querySelectorAll('.names__first, .names__second');
      for (var i = 0; i < spans.length; i++) {
        spans[i].style.fontSize = '';
        var sw = spans[i].getBoundingClientRect().width;
        var maxW = hw * 0.88;
        if (sw > maxW && sw > 0) {
          var fs = parseFloat(getComputedStyle(spans[i]).fontSize) || 28;
          spans[i].style.fontSize = (fs * (maxW / sw)).toFixed(2) + 'px';
        }
      }
    }
    fitHeroNames();
    window.addEventListener('resize', fitHeroNames);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeroNames);

    // ---- scroll cue: show after the entrance, hide while scrolled, tap = glide to the invitation
    var cfg = (W.config && W.config.heroCue) || {};
    var cue = document.getElementById('heroCue'), cueArmed = false, cueTimer = 0, nudgeTimer = 0;
    if (cue && cfg.enabled === false) { cue.parentNode.removeChild(cue); var sc = hero.querySelector('.hero__scrim'); if (sc) sc.parentNode.removeChild(sc); cue = null; }
    if (cue && cfg.label) { var lb = cue.querySelector('.cue__label'); if (lb) lb.textContent = cfg.label; }
    var cueDelay = typeof cfg.delay === 'number' ? cfg.delay : 2700, nudgeAfter = typeof cfg.nudgeAfter === 'number' ? cfg.nudgeAfter : 5000, hideAfter = typeof cfg.hideAfter === 'number' ? cfg.hideAfter : 30;
    function cueSync(y) {
      if (!cue || !cueArmed) return;
      var on = y < hideAfter;
      cue.classList.toggle('is-on', on);
      if (!on) { cue.classList.remove('is-nudge'); clearTimeout(nudgeTimer); }
    }
    function armCue(delay) {            // called once the hero entrance starts; cue appears when it has finished
      if (!cue) return;
      cueTimer = setTimeout(function () {
        cueArmed = true; cueSync(window.pageYOffset || 0);
        clearTimeout(nudgeTimer);       // still not scrolling after a few seconds -> arrows speed up a little
        nudgeTimer = setTimeout(function () { cue.classList.add('is-nudge'); }, nudgeAfter);
      }, delay);
    }
    if (cue) cue.addEventListener('click', function () {
      var next = document.getElementById('invite');
      var top = next ? next.getBoundingClientRect().top + (window.pageYOffset || 0) : hero.offsetHeight;
      try { window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, top); }
    });

    function apply(y) {
      cueSync(y);
      if (reduce) return;
      var s = Math.max(0, Math.min(y, H * 1.15));
      if (s === last) return; last = s;
      for (var i = 0; i < layers.length; i++) {
        layers[i].el.style.transform = 'translate3d(0,' + ((1 - layers[i].rate) * s).toFixed(2) + 'px,0)';
      }
    }
    W.scroll.subscribe(apply);
    window.addEventListener('resize', function () { H = hero.offsetHeight; last = -1; W.scroll.refresh(); });

    var gated = !!(W.gate && !W.gate.opened);          // gate on screen: show the hero STILL behind the doors, animate only after the gate is gone
    if (gated) hero.classList.add('hold');
    else if (W.config && W.config.intro !== false) hero.classList.add('intro');
    var imgs = Array.prototype.slice.call(hero.querySelectorAll('img')), done = false;
    function ready() { if (done) return; done = true; hero.classList.add('is-ready'); }
    // with the gate: hero appears (static) once the door art is ready; everything starts moving when the gate has vanished
    var started = false;
    function go() {
      if (started) return; started = true;
      if (!gated) { ready(); armCue(cueDelay); return; }
      var show = function () { ready(); };
      if (W.gate.ready) show(); else document.addEventListener('gate:ready', show, { once: true });
      document.addEventListener('gate:opened', function () {
        hero.classList.remove('hold');
        if (W.config && W.config.intro !== false) hero.classList.add('intro', 'intro-g');   // entrance plays now, from the held pose
        armCue(cueDelay);                                  // entrance is ~2.3s long; cue arrives just after it
        W.scroll.refresh();
      }, { once: true });
    }
    Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); })).then(go);
    setTimeout(go, 3000);
  } };
})();
