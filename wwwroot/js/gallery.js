/* ===========================================================================
   gallery.js — urun detay galerisi, buyutec, adet, gravur, "Hemen al"
   Gorsele tiklaninca tam ekran buyutec acilir: tekrar tiklayinca yakinlasir,
   surukleyerek gezinilir. Ayri bir zoom ikonu yok, gorselin kendisi butondur.
   =========================================================================== */

(function () {
  'use strict';

  /* =======================================================================
     Galeri
     ======================================================================= */

  var gallery = document.querySelector('[data-gallery]');
  var slides = [];
  var index = 0;

  if (gallery) {
    var track = gallery.querySelector('[data-gallery-track]');
    slides = Array.prototype.slice.call(gallery.querySelectorAll('[data-gallery-slide]'));
    var dots = Array.prototype.slice.call(gallery.querySelectorAll('[data-gallery-dot]'));
    var thumbs = Array.prototype.slice.call(gallery.querySelectorAll('[data-gallery-thumb]'));

    var mark = function (i) {
      index = i;
      dots.forEach(function (d, n) { d.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
      thumbs.forEach(function (t, n) { t.classList.toggle('is-active', n === i); });
    };

    var goTo = function (i) {
      if (!slides[i]) return;
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: 'smooth' });
      mark(i);
    };

    dots.forEach(function (d, i) { d.addEventListener('click', function () { goTo(i); }); });
    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { goTo(i); }); });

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
      }, 90);
    }, { passive: true });

    mark(0);
  }

  /* =======================================================================
     Buyutec
     ======================================================================= */

  var box = document.getElementById('lightbox');

  if (box && gallery) {
    var stage = box.querySelector('[data-lightbox-stage]');
    var img = box.querySelector('[data-lightbox-img]');
    var hint = box.querySelector('[data-lightbox-hint]');
    var prevBtn = box.querySelector('[data-lightbox-prev]');
    var nextBtn = box.querySelector('[data-lightbox-next]');

    // Galerideki gercek gorseller (bos yuvalar atlanir)
    var sources = slides.map(function (s) {
      var el = s.querySelector('img');
      return el ? { src: el.getAttribute('src'), alt: el.getAttribute('alt') } : null;
    });

    var current = 0;
    var scale = 1;
    var tx = 0, ty = 0;
    var dragging = false;
    var startX = 0, startY = 0, startTx = 0, startTy = 0;
    var moved = 0;
    var pid = null;

    var MAX = 2.8;

    function apply() {
      img.style.transform = 'translate(' + tx + 'px, ' + ty + 'px) scale(' + scale + ')';
      img.classList.toggle('is-zoomed', scale > 1.01);
      stage.classList.toggle('is-zoomed', scale > 1.01);
      if (hint) {
        hint.textContent = scale > 1.01
          ? 'Sürükleyerek gezin · tıklayınca uzaklaşır'
          : (sources.length > 1
              ? (current + 1) + ' / ' + sources.length + ' · tıklayınca yakınlaşır'
              : 'Tıklayınca yakınlaşır');
      }
    }

    function reset() {
      scale = 1; tx = 0; ty = 0;
      apply();
    }

    /** Goruntuyu tasima sinirlari icine cek. */
    function clamp() {
      var r = stage.getBoundingClientRect();
      var w = img.clientWidth * scale;
      var h = img.clientHeight * scale;
      var maxX = Math.max(0, (w - r.width) / 2);
      var maxY = Math.max(0, (h - r.height) / 2);
      tx = Math.min(maxX, Math.max(-maxX, tx));
      ty = Math.min(maxY, Math.max(-maxY, ty));
    }

    function show(i) {
      var s = sources[i];
      if (!s) return;
      current = i;
      img.src = s.src;
      img.alt = s.alt || '';
      reset();
    }

    function open(i) {
      if (!sources[i]) return;
      show(i);
      window.TD.openLayer(box, { scrim: false });
    }

    function close() {
      window.TD.closeLayer(box);
      reset();
    }

    function step(delta) {
      var n = sources.length;
      var next = current;
      // Bos yuvalari atla
      for (var k = 0; k < n; k++) {
        next = (next + delta + n) % n;
        if (sources[next]) break;
      }
      show(next);
    }

    /** Tiklanan noktayi merkeze alarak yakinlastir. */
    function zoomAt(clientX, clientY) {
      var r = stage.getBoundingClientRect();
      var px = clientX - r.left - r.width / 2;
      var py = clientY - r.top - r.height / 2;

      if (scale > 1.01) {
        reset();
        return;
      }

      scale = 2.2;
      tx = -px * (scale - 1) / scale * 1.0;
      ty = -py * (scale - 1) / scale * 1.0;
      clamp();
      apply();
    }

    // Gorsele tiklama -> buyutec
    gallery.querySelectorAll('[data-lightbox-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        open(parseInt(btn.getAttribute('data-lightbox-open'), 10));
      });
    });

    box.querySelectorAll('[data-lightbox-close]').forEach(function (b) {
      b.addEventListener('click', close);
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

    // Bos alana tiklayinca kapan
    stage.addEventListener('click', function (e) {
      if (e.target === stage) close();
    });

    // Tiklama = yakinlas / uzaklas, surukleme = gezin
    img.addEventListener('pointerdown', function (e) {
      dragging = true;
      moved = 0;
      startX = e.clientX;
      startY = e.clientY;
      startTx = tx;
      startTy = ty;
      pid = e.pointerId;
      try { img.setPointerCapture(e.pointerId); } catch (err) { /* zorunlu degil */ }
    });

    img.addEventListener('pointermove', function (e) {
      if (!dragging || e.pointerId !== pid) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));

      if (scale > 1.01) {
        e.preventDefault();
        tx = startTx + dx;
        ty = startTy + dy;
        clamp();
        apply();
      }
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      try {
        if (pid !== null && img.hasPointerCapture && img.hasPointerCapture(pid)) {
          img.releasePointerCapture(pid);
        }
      } catch (err) { /* zorunlu degil */ }
      pid = null;

      if (moved < 6) zoomAt(e.clientX, e.clientY);
    }

    img.addEventListener('pointerup', endDrag);
    img.addEventListener('pointercancel', function () { dragging = false; pid = null; });

    // Tekerlekle yakinlastirma
    stage.addEventListener('wheel', function (e) {
      if (!box.classList.contains('is-open')) return;
      e.preventDefault();
      var next = scale * (e.deltaY < 0 ? 1.15 : 0.87);
      scale = Math.min(MAX, Math.max(1, next));
      if (scale === 1) { tx = 0; ty = 0; }
      clamp();
      apply();
    }, { passive: false });

    // Klavye
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        scale = Math.min(MAX, scale * 1.2); clamp(); apply();
      } else if (e.key === '-') {
        e.preventDefault();
        scale = Math.max(1, scale / 1.2);
        if (scale === 1) { tx = 0; ty = 0; }
        clamp(); apply();
      }
    });
  }

  /* =======================================================================
     Adet
     ======================================================================= */

  var qtyInput = document.querySelector('[data-qty-input]');
  var dec = document.querySelector('[data-detail-dec]');
  var inc = document.querySelector('[data-detail-inc]');

  if (qtyInput && dec && inc) {
    var MAX_QTY = 9;

    var setQty = function (n) {
      n = Math.min(MAX_QTY, Math.max(1, n));
      qtyInput.value = String(n);
      dec.disabled = n <= 1;
      inc.disabled = n >= MAX_QTY;
    };

    dec.addEventListener('click', function () { setQty(parseInt(qtyInput.value, 10) - 1); });
    inc.addEventListener('click', function () { setQty(parseInt(qtyInput.value, 10) + 1); });

    setQty(1);
  }

  /* =======================================================================
     Gravür sayaci
     ======================================================================= */

  var engrave = document.querySelector('[data-engrave-input]');
  var engraveCount = document.querySelector('[data-engrave-count]');

  if (engrave && engraveCount) {
    engrave.addEventListener('input', function () {
      engraveCount.textContent = String(engrave.value.length);
    });
  }

  /* =======================================================================
     Hemen al — sepete ekleyip dogrudan odemeye gider
     ======================================================================= */

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-buy-now]');
    if (!btn) return;

    var id = parseInt(btn.getAttribute('data-buy-now'), 10);
    var qtyEl = document.querySelector('[data-qty-input]');
    var engEl = document.querySelector('[data-engrave-input]');

    window.TD.cart.add(
      id,
      qtyEl ? parseInt(qtyEl.value, 10) || 1 : 1,
      engEl ? engEl.value : ''
    );

    window.location.href = '/odeme';
  });

  /* =======================================================================
     Mobil sabit alt bar
     ======================================================================= */

  var buybar = document.querySelector('[data-buybar]');
  var anchor = document.querySelector('.buy__now');

  if (buybar && anchor) {
    var lastSync = 0;

    var syncBuybar = function () {
      var rect = anchor.getBoundingClientRect();
      var visible = rect.bottom > 72 && rect.top < window.innerHeight - 110;
      buybar.classList.toggle('is-on', !visible);
    };

    window.addEventListener('scroll', function () {
      var now = Date.now();
      if (now - lastSync < 80) return;
      lastSync = now;
      syncBuybar();
    }, { passive: true });

    window.addEventListener('resize', syncBuybar);
    syncBuybar();
  }
})();
