/* Shared helper: fit a text span to a target width taken from the reference (data-w = reference pixels of a 941px-wide screenshot).
   Half of the correction is done by font-size, the rest by a horizontal squeeze, so the text keeps the reference's look on any device font. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  function fitAll(sec) {
    var els = sec.querySelectorAll('.fit[data-w]');
    var u = sec.getBoundingClientRect().width / 941;
    Array.prototype.forEach.call(els, function (el) {
      el.style.transform = 'none'; el.style.fontSize = '';
      var nominal = parseFloat(getComputedStyle(el).fontSize) || 20;
      var target = parseFloat(el.getAttribute('data-w')) * u;
      var w = el.getBoundingClientRect().width;
      if (!w || !target) return;
      var k = target / w;
      var fs = nominal * Math.sqrt(k);
      el.style.fontSize = fs.toFixed(2) + 'px';
      var w2 = el.getBoundingClientRect().width;
      var sx = w2 ? target / w2 : 1;
      el.style.transform = 'scaleX(' + sx.toFixed(4) + ')';
    });
  }
  function bind(sec, data) {
    Array.prototype.forEach.call(sec.querySelectorAll('[data-bind]'), function (el) {
      var v = data[el.getAttribute('data-bind')];
      if (typeof v === 'string' && v) el.textContent = v;
    });
  }
  function revealOnView(sec, onFirst) {
    if (!('IntersectionObserver' in window)) { sec.classList.add('is-in'); return; }
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { sec.classList.add('is-in'); io.disconnect(); if (onFirst) onFirst(); }
    }, { threshold: 0.25 });
    io.observe(sec);
  }
  W.fit = { all: fitAll, bind: bind, reveal: revealOnView };
})();
