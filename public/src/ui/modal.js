const escape = (value='') => String(value)
  .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'",'&#039;');
export function openModal({ title, body, footer = '', onMount, closeOnBackdrop = true }) {
  const root = document.getElementById('modal-root');
  const backdrop = document.createElement('div'); backdrop.className = 'modal-backdrop';
  const safeTitle = escape(title);
  backdrop.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-label="${safeTitle}"><header class="modal-header"><div><h2>${safeTitle}</h2></div><button class="btn btn-ghost btn-sm" type="button" data-modal-close>Close</button></header><div class="modal-body">${body}</div>${footer ? `<footer class="modal-footer">${footer}</footer>` : ''}</section>`;
  root.appendChild(backdrop); const modal = backdrop.querySelector('.modal'); const previous = document.activeElement;
  const close = () => { backdrop.remove(); if (previous?.focus) previous.focus(); };
  backdrop.querySelector('[data-modal-close]')?.addEventListener('click', close);
  if (closeOnBackdrop) backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
  const keyHandler = e => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', keyHandler); } };
  document.addEventListener('keydown', keyHandler); onMount?.({ backdrop, modal, close }); requestAnimationFrame(() => modal.querySelector('input,select,textarea,button')?.focus()); return { close, backdrop, modal };
}
export function confirmModal({ title='Confirm action', message, confirmText='Confirm', danger=false }) {
  return new Promise(resolve => { openModal({ title, body: `<p>${escape(message)}</p>`, footer: `<button class="btn btn-secondary" data-confirm-cancel>Cancel</button><button class="btn ${danger ? 'btn-danger':'btn-primary'}" data-confirm-ok>${escape(confirmText)}</button>`, onMount: ({ modal: el, close }) => { el.querySelector('[data-confirm-cancel]').onclick = () => { close(); resolve(false); }; el.querySelector('[data-confirm-ok]').onclick = () => { close(); resolve(true); }; } }); });
}
