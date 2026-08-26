const bus = new EventTarget();
export const events = {
  on(type, listener) { bus.addEventListener(type, listener); return () => bus.removeEventListener(type, listener); },
  emit(type, detail = {}) { bus.dispatchEvent(new CustomEvent(type, { detail })); },
};
