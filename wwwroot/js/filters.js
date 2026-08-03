/* ===========================================================================
   filters.js — koleksiyon sayfasi
   Filtreler aninda calisir, sayfa yenilenmez. Aktif filtreler kaldirilabilir
   cip olarak listenin ustunde durur.
   =========================================================================== */

(function () {
  'use strict';

  var list = document.querySelector('[data-list]');
  if (!list) return;

  var grid = list.querySelector('[data-grid]');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var chips = list.querySelector('[data-chips]');
  var emptyBox = list.querySelector('[data-empty]');
  var countLine = list.querySelector('[data-count-line]');
  var resultCount = list.querySelector('[data-result-count]');
  var activeCount = list.querySelector('[data-active-count]');
  var panel = document.getElementById('filterPanel');
  var sortSelect = list.querySelector('[data-sort]');

  var diaMin = list.querySelector('[data-dia-min]');
  var diaMax = list.querySelector('[data-dia-max]');
  var priceMin = list.querySelector('[data-price-min]');
  var priceMax = list.querySelector('[data-price-max]');

  var LABELS = { material: 'Malzeme', beads: 'Dane', imame: 'İmame' };

  var bounds = {
    dia: [parseFloat(diaMin.min), parseFloat(diaMax.max)],
    price: [parseFloat(priceMin.min), parseFloat(priceMax.max)]
  };

  /* --- Adres cubugundan gelen on secim ---------------------------------- */

  var preset = list.getAttribute('data-preset-material');
  if (preset) {
    var box = list.querySelector('[data-filter="material"][value="' + preset + '"]');
    if (box) box.checked = true;
  }

  /* --- Okuma ------------------------------------------------------------ */

  function checkedValues(name) {
    return Array.prototype.slice
      .call(list.querySelectorAll('[data-filter="' + name + '"]:checked'))
      .map(function (el) { return el.value; });
  }

  function state() {
    return {
      material: checkedValues('material'),
      beads: checkedValues('beads'),
      imame: checkedValues('imame'),
      dia: [parseFloat(diaMin.value), parseFloat(diaMax.value)],
      price: [parseFloat(priceMin.value), parseFloat(priceMax.value)]
    };
  }

  function matches(card, s) {
    if (s.material.length && s.material.indexOf(card.dataset.material) === -1) return false;
    if (s.beads.length && s.beads.indexOf(card.dataset.beads) === -1) return false;
    if (s.imame.length && s.imame.indexOf(card.dataset.imame) === -1) return false;

    var d = parseFloat(card.dataset.diameter);
    if (d < s.dia[0] || d > s.dia[1]) return false;

    var p = parseFloat(card.dataset.price);
    if (p < s.price[0] || p > s.price[1]) return false;

    return true;
  }

  /* --- Cipler ----------------------------------------------------------- */

  function chipMarkup(label, key, value) {
    return '' +
      '<button class="chip" type="button" data-chip-remove="' + key + '" data-chip-value="' + value + '">' +
        window.TD.escapeHtml(label) +
        '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
          '<path d="m3 3 6 6M9 3 3 9" stroke-linecap="round"/></svg>' +
        '<span class="visually-hidden">filtresini kaldır</span>' +
      '</button>';
  }

  function renderChips(s) {
    var html = [];

    ['material', 'beads', 'imame'].forEach(function (key) {
      s[key].forEach(function (value) {
        var input = list.querySelector('[data-filter="' + key + '"][value="' + value + '"]');
        var text = input ? input.parentNode.querySelector('span').textContent : value;
        html.push(chipMarkup(LABELS[key] + ': ' + text, key, value));
      });
    });

    if (s.dia[0] > bounds.dia[0] || s.dia[1] < bounds.dia[1]) {
      html.push(chipMarkup('Çap: ' + s.dia[0] + '–' + s.dia[1] + ' mm', 'dia', ''));
    }

    if (s.price[0] > bounds.price[0] || s.price[1] < bounds.price[1]) {
      html.push(chipMarkup('Fiyat: ' + window.TD.money(s.price[0]) + ' – ' + window.TD.money(s.price[1]), 'price', ''));
    }

    if (html.length === 0) {
      chips.hidden = true;
      chips.innerHTML = '';
    } else {
      chips.hidden = false;
      chips.innerHTML = html.join('') +
        '<button class="chip chip--clear" type="button" data-filters-clear>Hepsini temizle</button>';
    }

    if (activeCount) {
      activeCount.hidden = html.length === 0;
      activeCount.textContent = String(html.length);
    }
  }

  /* --- Siralama --------------------------------------------------------- */

  function sortCards(mode) {
    var sorted = cards.slice();

    if (mode === 'price-asc') {
      sorted.sort(function (a, b) { return a.dataset.price - b.dataset.price; });
    } else if (mode === 'price-desc') {
      sorted.sort(function (a, b) { return b.dataset.price - a.dataset.price; });
    } else if (mode === 'new') {
      sorted.sort(function (a, b) {
        return (b.dataset.new - a.dataset.new) || (a.dataset.order - b.dataset.order);
      });
    } else {
      sorted.sort(function (a, b) { return a.dataset.order - b.dataset.order; });
    }

    sorted.forEach(function (card) { grid.appendChild(card); });
  }

  /* --- Uygula ----------------------------------------------------------- */

  function apply() {
    var s = state();
    var shown = 0;

    cards.forEach(function (card) {
      var ok = matches(card, s);
      card.hidden = !ok;
      if (ok) shown++;
    });

    renderChips(s);

    if (countLine) countLine.textContent = shown + ' parça';
    if (resultCount) resultCount.textContent = String(shown);

    if (emptyBox) emptyBox.hidden = shown !== 0;
    grid.hidden = shown === 0;
  }

  /* --- Aralik kaydiraclari ---------------------------------------------- */

  function clampRanges() {
    if (parseFloat(diaMin.value) > parseFloat(diaMax.value)) {
      diaMin.value = diaMax.value;
    }
    if (parseFloat(priceMin.value) > parseFloat(priceMax.value)) {
      priceMin.value = priceMax.value;
    }

    list.querySelector('[data-dia-out-min]').textContent = diaMin.value;
    list.querySelector('[data-dia-out-max]').textContent = diaMax.value;
    list.querySelector('[data-price-out-min]').textContent = window.TD.money(parseFloat(priceMin.value));
    list.querySelector('[data-price-out-max]').textContent = window.TD.money(parseFloat(priceMax.value));
  }

  [diaMin, diaMax, priceMin, priceMax].forEach(function (el) {
    el.addEventListener('input', function () {
      clampRanges();
      apply();
    });
  });

  list.querySelectorAll('[data-filter]').forEach(function (el) {
    el.addEventListener('change', apply);
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      sortCards(sortSelect.value);
    });
  }

  /* --- Temizle ve cip kaldirma ------------------------------------------ */

  function clearAll() {
    list.querySelectorAll('[data-filter]').forEach(function (el) { el.checked = false; });
    diaMin.value = bounds.dia[0];
    diaMax.value = bounds.dia[1];
    priceMin.value = bounds.price[0];
    priceMax.value = bounds.price[1];
    clampRanges();
    apply();
  }

  document.addEventListener('click', function (e) {
    var clear = e.target.closest('[data-filters-clear]');
    if (clear) {
      clearAll();
      return;
    }

    var chip = e.target.closest('[data-chip-remove]');
    if (!chip) return;

    var key = chip.getAttribute('data-chip-remove');
    var value = chip.getAttribute('data-chip-value');

    if (key === 'dia') {
      diaMin.value = bounds.dia[0];
      diaMax.value = bounds.dia[1];
    } else if (key === 'price') {
      priceMin.value = bounds.price[0];
      priceMax.value = bounds.price[1];
    } else {
      var input = list.querySelector('[data-filter="' + key + '"][value="' + value + '"]');
      if (input) input.checked = false;
    }

    clampRanges();
    apply();
  });

  /* --- Mobil panel ------------------------------------------------------ */

  var openBtn = list.querySelector('[data-filters-open]');

  if (openBtn && panel) {
    openBtn.addEventListener('click', function () {
      window.TD.openLayer(panel, { scrim: false });
      openBtn.setAttribute('aria-expanded', 'true');
    });

    list.querySelectorAll('[data-filters-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.TD.closeLayer(panel);
        openBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* --- Ilk cizim -------------------------------------------------------- */

  clampRanges();
  apply();
})();
