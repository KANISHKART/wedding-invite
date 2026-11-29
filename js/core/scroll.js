/* Shared scroll bus: one rAF-throttled listener for every section. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  var subs = [], ticking = false;

  function frame() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    W.scroll.y = y;
    for (var i = 0; i < subs.length; i++) subs[i](y);
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  W.scroll = {
    y: 0,
    subscribe: function (fn) { subs.push(fn); request(); },
    refresh: request
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  window.addEventListener('orientationchange', request);
})();
