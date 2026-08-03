/* ===========================================================================
   search.js — header'da acilan arama katmani, yazdikca sonuc
   =========================================================================== */

(function () {
  'use strict';

  var overlay = document.getElementById('searchOverlay');
  var input = document.getElementById('searchInput');
  var results = document.getElementById('searchResults');
  var hint = document.querySelector('[data-search-hint]');

  if (!overlay || !input || !results) return;

  /** Turkce buyuk/kucuk harf farkini yok sayan normalizasyon. */
  function norm(s) {
    return String(s)
      .toLocaleLowerCase('tr-TR')
      .replace(/[ıi̇]/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .trim();
  }

  function match(p, q) {
    var hay = norm([p.name, p.material, p.story, p.master, p.sku, p.beads + ' dane'].join(' '));
    return q.split(/\s+/).every(function (part) { return hay.indexOf(part) !== -1; });
  }

  function itemMarkup(p) {
    return '' +
      '<a class="search__item" href="/urun/' + p.slug + '" role="option">' +
        window.TD.mediaMarkup(p.image, { alt: '', w: 56, h: 56, name: p.imageName }) +
        '<span>' +
          '<span class="search__item-name">' + window.TD.escapeHtml(p.name) + '</span>' +
          '<span class="mono muted" style="display:block">' + p.material + ' · ' + p.specLine + '</span>' +
        '</span>' +
        '<span class="search__item-price">' + p.priceText + '</span>' +
      '</a>';
  }

  var timer = null;

  function run() {
    var raw = input.value.trim();

    if (raw.length === 0) {
      results.innerHTML = '';
      if (hint) {
        hint.hidden = false;
        hint.textContent = 'Malzeme, dane sayısı ya da ürün adı yazın.';
      }
      return;
    }

    var q = norm(raw);
    var found = window.TD.catalog.filter(function (p) { return match(p, q); });

    if (found.length === 0) {
      results.innerHTML = '';
      if (hint) {
        hint.hidden = false;
        hint.textContent = '“' + raw + '” için sonuç yok. Malzeme adıyla deneyin: kehribar, oltu taşı, kuka, sedef.';
      }
      return;
    }

    if (hint) {
      hint.hidden = false;
      hint.textContent = found.length + ' parça bulundu.';
    }
    results.innerHTML = found.slice(0, 10).map(itemMarkup).join('');
  }

  input.addEventListener('input', function () {
    window.clearTimeout(timer);
    timer = window.setTimeout(run, 120);
  });

  document.querySelectorAll('[data-search-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.TD.openLayer(overlay, { scrim: false, focus: input });
    });
  });

  document.querySelectorAll('[data-search-close]').forEach(function (btn) {
    btn.addEventListener('click', function () { window.TD.closeLayer(overlay); });
  });

  // "/" kisayolu — yazi alanindayken devreye girmez
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    e.preventDefault();
    window.TD.openLayer(overlay, { scrim: false, focus: input });
  });
})();
