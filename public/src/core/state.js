import { events } from './events.js';

const initial = {
  route: '#/home',
  session: null,
  profile: null,
  cart: [],
  cartLoading: false,
  notifications: [],
  theme: localStorage.getItem('gwangju_theme') || 'light',
};

let state = structuredClone(initial);

export const store = {
  get() { return state; },
  set(patch) {
    state = { ...state, ...patch };
    events.emit('state:changed', { state, patch });
    return state;
  },
  resetSession() {
    state = { ...state, session: null, profile: null, cart: [], notifications: [] };
    events.emit('state:changed', { state, patch: { session: null, profile: null, cart: [] } });
  },
};
