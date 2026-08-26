import { store } from './state.js';

const routes = new Map();
let fallback = null;

export function registerRoute(path, handler, meta = {}) { routes.set(path, { handler, meta }); }
export function setFallback(handler) { fallback = handler; }
export function navigate(path, { replace = false } = {}) {
  const target = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
  if (replace) history.replaceState(null, '', target); else location.hash = target;
  if (location.hash === target) resolveRoute();
}
export function currentPath() { return (location.hash || '#/home').split('?')[0]; }
export function queryParams() {
  const [, q = ''] = (location.hash || '').split('?');
  return new URLSearchParams(q);
}
export async function resolveRoute() {
  const path = currentPath();
  store.set({ route: path });
  const route = routes.get(path);
  if (route) return route.handler({ path, meta: route.meta, query: queryParams() });
  if (fallback) return fallback({ path });
}
export function startRouter() {
  window.addEventListener('hashchange', resolveRoute);
  if (!location.hash) history.replaceState(null, '', '#/home');
  return resolveRoute();
}
