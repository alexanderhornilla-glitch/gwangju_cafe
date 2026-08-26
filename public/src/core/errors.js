export function friendlyError(error, fallback = 'Something went wrong. Please try again.') {
  const code = error?.code || '';
  const map = {
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/email-already-in-use': 'An account already uses that email.',
    'auth/weak-password': 'Please use a stronger password.',
    'auth/too-many-requests': 'Too many attempts. Please wait and try again.',
    'permission-denied': 'You do not have permission to perform that action.',
    'functions/failed-precondition': error?.message || 'This action cannot be completed right now.',
    'functions/resource-exhausted': error?.message || 'Not enough stock is available.',
    'functions/unauthenticated': 'Please sign in again.',
  };
  return map[code] || (error?.safeMessage || fallback);
}
