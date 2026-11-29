/* SECTION 7 : END (short invite) - text from config.end, fit text to the reference, reveal on view, slow scroll-synced drift of the artwork. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  W.end = { init: function () {
    var sec = document.getElementById('end');
    if (!sec) return;
    W.fit.bind(sec, (W.config && W.config.end) || {});

    function fit() { W.fit.all(sec); }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener('resize', fit);

    W.fit.reveal(sec);

    var bg = sec.querySelector('.end__bg img');
    if (bg && W.scroll) {
      W.scroll.subscribe(function () {
        var r = sec.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < 0 || r.top > vh) return;
        var p = (vh - r.top) / (vh + r.height);
        var u = r.width / 941;
        bg.style.transform = 'translate3d(0,' + ((0.5 - p) * 40 * u).toFixed(1) + 'px,0) scale(1.05)';
      });
    }
  } };
})();
