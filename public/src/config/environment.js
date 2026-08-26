export const environment = Object.freeze({
  appName: 'Gwangju Café',
  appVersion: '1.0.0',
  dataMode: window.GWANGJU_FIREBASE_CONFIG ? 'firebase' : 'demo',
  firebaseConfig: window.GWANGJU_FIREBASE_CONFIG || null,
  functionsRegion: window.GWANGJU_FUNCTIONS_REGION || 'asia-southeast1',
  currency: 'PHP',
  locale: 'en-PH',
  lowStockThreshold: 8,
  defaultShippingFee: 50,
  historyLimit: 200,
});
