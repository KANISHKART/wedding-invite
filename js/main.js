/* Boots every section in stacking order. When you add a section, add its init() call below. */
(function () {
  var W = window.Wedding;
  function boot() {
    W.hero && W.hero.init();
    W.invite && W.invite.init();
    // >>> NEW SECTION init() CALLS GO BELOW THIS LINE
    W.date && W.date.init();
    W.couple && W.couple.init();
    W.events && W.events.init();
    W.venue && W.venue.init();
    W.end && W.end.init();
    W.music && W.music.init();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
