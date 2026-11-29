/* =========================================================
   SECTION 5 : COUPLE HIGHLIGHTS  (client-built polaroid slider, wrapped as Wedding.couple.init)
   - Edit PHOTOS below: one line per photo (file in assets/couple/ + caption). Add / remove lines freely.
   - Swipe on phones, arrow buttons / ← → keys on desktop.
   ========================================================= */
(function () {
  'use strict';
  var Wd = (window.Wedding = window.Wedding || {});
  Wd.couple = { init: init };

  /* ============ SETTINGS (edit here) ============ */
  var PHOTOS = [
    { src: 'assets/couple/moment-1.jpeg', title: 'Together Forever', pos: '50% 18%' },
    { src: 'assets/couple/moment-2.jpeg', title: 'The Promise', pos: '50% 50%' },
    { src: 'assets/couple/moment-4.jpeg', title: 'Side by Side', pos: '50% 18%' },
    { src: 'assets/couple/moment-3.jpeg', title: 'With Our Families', fit: 'contain' }
  ];
  /* ============================================== */

  function init() {
    var section = document.getElementById('coupleHighlights');
    if (!section || section.__chInit) return;
    section.__chInit = true;
    var track = section.querySelector('.ch__track');
    if (!track) return;

    if (!PHOTOS.length) { track.innerHTML = '<li class="ch__empty">Add photos in js/sections/couple.js (PHOTOS)</li>'; return; }
    PHOTOS.forEach(function (p, i) {
      var li = document.createElement('li');
      li.className = 'ch__slide';
      var imgCls = p.fit === 'contain' ? ' class="is-contain"' : '';
      var imgStyle = p.pos ? ' style="object-position:' + p.pos + '"' : '';
      li.innerHTML = '<figure class="ch__polaroid"><img' + imgCls + imgStyle + ' src="' + p.src + '" alt="' + p.title + '" decoding="async" draggable="false">' +
        '<figcaption><span class="ch__num">' + (i < 9 ? '0' : '') + (i + 1) + '</span><span class="ch__title">' + p.title + '</span></figcaption></figure>';
      track.appendChild(li);
    });

    var slides = Array.prototype.slice.call(track.children), ticking = false;
    function markActive() {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bestDist = Infinity;
      slides.forEach(function (s, i) {
        var d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      slides.forEach(function (s, i) { s.classList.toggle('active', i === best); });
      return best;
    }
    function go(dir) {
      var next = Math.min(slides.length - 1, Math.max(0, markActive() + dir));
      var s = slides[next];
      track.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - track.clientWidth / 2, behavior: 'smooth' });
    }
    track.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { markActive(); ticking = false; });
    }, { passive: true });
    var prev = section.querySelector('.ch__nav--prev'), nxt = section.querySelector('.ch__nav--next');
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (nxt) nxt.addEventListener('click', function () { go(1); });
    track.tabIndex = 0;
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    window.addEventListener('resize', markActive);
    markActive();
  }
})();
