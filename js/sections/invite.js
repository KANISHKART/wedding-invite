/* SECTION 2 : DETAIL INVITE — fills text from config + one gentle reveal when it scrolls into view. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  W.invite = { init: function () {
    var sec = document.getElementById('invite');
    if (!sec) return;

    // 1) text from js/config.js (falls back to the text already in the HTML)
    var data = (W.config && W.config.invite) || {};
    Array.prototype.forEach.call(sec.querySelectorAll('[data-bind]'), function (el) {
      var v = data[el.getAttribute('data-bind')];
      if (typeof v === 'string' && v) el.textContent = v;
    });

    // 1b) names: squeeze the display font horizontally so RAHUL spans 35% of the width (as in the reference),
    //     whatever font the visitor's device ends up using. The same factor is used for both names.
    var names = sec.querySelectorAll('.invite__name > span');
    function fitNames() {
      if (!names.length) return;
      var i, w = sec.getBoundingClientRect().width;
      var maxW = w * 0.56;
      for (i = 0; i < names.length; i++) {
        names[i].style.transform = 'none';
        names[i].style.fontSize = '';
      }
      var maxWidthFound = 0;
      for (i = 0; i < names.length; i++) {
        var nw = names[i].getBoundingClientRect().width;
        if (nw > maxWidthFound) maxWidthFound = nw;
      }
      if (maxWidthFound > maxW && maxWidthFound > 0) {
        var ratio = maxW / maxWidthFound;
        var baseFs = parseFloat(getComputedStyle(names[0].parentElement).fontSize) || 22;
        var fittedFs = (baseFs * ratio).toFixed(2) + 'px';
        for (i = 0; i < names.length; i++) {
          names[i].style.fontSize = fittedFs;
        }
      }
    }
    fitNames();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames);
    window.addEventListener('resize', fitNames);

    // 2) reveal once when ~30% visible
    if (!('IntersectionObserver' in window)) { sec.classList.add('is-in'); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { sec.classList.add('is-in'); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(sec);
  } };
})();
