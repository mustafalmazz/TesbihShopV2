/* ===========================================================================
   checkout.js — 3 adimli odeme akisi ve sahte onay sayfasi
   Dogrulama client-side ve aninda; hata mesaji alanin altinda.
   =========================================================================== */

(function () {
  'use strict';

  var ORDER_KEY = 'td.lastOrder';

  /* =======================================================================
     Onay sayfasi
     ======================================================================= */

  var confirm = document.querySelector('[data-confirm]');

  if (confirm) {
    var order = window.TD.read(ORDER_KEY, null);

    if (!order) {
      window.location.replace('/koleksiyon');
      return;
    }

    setText('[data-order-no]', order.no);
    setText('[data-order-eta]', order.eta);
    setText('[data-order-total]', window.TD.money(order.total));
    setText('[data-order-address]', order.address);

    var box = confirm.querySelector('[data-order-lines]');
    if (box) {
      box.innerHTML = order.lines.map(function (l) {
        return '' +
          '<div class="confirm__line">' +
            window.TD.mediaMarkup(l.image, { alt: '', w: 56, h: 56, name: l.imageName }) +
            '<div>' +
              '<p class="confirm__line-name">' + window.TD.escapeHtml(l.name) + '</p>' +
              '<p class="mono muted">' + l.sku + ' · ' + l.qty + ' adet' +
                (l.engrave ? ' · gravür: ' + window.TD.escapeHtml(l.engrave) : '') +
              '</p>' +
            '</div>' +
            '<span class="mono">' + window.TD.money(l.lineTotal) + '</span>' +
          '</div>';
      }).join('');
    }

    return;
  }

  /* =======================================================================
     Odeme akisi
     ======================================================================= */

  var root = document.querySelector('[data-checkout]');
  if (!root) return;

  var form = root.querySelector('[data-checkout-form]');
  var steps = Array.prototype.slice.call(root.querySelectorAll('[data-step]'));
  var markers = Array.prototype.slice.call(root.querySelectorAll('[data-step-marker]'));
  var emptyBox = root.querySelector('[data-checkout-empty]');
  var grid = root.querySelector('.checkout__grid');
  var stepsList = root.querySelector('.steps');

  var current = 1;

  /* --- Bos sepet -------------------------------------------------------- */

  function guardEmpty() {
    var empty = window.TD.cart.count() === 0;
    if (grid) grid.hidden = empty;
    if (stepsList) stepsList.hidden = empty;
    if (emptyBox) emptyBox.hidden = !empty;
    return empty;
  }

  /* --- Dogrulama -------------------------------------------------------- */

  var RULES = {
    name: function (v) { return v.trim().split(/\s+/).filter(Boolean).length >= 2; },
    phone: function (v) { return /^[1-9][0-9]{9}$/.test(v.replace(/\s+/g, '')); },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(v.trim()); },
    address: function (v) { return v.trim().length >= 15; },
    zip: function (v) { return v.trim() === '' || /^[0-9]{5}$/.test(v.trim()); },
    required: function (v) { return v.trim() !== ''; }
  };

  function validateField(input, showError) {
    var rule = RULES[input.getAttribute('data-validate')];
    if (!rule) return true;

    var ok = rule(input.value);
    var field = input.closest('.field');

    if (field) {
      field.classList.toggle('is-invalid', !ok && showError);
      input.setAttribute('aria-invalid', ok ? 'false' : 'true');

      var err = field.querySelector('[data-error]');
      if (err) {
        if (!err.id) err.id = input.id + 'Error';
        if (!ok && showError) {
          input.setAttribute('aria-describedby', err.id);
        } else {
          input.removeAttribute('aria-describedby');
        }
      }
    }

    return ok;
  }

  root.querySelectorAll('[data-validate]').forEach(function (input) {
    // Ilk denemeden sonra yazdikca duzelt
    input.addEventListener('blur', function () { validateField(input, true); });
    input.addEventListener('input', function () {
      var field = input.closest('.field');
      if (field && field.classList.contains('is-invalid')) validateField(input, true);
    });
    input.addEventListener('change', function () { validateField(input, true); });
  });

  function validateStep(n) {
    var step = steps.filter(function (s) { return s.getAttribute('data-step') === String(n); })[0];
    if (!step) return true;

    var inputs = Array.prototype.slice.call(step.querySelectorAll('[data-validate]'));
    var firstBad = null;

    inputs.forEach(function (input) {
      var ok = validateField(input, true);
      if (!ok && !firstBad) firstBad = input;
    });

    if (firstBad) {
      firstBad.focus();
      window.TD.toast('Eksik ya da hatalı alan var. İşaretli yerleri düzeltin.');
      return false;
    }

    return true;
  }

  /* --- Adim gecisi ------------------------------------------------------ */

  function show(n) {
    current = n;

    steps.forEach(function (s) {
      s.hidden = s.getAttribute('data-step') !== String(n);
    });

    markers.forEach(function (m) {
      var i = parseInt(m.getAttribute('data-step-marker'), 10);
      m.classList.toggle('is-current', i === n);
      m.classList.toggle('is-done', i < n);
      m.setAttribute('aria-current', i === n ? 'step' : 'false');
    });

    if (n === 3) fillReview();

    var top = root.getBoundingClientRect().top + window.pageYOffset - 90;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  root.querySelectorAll('[data-step-next]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (validateStep(current)) show(current + 1);
    });
  });

  root.querySelectorAll('[data-step-prev]').forEach(function (btn) {
    btn.addEventListener('click', function () { show(current - 1); });
  });

  root.querySelectorAll('[data-goto-step]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      show(parseInt(btn.getAttribute('data-goto-step'), 10));
    });
  });

  var openCart = root.querySelector('[data-open-cart]');
  if (openCart) {
    openCart.addEventListener('click', function (e) {
      e.preventDefault();
      window.TD.openLayer(document.getElementById('cartDrawer'));
    });
  }

  /* --- Kargo secimi ----------------------------------------------------- */

  function courierFee() {
    var picked = root.querySelector('input[name="shipping"]:checked');
    return picked && picked.value === 'kurye' ? 150 : 0;
  }

  function shippingTotal() {
    return window.TD.cart.shipping() + courierFee();
  }

  function grandTotal() {
    return window.TD.cart.subtotal() + shippingTotal();
  }

  function paintTotals() {
    setText('[data-cart-subtotal]', window.TD.money(window.TD.cart.subtotal()));
    setText('[data-cart-shipping]', shippingTotal() === 0 ? 'Bedava' : window.TD.money(shippingTotal()));
    setText('[data-cart-total]', window.TD.money(grandTotal()));
  }

  root.querySelectorAll('input[name="shipping"]').forEach(function (r) {
    r.addEventListener('change', paintTotals);
  });

  /* --- Özet kutusu ------------------------------------------------------ */

  function orderLines() {
    return window.TD.cart.lines().map(function (l) {
      var p = window.TD.product(l.id);
      return {
        name: p.name,
        sku: p.sku,
        image: p.image,
        imageName: p.imageName,
        qty: l.qty,
        engrave: l.engrave || '',
        lineTotal: p.price * l.qty
      };
    });
  }

  function fillSummary() {
    var box = root.querySelector('[data-summary-lines]');
    if (!box) return;

    box.innerHTML = orderLines().map(function (l) {
      return '' +
        '<div class="summary__line">' +
          window.TD.mediaMarkup(l.image, { alt: '', w: 48, h: 48, name: l.imageName }) +
          '<span class="summary__line-name">' + window.TD.escapeHtml(l.name) +
            '<span class="mono muted"> ×' + l.qty + '</span></span>' +
          '<span class="mono">' + window.TD.money(l.lineTotal) + '</span>' +
        '</div>';
    }).join('');

    paintTotals();
  }

  /* --- Özet adimi ------------------------------------------------------- */

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function dl(pairs) {
    return pairs.map(function (pair) {
      return '<div><dt>' + pair[0] + '</dt><dd>' + window.TD.escapeHtml(pair[1] || '—') + '</dd></div>';
    }).join('');
  }

  function addressText() {
    return [val('address'), val('district'), val('city'), val('zip')]
      .filter(Boolean).join(', ');
  }

  function fillReview() {
    var contact = root.querySelector('[data-review-contact]');
    var shipping = root.querySelector('[data-review-shipping]');
    var lines = root.querySelector('[data-review-lines]');

    if (contact) {
      contact.innerHTML = dl([
        ['Ad Soyad', val('fullName')],
        ['Telefon', '0' + val('phone')],
        ['E-posta', val('email')]
      ]);
    }

    if (shipping) {
      var picked = root.querySelector('input[name="shipping"]:checked');
      shipping.innerHTML = dl([
        ['Adres', addressText()],
        ['Kargo', picked && picked.value === 'kurye' ? 'İstanbul içi kurye' : 'Standart kargo']
      ]);
    }

    if (lines) {
      lines.innerHTML = orderLines().map(function (l) {
        return '' +
          '<div class="summary__line">' +
            window.TD.mediaMarkup(l.image, { alt: '', w: 48, h: 48, name: l.imageName }) +
            '<span class="summary__line-name">' + window.TD.escapeHtml(l.name) +
              '<span class="mono muted"> ×' + l.qty +
              (l.engrave ? ' · gravür: ' + window.TD.escapeHtml(l.engrave) : '') + '</span></span>' +
            '<span class="mono">' + window.TD.money(l.lineTotal) + '</span>' +
          '</div>';
      }).join('');
    }
  }

  /* --- Siparis --------------------------------------------------------- */

  function orderNumber() {
    var d = new Date();
    var stamp = String(d.getFullYear()).slice(2) +
                pad(d.getMonth() + 1) + pad(d.getDate());
    var rand = String(Math.floor(Math.random() * 9000) + 1000);
    return 'TD-' + stamp + '-' + rand;
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function eta() {
    var picked = root.querySelector('input[name="shipping"]:checked');
    var days = picked && picked.value === 'kurye' ? 0 : (val('city') === 'İstanbul' ? 1 : 3);

    var d = new Date();
    d.setDate(d.getDate() + days);

    var months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

    return days === 0
      ? 'Bugün, 20.00\'ye kadar'
      : d.getDate() + ' ' + months[d.getMonth()] + (days === 1 ? ', yarın' : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateStep(1)) { show(1); return; }
    if (!validateStep(2)) { show(2); return; }
    if (window.TD.cart.count() === 0) { guardEmpty(); return; }

    window.TD.write(ORDER_KEY, {
      no: orderNumber(),
      eta: eta(),
      total: grandTotal(),
      address: addressText(),
      lines: orderLines()
    });

    window.TD.cart.clear();
    window.location.href = '/odeme/onay';
  });

  /* --- Yardimci --------------------------------------------------------- */

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) { el.textContent = value; });
  }

  /* --- Ilk cizim -------------------------------------------------------- */

  document.addEventListener('td:cart-changed', function () {
    guardEmpty();
    fillSummary();
    if (current === 3) fillReview();
  });

  guardEmpty();
  fillSummary();
  show(1);
})();
