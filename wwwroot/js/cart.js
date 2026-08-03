/* ===========================================================================
   cart.js — sepet durumu, cekmece arayuzu, kargo esigi
   Durum localStorage'da: satirlar yalnizca id + adet + gravur tutar,
   fiyat ve gorsel her zaman katalogdan okunur.
   =========================================================================== */

(function () {
  'use strict';

  var KEY = 'td.cart';
  var NOTE_KEY = 'td.giftNote';
  var MAX_QTY = 9;

  var drawer = document.getElementById('cartDrawer');
  var body = document.querySelector('[data-cart-body]');
  var foot = document.querySelector('[data-cart-foot]');

  var lines = window.TD.read(KEY, []);
  if (!Array.isArray(lines)) lines = [];

  /* --- Durum ------------------------------------------------------------ */

  function save() {
    window.TD.write(KEY, lines);
    render();
    document.dispatchEvent(new CustomEvent('td:cart-changed'));
  }

  function keyOf(id, engrave) {
    return id + '|' + (engrave || '');
  }

  function add(id, qty, engrave) {
    var p = window.TD.product(id);
    if (!p) return;

    qty = Math.max(1, qty || 1);
    engrave = (engrave || '').trim();

    var k = keyOf(id, engrave);
    var existing = lines.filter(function (l) { return keyOf(l.id, l.engrave) === k; })[0];

    var stockCap = Math.min(MAX_QTY, p.stock);
    if (stockCap < 1) return;

    if (existing) {
      existing.qty = Math.min(stockCap, existing.qty + qty);
    } else {
      lines.push({ id: id, qty: Math.min(stockCap, qty), engrave: engrave });
    }

    save();
  }

  function setQty(index, qty) {
    var line = lines[index];
    if (!line) return;

    var p = window.TD.product(line.id);
    var cap = Math.min(MAX_QTY, p ? p.stock : MAX_QTY);

    if (qty < 1) {
      remove(index);
      return;
    }

    line.qty = Math.min(cap, qty);
    save();
  }

  function remove(index) {
    var removed = lines[index];
    if (!removed) return;

    lines.splice(index, 1);
    save();

    var p = window.TD.product(removed.id);
    window.TD.toast((p ? p.name : 'Ürün') + ' sepetten çıkarıldı.', {
      action: 'Geri al',
      onAction: function () {
        lines.splice(Math.min(index, lines.length), 0, removed);
        save();
      }
    });
  }

  function subtotal() {
    return lines.reduce(function (sum, l) {
      var p = window.TD.product(l.id);
      return sum + (p ? p.price * l.qty : 0);
    }, 0);
  }

  function count() {
    return lines.reduce(function (n, l) { return n + l.qty; }, 0);
  }

  /* --- Cizim ------------------------------------------------------------ */

  function lineMarkup(line, index) {
    var p = window.TD.product(line.id);
    if (!p) return '';

    var engrave = line.engrave
      ? '<p class="cart-line__engrave">Gravür: “' + escapeHtml(line.engrave) + '”</p>'
      : '';

    return '' +
      '<div class="cart-line">' +
        '<a href="/urun/' + p.slug + '" tabindex="-1" aria-hidden="true">' +
          window.TD.mediaMarkup(p.image, { alt: '', w: 76, h: 76, cls: 'cart-line__img', name: p.imageName }) +
        '</a>' +
        '<div>' +
          '<a class="cart-line__name" href="/urun/' + p.slug + '">' + escapeHtml(p.name) + '</a>' +
          '<p class="mono cart-line__meta">' + p.material + ' · ' + p.specLine + '</p>' +
          engrave +
          '<div class="cart-line__foot">' +
            '<div class="qty">' +
              '<button class="qty__btn" type="button" data-qty-dec="' + index + '" aria-label="Adedi azalt">−</button>' +
              '<span class="qty__value" aria-live="polite">' + line.qty + '</span>' +
              '<button class="qty__btn" type="button" data-qty-inc="' + index + '" aria-label="Adedi artır"' +
                (line.qty >= Math.min(MAX_QTY, p.stock) ? ' disabled' : '') + '>+</button>' +
            '</div>' +
            '<span class="cart-line__price">' + window.TD.money(p.price * line.qty) + '</span>' +
          '</div>' +
          '<button class="cart-line__remove" type="button" data-remove="' + index + '">Çıkar</button>' +
        '</div>' +
      '</div>';
  }

  function emptyMarkup() {
    return '' +
      '<div class="cart-empty">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
          '<path d="M4 7h16l-1.2 12.1a1.5 1.5 0 0 1-1.5 1.4H6.7a1.5 1.5 0 0 1-1.5-1.4L4 7Z" stroke-linejoin="round"/>' +
          '<path d="M9 10V6.5a3 3 0 0 1 6 0V10" stroke-linecap="round"/>' +
        '</svg>' +
        '<h3>Sepetiniz boş</h3>' +
        '<p class="muted" style="margin:var(--s-8) auto var(--s-24);max-width:32ch">' +
          'Koleksiyondan bir parça seçin ya da dört soruluk rehberi deneyin.' +
        '</p>' +
        '<a class="btn btn--primary" href="/koleksiyon">Koleksiyonu gör</a>' +
      '</div>';
  }

  function render() {
    var n = count();

    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.setAttribute('data-count', String(n));
      el.textContent = n > 99 ? '99+' : String(n);
    });

    if (!body || !foot) return;

    if (lines.length === 0) {
      body.innerHTML = emptyMarkup();
      foot.hidden = true;
      return;
    }

    body.innerHTML = lines.map(lineMarkup).join('');
    foot.hidden = false;

    var sub = subtotal();
    var free = window.TD.FREE_SHIPPING;
    var shipping = sub >= free ? 0 : window.TD.SHIPPING_COST;

    var bar = document.querySelector('[data-ship-bar]');
    var text = document.querySelector('[data-ship-text]');
    var fill = document.querySelector('[data-ship-fill]');

    if (bar && text && fill) {
      var pct = Math.min(100, (sub / free) * 100);
      fill.style.width = pct + '%';
      if (sub >= free) {
        bar.classList.add('is-free');
        text.innerHTML = 'Kargo bedava. <b>Aynı gün kargoya veriyoruz.</b>';
      } else {
        bar.classList.remove('is-free');
        text.innerHTML = 'Kargo bedava olmasına <b>' + window.TD.money(free - sub) + '</b> kaldı.';
      }
    }

    setText('[data-cart-subtotal]', window.TD.money(sub));
    setText('[data-cart-shipping]', shipping === 0 ? 'Bedava' : window.TD.money(shipping));
    setText('[data-cart-total]', window.TD.money(sub + shipping));
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) { el.textContent = value; });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* --- Olaylar ---------------------------------------------------------- */

  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-cart-open]');
    if (openBtn && drawer) {
      window.TD.openLayer(drawer);
      return;
    }

    var closeBtn = e.target.closest('[data-cart-close]');
    if (closeBtn && drawer) {
      window.TD.closeLayer(drawer);
      return;
    }

    var addBtn = e.target.closest('[data-add-to-cart]');
    if (addBtn) {
      var id = parseInt(addBtn.getAttribute('data-add-to-cart'), 10);
      var qtyEl = document.querySelector('[data-qty-input]');
      var engEl = document.querySelector('[data-engrave-input]');
      var qty = qtyEl ? parseInt(qtyEl.value, 10) || 1 : 1;
      var engrave = engEl ? engEl.value : '';

      // Hizli bak modalindan eklenirken sayfadaki adet/gravur kullanilmaz
      if (addBtn.closest('#quickView')) {
        qty = 1;
        engrave = '';
      }

      add(id, qty, engrave);

      var quickView = document.getElementById('quickView');
      if (quickView && quickView.classList.contains('is-open')) {
        window.TD.closeLayer(quickView);
      }

      if (drawer) window.TD.openLayer(drawer);
      return;
    }

    var dec = e.target.closest('[data-qty-dec]');
    if (dec) {
      var di = parseInt(dec.getAttribute('data-qty-dec'), 10);
      setQty(di, lines[di].qty - 1);
      return;
    }

    var inc = e.target.closest('[data-qty-inc]');
    if (inc) {
      var ii = parseInt(inc.getAttribute('data-qty-inc'), 10);
      setQty(ii, lines[ii].qty + 1);
      return;
    }

    var rm = e.target.closest('[data-remove]');
    if (rm) {
      remove(parseInt(rm.getAttribute('data-remove'), 10));
    }
  });

  /* --- Hediye notu ------------------------------------------------------ */

  var note = document.querySelector('[data-gift-note]');
  var noteCount = document.querySelector('[data-gift-count]');

  if (note) {
    note.value = window.TD.read(NOTE_KEY, '') || '';
    if (noteCount) noteCount.textContent = String(note.value.length);

    note.addEventListener('input', function () {
      window.TD.write(NOTE_KEY, note.value);
      if (noteCount) noteCount.textContent = String(note.value.length);
    });
  }

  /* --- Disari acilan API ------------------------------------------------ */

  window.TD.cart = {
    lines: function () { return lines.slice(); },
    subtotal: subtotal,
    count: count,
    shipping: function () {
      return subtotal() >= window.TD.FREE_SHIPPING ? 0 : window.TD.SHIPPING_COST;
    },
    total: function () {
      return subtotal() + (subtotal() >= window.TD.FREE_SHIPPING ? 0 : window.TD.SHIPPING_COST);
    },
    clear: function () {
      lines = [];
      save();
    },
    add: add
  };

  render();
})();
