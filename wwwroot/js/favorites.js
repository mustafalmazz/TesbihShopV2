/* ===========================================================================
   favorites.js — kalp ikonu, sayac ve favoriler sayfasi
   =========================================================================== */

(function () {
  'use strict';

  var KEY = 'td.favorites';

  var ids = window.TD.read(KEY, []);
  if (!Array.isArray(ids)) ids = [];

  function has(id) {
    return ids.indexOf(id) !== -1;
  }

  function save() {
    window.TD.write(KEY, ids);
    paint();
    renderPage();
  }

  function toggle(id) {
    var p = window.TD.product(id);

    if (has(id)) {
      ids = ids.filter(function (x) { return x !== id; });
      save();
      window.TD.toast((p ? p.name : 'Ürün') + ' favorilerden çıkarıldı.', {
        action: 'Geri al',
        onAction: function () {
          ids.push(id);
          save();
        }
      });
    } else {
      ids.push(id);
      save();
      window.TD.toast((p ? p.name : 'Ürün') + ' favorilere eklendi.', { tone: 'ok' });
    }
  }

  /* --- Ikonlarin durumu ------------------------------------------------- */

  function paint() {
    document.querySelectorAll('[data-fav-count]').forEach(function (el) {
      el.setAttribute('data-count', String(ids.length));
      el.textContent = String(ids.length);
    });

    document.querySelectorAll('[data-fav-toggle]').forEach(function (btn) {
      var id = parseInt(btn.getAttribute('data-fav-toggle'), 10);
      var on = has(id);
      var p = window.TD.product(id);
      var name = p ? p.name : 'Ürün';

      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', name + (on ? ' — favorilerden çıkar' : ' — favorilere ekle'));
    });
  }

  /* --- Favoriler sayfasi ------------------------------------------------ */

  var grid = document.querySelector('[data-fav-grid]');
  var empty = document.querySelector('[data-fav-empty]');
  var countLabel = document.querySelector('[data-fav-total]');

  function renderPage() {
    if (!grid) return;

    var items = ids.map(function (id) { return window.TD.product(id); })
                   .filter(function (p) { return !!p; });

    if (countLabel) {
      countLabel.textContent = items.length === 0
        ? 'Henüz parça yok'
        : items.length + ' parça';
    }

    if (items.length === 0) {
      grid.innerHTML = '';
      grid.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }

    grid.hidden = false;
    if (empty) empty.hidden = true;
    grid.innerHTML = items.map(window.TD.cardMarkup).join('');
    paint();
  }

  /* --- Olaylar ---------------------------------------------------------- */

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-fav-toggle]');
    if (!btn) return;
    e.preventDefault();
    toggle(parseInt(btn.getAttribute('data-fav-toggle'), 10));
  });

  // Rehber gibi sonradan kart basan sayfalar bu olayi tetikliyor
  document.addEventListener('td:cards-rendered', paint);

  window.TD.favorites = {
    ids: function () { return ids.slice(); },
    has: has
  };

  paint();
  renderPage();
})();
