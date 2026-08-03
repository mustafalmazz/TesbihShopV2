/* ===========================================================================
   ui.js — ortak altyapi
   Katalog, para bicimi, depolama, toast, katman yonetimi, header davranisi,
   mobil menu, hizli bak modali ve sekmeler.
   =========================================================================== */

(function () {
  'use strict';

  /* --- Katalog ---------------------------------------------------------- */

  var catalog = [];
  var byId = {};

  try {
    var node = document.getElementById('catalogData');
    if (node) {
      catalog = JSON.parse(node.textContent);
      catalog.forEach(function (p) { byId[p.id] = p; });
    }
  } catch (e) {
    catalog = [];
  }

  /* --- Para ------------------------------------------------------------- */

  var nf = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });

  function money(value) {
    return nf.format(Math.round(value)) + ' ₺';
  }

  /* --- localStorage ----------------------------------------------------- */

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* --- Toast ------------------------------------------------------------ */

  var toastStack = document.getElementById('toastStack');

  /**
   * @param {string} message
   * @param {{action?: string, onAction?: Function, tone?: string, timeout?: number}} [opts]
   */
  function toast(message, opts) {
    if (!toastStack) return;
    opts = opts || {};

    var el = document.createElement('div');
    el.className = 'toast' + (opts.tone === 'ok' ? ' toast--ok' : '');

    var text = document.createElement('span');
    text.className = 'toast__text';
    text.textContent = message;
    el.appendChild(text);

    if (opts.action && opts.onAction) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast__action';
      btn.textContent = opts.action;
      btn.addEventListener('click', function () {
        opts.onAction();
        dismiss();
      });
      el.appendChild(btn);
    }

    toastStack.appendChild(el);

    var timer = window.setTimeout(dismiss, opts.timeout || 5000);

    function dismiss() {
      window.clearTimeout(timer);
      if (!el.parentNode) return;
      el.classList.add('is-leaving');
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 300);
    }

    return dismiss;
  }

  /* --- Katman (drawer / overlay / modal) -------------------------------- */

  var scrim = document.querySelector('[data-scrim]');
  var openLayers = [];
  var lastFocused = null;

  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openLayer(el, opts) {
    if (!el || el.classList.contains('is-open')) return;
    opts = opts || {};

    if (openLayers.length === 0) {
      lastFocused = document.activeElement;
      document.body.classList.add('is-locked');
    }

    openLayers.push(el);
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');

    if (opts.scrim !== false && scrim) {
      scrim.hidden = false;
      // reflow, gecis calissin
      void scrim.offsetWidth;
      scrim.classList.add('is-open');
    }

    var target = opts.focus || el.querySelector(FOCUSABLE);
    if (target) {
      window.setTimeout(function () { target.focus(); }, 60);
    }
  }

  function closeLayer(el) {
    if (!el || !el.classList.contains('is-open')) return;

    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    openLayers = openLayers.filter(function (x) { return x !== el; });

    if (openLayers.length === 0) {
      document.body.classList.remove('is-locked');
      if (scrim) {
        scrim.classList.remove('is-open');
        window.setTimeout(function () {
          if (!scrim.classList.contains('is-open')) scrim.hidden = true;
        }, 300);
      }
      if (lastFocused && lastFocused.focus) lastFocused.focus();
      lastFocused = null;
    }
  }

  function topLayer() {
    return openLayers[openLayers.length - 1] || null;
  }

  document.addEventListener('keydown', function (e) {
    var layer = topLayer();
    if (!layer) return;

    if (e.key === 'Escape') {
      closeLayer(layer);
      return;
    }

    if (e.key !== 'Tab') return;

    // Odak tuzagi
    var items = Array.prototype.filter.call(
      layer.querySelectorAll(FOCUSABLE),
      function (n) { return n.offsetParent !== null; }
    );
    if (items.length === 0) return;

    var first = items[0];
    var last = items[items.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  if (scrim) {
    scrim.addEventListener('click', function () {
      var layer = topLayer();
      if (layer) closeLayer(layer);
    });
  }

  /* --- Iskelet: gorsel yuklenene kadar parildayan yuzey ----------------- */

  function initSkeletons(scope) {
    (scope || document).querySelectorAll('[data-skeleton]').forEach(function (host) {
      var img = host.querySelector('img');

      if (!img) {
        host.classList.remove('skeleton');
        return;
      }

      if (img.complete && img.naturalWidth > 0) {
        host.classList.remove('skeleton');
        return;
      }

      host.classList.add('skeleton');

      function done() { host.classList.remove('skeleton'); }
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  document.addEventListener('td:cards-rendered', function () { initSkeletons(); });

  /* --- Kart uretimi (favoriler ve rehber sonuclari icin) ---------------- */

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /**
   * Gorsel yoksa ayni olcude bos yuva cizer. Sunucu tarafindaki _Media
   * partial'i ile ayni isaretlemeyi uretir.
   * @param {string|null} src
   * @param {{alt?: string, w?: number, h?: number, ratio?: string, cls?: string, name?: string, loading?: string}} opts
   */
  function mediaMarkup(src, opts) {
    opts = opts || {};
    var w = opts.w || 800;
    var h = opts.h || 800;
    var cls = opts.cls || '';

    var style = opts.vt ? ' style="view-transition-name: ' + opts.vt + '"' : '';

    if (src) {
      return '<img class="' + cls + '" src="' + src + '" alt="' + escapeHtml(opts.alt || '') +
             '" width="' + w + '" height="' + h + '" loading="' + (opts.loading || 'lazy') +
             '" decoding="async"' + style + '>';
    }

    return '' +
      '<div class="ph ' + cls + '" ' +
        'role="img" aria-label="Görsel eklenecek: ' + escapeHtml(opts.name || '') + '">' +
        '<svg class="ph__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">' +
          '<rect x="3" y="6" width="26" height="20" rx="1"/>' +
          '<circle cx="11" cy="13" r="2.2"/>' +
          '<path d="m5 23 7-7 5 5 4-3 6 5" stroke-linejoin="round"/>' +
        '</svg>' +
        '<span class="mono ph__name">' + escapeHtml(opts.name || '') + '</span>' +
      '</div>';
  }

  function cardMarkup(p) {
    var badges = '';
    if (p.oneOfAKind) badges += '<span class="badge badge--one">Tek parça</span>';
    if (p.isNew) badges += '<span class="badge badge--new">Yeni</span>';
    if (p.stock < 1) badges += '<span class="badge badge--out">Tükendi</span>';

    var old = p.oldPriceText ? '<del>' + p.oldPriceText + '</del>' : '';

    return '' +
      '<article class="card" data-product="' + p.id + '">' +
        '<div class="card__media" data-skeleton>' +
          '<a href="/urun/' + p.slug + '" tabindex="-1" aria-hidden="true">' +
            mediaMarkup(p.image, { alt: p.name, cls: 'card__img--main', name: p.imageName, vt: 'urun-' + p.id }) +
            mediaMarkup(p.image2, { alt: '', cls: 'card__img--alt', name: p.imageName }) +
          '</a>' +
          '<div class="card__badges">' + badges + '</div>' +
          '<button class="card__fav" type="button" data-fav-toggle="' + p.id + '" aria-pressed="false" ' +
            'aria-label="' + escapeHtml(p.name) + ' — favorilerden çıkar">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
              '<path d="M12 20s-7.5-4.7-7.5-9.8A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.9C19.5 15.3 12 20 12 20Z" stroke-linejoin="round"/>' +
            '</svg>' +
          '</button>' +
          '<button class="card__quick" type="button" data-quick="' + p.id + '">Hızlı bak</button>' +
        '</div>' +
        '<div class="card__body">' +
          '<h3 class="card__name"><a href="/urun/' + p.slug + '">' + escapeHtml(p.name) + '</a></h3>' +
          '<p class="mono card__meta">' + p.material + ' · ' + p.specLine + '</p>' +
          '<p class="card__price">' + p.priceText + ' ' + old + '</p>' +
        '</div>' +
      '</article>';
  }

  /* --- Disari acilan API ------------------------------------------------ */

  window.TD = {
    catalog: catalog,
    cardMarkup: cardMarkup,
    mediaMarkup: mediaMarkup,
    escapeHtml: escapeHtml,
    initSkeletons: initSkeletons,
    product: function (id) { return byId[id] || null; },
    money: money,
    read: read,
    write: write,
    toast: toast,
    openLayer: openLayer,
    closeLayer: closeLayer,
    FREE_SHIPPING: 2500,
    SHIPPING_COST: 89
  };

  /* --- Header: asagi kaydirinca gizlen ---------------------------------- */

  var header = document.getElementById('siteHeader');
  if (header) {
    var lastY = window.pageYOffset;
    var lastRun = 0;

    window.addEventListener('scroll', function () {
      var now = Date.now();
      if (now - lastRun < 60) return;
      lastRun = now;

      var y = window.pageYOffset;
      var delta = y - lastY;

      if (document.body.classList.contains('is-locked')) {
        lastY = y;
        return;
      }

      if (y > 140 && delta > 6) {
        header.classList.add('is-hidden');
      } else if (delta < -6 || y < 80) {
        header.classList.remove('is-hidden');
      }

      lastY = y;
    }, { passive: true });
  }

  /* --- Mobil menu ------------------------------------------------------- */

  var mobileNav = document.getElementById('mobileNav');
  var menuBtn = document.querySelector('[data-menu-open]');

  if (mobileNav && menuBtn) {
    menuBtn.addEventListener('click', function () {
      openLayer(mobileNav, { scrim: false });
      menuBtn.setAttribute('aria-expanded', 'true');
    });

    document.querySelectorAll('[data-menu-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeLayer(mobileNav);
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });

    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        closeLayer(mobileNav);
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* --- Hizli bak modali ------------------------------------------------- */

  var quick = document.getElementById('quickView');
  var quickBody = quick ? quick.querySelector('[data-quick-body]') : null;

  function quickMarkup(p) {
    var badges = '';
    if (p.oneOfAKind) badges += '<span class="badge badge--one">Tek parça</span>';
    if (p.isNew) badges += '<span class="badge badge--new">Yeni</span>';

    var old = p.oldPriceText ? '<del>' + p.oldPriceText + '</del>' : '';

    return '' +
      '<div class="quick">' +
        '<div class="quick__media">' +
          mediaMarkup(p.image, { alt: p.name, name: p.imageName, loading: 'eager' }) +
        '</div>' +
        '<div class="quick__info">' +
          '<div class="card__badges" style="position:static;flex-direction:row;margin-bottom:var(--s-12)">' + badges + '</div>' +
          '<h2 id="quickTitle" class="quick__name">' + p.name + '</h2>' +
          '<p class="mono muted" style="margin-top:var(--s-8)">' + p.material + ' · ' + p.specLine + '</p>' +
          '<p class="quick__price">' + p.priceText + ' ' + old + '</p>' +
          '<p class="quick__story">' + p.story + '</p>' +
          '<table class="spec">' +
            '<tbody>' +
              '<tr><th>Dane sayısı</th><td>' + p.beads + '</td></tr>' +
              '<tr><th>Dane çapı</th><td>' + p.diameter + ' mm</td></tr>' +
              '<tr><th>Ağırlık</th><td>' + p.weight + ' g</td></tr>' +
              '<tr><th>İmame</th><td>' + p.imame + '</td></tr>' +
            '</tbody>' +
          '</table>' +
          '<div class="quick__actions">' +
            '<button class="btn btn--primary" type="button" data-add-to-cart="' + p.id + '">Sepete ekle</button>' +
            '<a class="btn btn--ghost" href="/urun/' + p.slug + '">Tüm detaylar</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  if (quick && quickBody) {
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-quick]');
      if (!trigger) return;

      var p = byId[trigger.getAttribute('data-quick')];
      if (!p) return;

      quickBody.innerHTML = quickMarkup(p);
      openLayer(quick);
    });

    quick.querySelectorAll('[data-quick-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeLayer(quick); });
    });

    quick.addEventListener('click', function (e) {
      if (e.target === quick) closeLayer(quick);
    });
  }

  initSkeletons();

  /* --- Sekmeler --------------------------------------------------------- */

  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var buttons = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));

    function select(index) {
      buttons.forEach(function (btn, i) {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        var on = i === index;
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.tabIndex = on ? 0 : -1;
        if (panel) panel.hidden = !on;
      });
    }

    buttons.forEach(function (btn, i) {
      btn.addEventListener('click', function () { select(i); });
      btn.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % buttons.length;
        if (e.key === 'ArrowLeft') next = (i - 1 + buttons.length) % buttons.length;
        if (next === null) return;
        e.preventDefault();
        select(next);
        buttons[next].focus();
      });
    });

    select(0);
  });
})();
