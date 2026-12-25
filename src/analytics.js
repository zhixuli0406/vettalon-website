// Cookieless Plausible Analytics event helper.
// No-op during SSR or when the analytics script is blocked by the user.
// Never interrupts user actions, and logs only strictly allowlisted error names via console.warn.

const ALLOWED_ERROR_NAMES = new Set([
  'NotAllowedError',
  'SecurityError',
  'AbortError',
  'TypeError',
  'RangeError',
  'InvalidStateError',
  'DOMException',
]);

function safeErrorCode(error) {
  const name = error && typeof error === 'object' && typeof error.name === 'string' ? error.name : '';
  return ALLOWED_ERROR_NAMES.has(name) ? name : 'UnknownError';
}

export function trackEvent(name, props) {
  if (typeof window === 'undefined' || typeof window.plausible !== 'function') {
    return false;
  }
  try {
    window.plausible(name, props ? { props } : undefined);
    return true;
  } catch (error) {
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn(`[vettalon] ANALYTICS_TRACK_FAILED (${name}: ${safeErrorCode(error)})`);
    }
    return false;
  }
}
