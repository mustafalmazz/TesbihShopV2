/* ===========================================================================
   contact.js — iletisim formu dogrulamasi (demo, gonderim yok)
   =========================================================================== */

(function () {
  'use strict';

  var form = document.querySelector('[data-contact-form]');
  if (!form) return;

  var RULES = {
    name: function (v) { return v.trim().split(/\s+/).filter(Boolean).length >= 2; },
    phone: function (v) { return /^[1-9][0-9]{9}$/.test(v.replace(/\s+/g, '')); },
    message: function (v) { return v.trim().length >= 20; }
  };

  function check(input, showError) {
    var rule = RULES[input.getAttribute('data-validate')];
    if (!rule) return true;

    var ok = rule(input.value);
    var field = input.closest('.field');

    if (field) {
      field.classList.toggle('is-invalid', !ok && showError);
      input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    }

    return ok;
  }

  form.querySelectorAll('[data-validate]').forEach(function (input) {
    input.addEventListener('blur', function () { check(input, true); });
    input.addEventListener('input', function () {
      var field = input.closest('.field');
      if (field && field.classList.contains('is-invalid')) check(input, true);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var inputs = Array.prototype.slice.call(form.querySelectorAll('[data-validate]'));
    var firstBad = null;

    inputs.forEach(function (input) {
      if (!check(input, true) && !firstBad) firstBad = input;
    });

    if (firstBad) {
      firstBad.focus();
      window.TD.toast('Eksik ya da hatalı alan var. İşaretli yerleri düzeltin.');
      return;
    }

    form.reset();
    inputs.forEach(function (input) {
      var field = input.closest('.field');
      if (field) field.classList.remove('is-invalid');
    });

    window.TD.toast('Mesajınız alındı sayılsın — bu bir demo, gönderim yapılmadı.', { tone: 'ok', timeout: 7000 });
  });
})();
