/* ===========================================================================
   guide.js — "Hangi tesbih bana uygun?" mini akisi
   Her adim tek ekran, geri gidilebilir. Sonucta puanlamaya gore 3 oneri.
   =========================================================================== */

(function () {
  'use strict';

  var root = document.querySelector('[data-guide]');
  if (!root) return;

  var questions = Array.prototype.slice.call(root.querySelectorAll('[data-question]'));
  var result = root.querySelector('[data-guide-result]');
  var grid = root.querySelector('[data-guide-grid]');
  var again = root.querySelector('[data-guide-again]');
  var reason = root.querySelector('[data-guide-reason]');
  var bar = root.querySelector('[data-guide-bar]');
  var indexOut = root.querySelector('[data-guide-index]');

  var TOTAL = questions.length;
  var step = 1;
  var answers = {};

  /* --- Adim gecisi ------------------------------------------------------ */

  function show(n) {
    step = n;

    questions.forEach(function (q) {
      q.hidden = q.getAttribute('data-question') !== String(n);
    });

    if (result) result.hidden = true;
    if (grid) grid.hidden = true;
    if (again) again.hidden = true;

    if (bar) bar.style.width = ((n - 1) / TOTAL * 100) + '%';
    if (indexOut) indexOut.textContent = String(n);

    var active = questions[n - 1];
    if (active) {
      var first = active.querySelector('input');
      if (first) first.focus();
    }
  }

  function nextButton(n) {
    var q = questions[n - 1];
    return q ? q.querySelector('[data-guide-next], [data-guide-finish]') : null;
  }

  root.querySelectorAll('[data-question] input[type="radio"]').forEach(function (input) {
    input.addEventListener('change', function () {
      answers[input.name] = input.value;
      var btn = nextButton(step);
      if (btn) btn.disabled = false;
    });
  });

  root.querySelectorAll('[data-guide-next]').forEach(function (btn) {
    btn.addEventListener('click', function () { show(step + 1); });
  });

  root.querySelectorAll('[data-guide-prev]').forEach(function (btn) {
    btn.addEventListener('click', function () { show(step - 1); });
  });

  /* --- Puanlama --------------------------------------------------------- */

  var WOOD = ['Kuka', 'Zeytin'];
  var LUX = ['Sedef', 'Gumus'];

  function score(p) {
    var s = 0;

    // Kullanim amaci
    if (answers.purpose === 'zikir') {
      s += p.beads === 99 ? 5 : -3;
      s += p.diameter <= 8 ? 2 : 0;
    } else if (answers.purpose === 'daily') {
      s += p.beads === 33 ? 4 : -2;
      s += WOOD.indexOf(p.materialKey) !== -1 ? 2 : 0;
      s += p.price <= 5000 ? 1 : 0;
    } else if (answers.purpose === 'collect') {
      s += p.oneOfAKind ? 6 : 0;
      s += p.price >= 8000 ? 2 : 0;
    } else if (answers.purpose === 'gift') {
      s += p.beads === 33 ? 2 : 0;
      s += LUX.indexOf(p.materialKey) !== -1 ? 2 : 0;
      s += p.isNew ? 1 : 0;
    }

    // El buyuklugu
    var want = answers.hand === 'small' ? 8 : (answers.hand === 'large' ? 12 : 10);
    s += 4 - Math.abs(p.diameter - want);

    // Malzeme
    if (answers.material === 'wood') {
      s += WOOD.indexOf(p.materialKey) !== -1 ? 5 : -4;
    } else if (answers.material === 'lux') {
      s += LUX.indexOf(p.materialKey) !== -1 ? 5 : -4;
    } else if (answers.material && answers.material !== 'any') {
      s += p.materialKey === answers.material ? 6 : -4;
    }

    // Butce
    if (answers.budget) {
      var parts = answers.budget.split('-');
      var lo = parseFloat(parts[0]);
      var hi = parseFloat(parts[1]);
      if (p.price >= lo && p.price <= hi) {
        s += 5;
      } else {
        // Aralik disi ama yakinsa tamamen elenmesin
        var dist = p.price < lo ? (lo - p.price) : (p.price - hi);
        s -= Math.min(8, dist / 1200);
      }
    }

    if (p.stock < 1) s -= 10;

    return s;
  }

  function reasonText() {
    var bits = [];

    if (answers.purpose === 'zikir') bits.push('99\'luk ve ince dane');
    else if (answers.purpose === 'daily') bits.push('günlük taşımaya dayanıklı');
    else if (answers.purpose === 'collect') bits.push('tek parça ve işçilikli');
    else if (answers.purpose === 'gift') bits.push('hediyeye uygun');

    var mm = answers.hand === 'small' ? '8 mm' : (answers.hand === 'large' ? '12 mm' : '10 mm');
    bits.push(mm + ' dane çevresinde');

    if (answers.material === 'wood') bits.push('ahşap');
    else if (answers.material === 'lux') bits.push('sedef ya da gümüş');
    else if (answers.material && answers.material !== 'any') {
      var sample = window.TD.catalog.filter(function (p) { return p.materialKey === answers.material; })[0];
      if (sample) bits.push(sample.material.toLocaleLowerCase('tr-TR'));
    }

    var budgetInput = root.querySelector('input[name="budget"]:checked');
    if (budgetInput) {
      var title = budgetInput.parentNode.querySelector('.choice__title');
      if (title) bits.push(title.textContent.trim() + ' bütçe');
    }

    return 'Aradığınız: ' + bits.join(', ') + '. Sıralama buna göre.';
  }

  function finish() {
    var picks = window.TD.catalog.slice()
      .map(function (p) { return { p: p, s: score(p) }; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 3)
      .map(function (x) { return x.p; });

    questions.forEach(function (q) { q.hidden = true; });

    if (bar) bar.style.width = '100%';
    if (indexOut) indexOut.textContent = '4';

    if (reason) reason.textContent = reasonText();
    if (result) result.hidden = false;

    if (grid) {
      grid.innerHTML = picks.map(window.TD.cardMarkup).join('');
      grid.hidden = false;
    }

    if (again) again.hidden = false;

    document.dispatchEvent(new CustomEvent('td:cards-rendered'));

    var top = result.getBoundingClientRect().top + window.pageYOffset - 100;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  root.querySelectorAll('[data-guide-finish]').forEach(function (btn) {
    btn.addEventListener('click', finish);
  });

  var restart = root.querySelector('[data-guide-restart]');
  if (restart) {
    restart.addEventListener('click', function () {
      answers = {};
      root.querySelectorAll('input[type="radio"]').forEach(function (i) { i.checked = false; });
      root.querySelectorAll('[data-guide-next], [data-guide-finish]').forEach(function (b) { b.disabled = true; });
      show(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  show(1);
})();
