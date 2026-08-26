export function toast(message, type='info', timeout=3400) {
  const root = document.getElementById('toast-root'); if (!root) return;
  const el = document.createElement('div'); el.className = `toast toast-${type}`;
  const text = document.createElement('p'); text.textContent = String(message); el.appendChild(text); root.appendChild(el);
  window.setTimeout(() => el.remove(), timeout);
}
