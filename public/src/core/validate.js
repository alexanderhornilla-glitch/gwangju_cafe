const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phMobileRe = /^(?:\+63|0)9\d{9}$/;

export const validators = {
  required(value, label = 'This field') { return String(value ?? '').trim() ? '' : `${label} is required.`; },
  email(value) { return emailRe.test(String(value || '').trim()) ? '' : 'Enter a valid email address.'; },
  password(value) {
    const s = String(value || '');
    if (s.length < 8) return 'Use at least 8 characters.';
    if (!/[A-Z]/.test(s) || !/[a-z]/.test(s) || !/\d/.test(s)) return 'Include uppercase, lowercase, and a number.';
    return '';
  },
  phone(value) {
    const s = String(value || '').replace(/[\s-]/g,'');
    return phMobileRe.test(s) ? '' : 'Use a Philippine mobile number, e.g. 09171234567.';
  },
  positiveNumber(value, label='Value') { return Number(value) > 0 ? '' : `${label} must be greater than 0.`; },
  nonNegativeNumber(value, label='Value') { return Number(value) >= 0 ? '' : `${label} cannot be negative.`; },
};

export function validateForm(form, rules) {
  let ok = true;
  for (const [name, checks] of Object.entries(rules)) {
    const field = form.elements[name];
    if (!field) continue;
    const value = field.value;
    const error = (Array.isArray(checks) ? checks : [checks]).map(fn => fn(value)).find(Boolean) || '';
    const errorEl = form.querySelector(`[data-error-for="${name}"]`);
    field.setAttribute('aria-invalid', error ? 'true' : 'false');
    if (errorEl) errorEl.textContent = error;
    if (error) ok = false;
  }
  return ok;
}
