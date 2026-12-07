/**
 * MIRELLE – Form validation
 * Pure validator functions (return an error string, or '' when valid)
 * plus a small helper that wires rules to a form and renders the errors.
 *
 * Markup contract: each input sits inside `.field`; an optional
 * `.field__error` element is created automatically when missing.
 */
window.Mirelle = window.Mirelle || {};

Mirelle.Validators = (function () {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const rules = {
    required: (msg) => (v) => (String(v).trim() ? '' : msg),
    email: (msg = 'Please enter a valid email address.') => (v) => (EMAIL_RE.test(String(v).trim()) ? '' : msg),
    minLength: (n, msg) => (v) => (String(v).trim().length >= n ? '' : msg || `Please enter at least ${n} characters.`),
    password: (msg = 'Use at least 8 characters, including a letter and a number.') => (v) =>
      (v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) ? '' : msg),
    matches: (otherName, msg) => (v, values) => (v === values[otherName] ? '' : msg || 'Fields do not match.')
  };

  /** Run several validators in order, returning the first error. */
  function chain(...fns) {
    return (v, values) => {
      for (const fn of fns) {
        const err = fn(v, values);
        if (err) return err;
      }
      return '';
    };
  }

  function errorEl(field, input) {
    let el = field.querySelector('.field__error');
    if (!el) {
      el = document.createElement('p');
      el.className = 'field__error';
      field.appendChild(el);
    }
    if (!el.id) el.id = `${input.id || input.name}-error`;
    return el;
  }

  function setError(input, message) {
    const field = input.closest('.field') || input.parentElement;
    const el = errorEl(field, input);
    el.textContent = message;
    field.classList.toggle('has-error', !!message);
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (message) input.setAttribute('aria-describedby', el.id);
    else input.removeAttribute('aria-describedby');
  }

  function values(form) {
    const out = {};
    new FormData(form).forEach((v, k) => { out[k] = typeof v === 'string' ? v : ''; });
    // checkboxes not checked are absent from FormData
    form.querySelectorAll('input[type="checkbox"]').forEach((cb) => { out[cb.name] = cb.checked; });
    return out;
  }

  /**
   * Attach validation to a form.
   * @param {HTMLFormElement} form
   * @param {Object<string, Function>} schema  field name -> validator(value, allValues)
   * @param {Function} onValid  called with (values) when the form is valid
   */
  function attach(form, schema, onValid) {
    form.setAttribute('novalidate', '');
    let submitted = false;

    function validateField(name) {
      const input = form.elements[name];
      if (!input) return true;
      const vals = values(form);
      const err = schema[name](vals[name], vals);
      setError(input, err);
      return !err;
    }

    Object.keys(schema).forEach((name) => {
      const input = form.elements[name];
      if (!input) return;
      input.addEventListener('blur', () => { if (input.value !== '' || submitted) validateField(name); });
      input.addEventListener('input', () => {
        const field = input.closest('.field');
        if (submitted || (field && field.classList.contains('has-error'))) validateField(name);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitted = true;
      const results = Object.keys(schema).map((n) => validateField(n));
      if (results.every(Boolean)) {
        onValid(values(form));
      } else {
        const firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
      }
    });

    return {
      reset() {
        submitted = false;
        form.reset();
        Object.keys(schema).forEach((n) => form.elements[n] && setError(form.elements[n], ''));
      },
      setFieldError(name, message) { if (form.elements[name]) setError(form.elements[name], message); }
    };
  }

  return { rules, chain, attach, setError, values };
})();
