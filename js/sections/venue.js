/* SECTION 6 : VENUE - text from config.venue, fit text to the reference, reveal on view, light scroll-synced drift of the temple watermark. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  W.venue = { init: function () {
    var sec = document.getElementById('venue');
    if (!sec) return;
    var cfg = (W.config && W.config.venue) || {};
    W.fit.bind(sec, cfg);

    var btn = document.getElementById('venueBtn');
    if (btn) {
      var href = cfg.directions;
      if (href && href !== '#') btn.setAttribute('href', href);
      else btn.addEventListener('click', function (e) { e.preventDefault(); });   // no map link yet
    }

    function fit() { W.fit.all(sec); }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener('resize', fit);

    W.fit.reveal(sec);

    // scroll-synced: the faint temple behind the title drifts slower than the page
    var mark = sec.querySelector('.venue__mark');
    if (mark && W.scroll) {
      W.scroll.subscribe(function () {
        var r = sec.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < 0 || r.top > vh) return;
        var p = (vh - r.top) / (vh + r.height);              // 0 → 1 while the section crosses the screen
        var u = r.width / 941;
        mark.style.transform = 'translate3d(0,' + ((0.5 - p) * 70 * u).toFixed(1) + 'px,0)';
      });
    }
  } };
})();
