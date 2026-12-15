/* Calm motion helpers: reveal sections as they scroll into view, and run the traffic light once on the homepage. */
(function () {
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.IWD_CALM = calm;
  function reveal() {
    var els = document.querySelectorAll('section, .panel, .step, .f, .w, .why .mock');
    if (calm || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.08 });
    els.forEach(function (el, i) {
      if (el.closest('header') || el.id === 'picker' || el.closest('#picker')) return;
      var r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.9) return; // already on screen: leave it still
      el.classList.add('reveal'); el.style.transitionDelay = (i % 3) * 60 + 'ms'; io.observe(el);
    });
  }
  // Homepage traffic light: red, orange, green once, then settle on the real status (window.IWD_SETTLE(level)).
  var settle = null, cycled = false;
  window.IWD_SETTLE = function (lvl) { settle = lvl; if (cycled || calm) light(lvl); };
  function light(lvl) {
    document.querySelectorAll('.lamp').forEach(function (l) { l.classList.remove('on', 'breathe'); });
    var on = document.querySelector('.lamp.' + lvl); if (on) on.classList.add('on', 'breathe');
  }
  function cycle() {
    if (!document.querySelector('.lamp') || calm) { cycled = true; return; }
    var seq = ['r', 'y', 'g'], i = 0;
    (function step() {
      if (i < seq.length) { light(seq[i++]); setTimeout(step, 380); }
      else { cycled = true; light(settle || 'g'); }
    })();
  }
  document.addEventListener('DOMContentLoaded', function () { reveal(); cycle(); });
})();
