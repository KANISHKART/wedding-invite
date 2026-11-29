/* Background music for the whole site:
   - Plays intro song (assets/audio/lord-perumal-intro.mp3) immediately on gate tap ("gate:open").
   - When the intro song ends, smoothly fades into the looping wedding instrumental (assets/audio/music.mp3).
   - Floating round on/off button (♫) appears once the invitation opens and controls whichever track is active. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  W.music = { init: function () {
    var c = W.config && W.config.music;
    if (!c || (!c.src && !c.introSrc)) return;
    var target = c.volume == null ? 0.72 : c.volume;

    var introAudio = c.introSrc ? new Audio(c.introSrc) : null;
    if (introAudio) {
      introAudio.loop = false;
      introAudio.preload = 'auto';
      introAudio.volume = 0;
    }

    var mainAudio = c.src ? new Audio(c.src) : null;
    if (mainAudio) {
      mainAudio.loop = c.loop !== false;
      mainAudio.preload = 'auto';
      mainAudio.volume = 0;
    }

    var active = introAudio || mainAudio;
    var on = false, wanted = false, fadeT = null, hasGate = !!W.gate;

    var btn = document.createElement('button');
    btn.className = 'music-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Toggle music');
    btn.style.cssText = 'position:fixed;top:12px;right:calc((100vw - var(--W)) / 2 + 12px);z-index:50;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(10,30,60,.45);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;font-size:18px;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent';
    if (hasGate && !W.gate.opened) btn.style.display = 'none';
    document.addEventListener('gate:opened', function () { btn.style.display = ''; });

    function paint() {
      btn.textContent = on ? '\u266B' : '\u00D7';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    function fadeTo(audioEl, v, ms, done) {
      clearInterval(fadeT);
      if (!audioEl) { if (done) done(); return; }
      var from = audioEl.volume, t0 = Date.now();
      fadeT = setInterval(function () {
        var k = Math.min(1, (Date.now() - t0) / ms);
        audioEl.volume = Math.max(0, Math.min(1, from + (v - from) * k));
        if (k >= 1) { clearInterval(fadeT); if (done) done(); }
      }, 45);
    }

    function play() {
      wanted = true;
      if (!active) return;
      var p = active.play();
      if (p && p.then) {
        p.then(function () { on = true; paint(); fadeTo(active, target, 1200); })
         .catch(function () { on = false; paint(); });
      } else {
        on = true; paint(); fadeTo(active, target, 1200);
      }
    }

    function pause() {
      wanted = false; on = false; paint();
      fadeTo(active, 0, 300, function () { if (active) active.pause(); });
    }

    if (introAudio && mainAudio) {
      introAudio.addEventListener('ended', function () {
        active = mainAudio;
        if (wanted) {
          mainAudio.volume = 0;
          mainAudio.play().then(function () {
            on = true; paint(); fadeTo(mainAudio, target, 1800);
          }).catch(function () {});
        }
      });
    }

    btn.addEventListener('click', function (e) { e.stopPropagation(); if (on) pause(); else play(); });
    document.addEventListener('gate:open', play);

    if (!hasGate) {
      var first = function () {
        ['pointerup', 'keydown', 'touchend'].forEach(function (t) { window.removeEventListener(t, first); });
        if (!on) play();
      };
      ['pointerup', 'keydown', 'touchend'].forEach(function (t) { window.addEventListener(t, first, { passive: true }); });
    }

    document.addEventListener('visibilitychange', function () {
      if (!active) return;
      if (document.hidden) { if (on) active.pause(); }
      else if (on && wanted) { active.play().catch(function () {}); }
    });

    paint();
    document.body.appendChild(btn);
  } };
})();
