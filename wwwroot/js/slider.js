/* ===========================================================================
   slider.js — ana sayfa hero karuseli
   Ray scroll-snap ile calisiyor: mobilde parmakla kaydirma tarayicidan geliyor,
   oklar ve noktalar yalnizca ayni raya scrollTo yapiyor.
   =========================================================================== */

(function () {
  'use strict';

  var root = document.querySelector('[data-slider]');
  if (!root) return;

  var track = root.querySelector('[data-slider-track]');
  var slides = Array.prototype.slice.call(root.querySelectorAll('[data-slide]'));
  var dots = Array.prototype.slice.call(root.querySelectorAll('[data-slider-dot]'));
  var prev = root.querySelector('[data-slider-prev]');
  var next = root.querySelector('[data-slider-next]');
  var live = root.querySelector('[data-slider-live]');

  if (slides.length < 2) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DELAY = 6000;

  var index = 0;
  var timer = null;

  /* --- Gosterge ---------------------------------------------------------- */

  function mark(i) {
    index = i;

    dots.forEach(function (d, n) {
      d.setAttribute('aria-selected', n === i ? 'true' : 'false');
      d.tabIndex = n === i ? 0 : -1;
    });

    slides.forEach(function (s, n) {
      // Gorunmeyen slaytlar sekme sirasindan cikiyor
      s.querySelectorAll('a, button').forEach(function (el) {
        if (n === i) {
          el.removeAttribute('tabindex');
        } else {
          el.setAttribute('tabindex', '-1');
        }
      });
    });

    if (live) live.textContent = (i + 1) + ' / ' + slides.length;
  }

  function goTo(i, smooth) {
    var target = slides[i];
    if (!target) return;

    track.scrollTo({
      left: target.offsetLeft - track.offsetLeft,
      behavior: smooth === false || reduced ? 'auto' : 'smooth'
    });

    mark(i);
  }

  function step(delta) {
    goTo((index + delta + slides.length) % slides.length);
  }

  /* --- Otomatik gecis ---------------------------------------------------- */

  function play() {
    if (reduced || document.hidden) return;
    stop();
    timer = window.setInterval(function () { step(1); }, DELAY);
  }

  function stop() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', function (e) {
    if (!root.contains(e.relatedTarget)) play();
  });

  // Sekme arka plandayken bosuna donmesin
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else play();
  });

  /* --- Kontroller -------------------------------------------------------- */

  if (prev) prev.addEventListener('click', function () { stop(); step(-1); play(); });
  if (next) next.addEventListener('click', function () { stop(); step(1); play(); });

  dots.forEach(function (d, i) {
    d.addEventListener('click', function () { stop(); goTo(i); play(); });

    d.addEventListener('keydown', function (e) {
      var to = null;
      if (e.key === 'ArrowRight') to = (i + 1) % slides.length;
      if (e.key === 'ArrowLeft') to = (i - 1 + slides.length) % slides.length;
      if (to === null) return;

      e.preventDefault();
      stop();
      goTo(to);
      dots[to].focus();
      play();
    });
  });

  /* --- Elle kaydirmayi izle ---------------------------------------------- */

  var scrollTimer = null;

  track.addEventListener('scroll', function () {
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(function () {
      var mid = track.scrollLeft + track.clientWidth / 2;
      var nearest = 0;
      var best = Infinity;

      slides.forEach(function (s, i) {
        var c = s.offsetLeft - track.offsetLeft + s.clientWidth / 2;
        var d = Math.abs(c - mid);
        if (d < best) { best = d; nearest = i; }
      });

      if (nearest !== index) mark(nearest);
    }, 110);
  }, { passive: true });

  /* --- Ilk cizim --------------------------------------------------------- */

  mark(0);
  play();
})();
