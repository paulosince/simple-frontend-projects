(function () {
  'use strict';

  // ── Validators ────────────────────────────────────────────────────────────

  function valRequired(v) {
    return v.trim() === '' ? 'Campo obrigatório' : null;
  }

  function valInteger(v) {
    if (v === '') return null;
    const n = Number(v);
    if (isNaN(n) || !Number.isInteger(n)) return 'Digite um número inteiro';
    return null;
  }

  function valFloat(v) {
    if (v === '') return null;
    if (isNaN(parseFloat(v)) || !isFinite(Number(v))) return 'Digite um número válido';
    return null;
  }

  function valMin(v, min) {
    if (v === '') return null;
    if (Number(v) < min) return `Valor mínimo: ${min}`;
    return null;
  }

  function valMax(v, max) {
    if (v === '') return null;
    if (Number(v) > max) return `Valor máximo: ${max}`;
    return null;
  }

  function valDate(v) {
    if (v === '') return null;
    if (isNaN(new Date(v).getTime())) return 'Data inválida';
    return null;
  }

  // ── Build validator list from field data-attributes ───────────────────────

  function buildValidators(field) {
    const type = field.dataset.type;
    const isRequired = field.dataset.required === 'true';
    const min = field.dataset.min !== undefined ? Number(field.dataset.min) : null;
    const max = field.dataset.max !== undefined ? Number(field.dataset.max) : null;
    const fns = [];

    if (isRequired) fns.push(v => valRequired(v));

    if (type === 'integer') {
      fns.push(v => valInteger(v));
      if (min !== null) fns.push(v => valMin(v, min));
      if (max !== null) fns.push(v => valMax(v, max));
    }

    if (type === 'float') {
      fns.push(v => valFloat(v));
      if (min !== null) fns.push(v => valMin(v, min));
      if (max !== null) fns.push(v => valMax(v, max));
    }

    if (type === 'date') {
      fns.push(v => valDate(v));
    }

    return fns;
  }

  // ── Per-field logic ───────────────────────────────────────────────────────

  function runValidation(field, input, validators) {
    let error = null;
    for (const fn of validators) {
      error = fn(input.value);
      if (error) break;
    }

    const errorEl = field.querySelector('.field-error');
    if (errorEl) errorEl.textContent = error || '';

    field.classList.toggle('is-error', !!error);
    input.setAttribute('aria-invalid', error ? 'true' : 'false');
    return !error;
  }

  function updateHasValue(field, input) {
    field.classList.toggle('has-value', input.value !== '');
  }

  function updateCounter(field, input) {
    const el = field.querySelector('.field-counter');
    if (!el) return;
    const max = input.maxLength;
    if (!max || max < 0) return;
    const len = input.value.length;
    el.textContent = `${len} / ${max}`;
    if (len >= max)            el.dataset.warn = 'full';
    else if (len >= max * 0.8) el.dataset.warn = 'near';
    else                       delete el.dataset.warn;
  }

  function initField(field) {
    if (field.dataset.type === 'boolean') return;

    const input = field.querySelector('.field-input');
    if (!input) return;

    const validators = buildValidators(field);
    let touched = false;

    updateHasValue(field, input);
    updateCounter(field, input);

    function onChange() {
      updateHasValue(field, input);
      updateCounter(field, input);
      if (touched) runValidation(field, input, validators);
    }

    function onBlur() {
      touched = true;
      updateHasValue(field, input);
      runValidation(field, input, validators);
    }

    input.addEventListener('input', onChange);
    input.addEventListener('change', onChange);
    input.addEventListener('blur', onBlur);

    field._validate = function () {
      touched = true;
      return runValidation(field, input, validators);
    };
  }

  // ── Form submit ───────────────────────────────────────────────────────────

  function initForm(form) {
    const btn = form.querySelector('.btn-submit');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      let allValid = true;
      let firstInvalid = null;

      form.querySelectorAll('.field').forEach(function (field) {
        if (!field._validate) return;
        const valid = field._validate();
        if (!valid && !firstInvalid) firstInvalid = field.querySelector('.field-input');
        if (!valid) allValid = false;
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      btn.textContent = 'Salvo!';
      btn.classList.add('is-success');
      btn.disabled = true;

      setTimeout(function () {
        btn.textContent = 'Salvar registro';
        btn.classList.remove('is-success');
        btn.disabled = false;
      }, 2500);
    });
  }

  // ── Boot ──────────────────────────────────────────────────────────────────

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.field').forEach(initField);
    const form = document.getElementById('demo-form');
    if (form) initForm(form);
  });

})();
