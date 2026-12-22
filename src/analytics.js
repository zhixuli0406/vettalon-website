// Cookieless Plausible Analytics event helper.
// No-op during SSR or when the analytics script is blocked by the user.

export function trackEvent(name, props) {
  if (typeof window === 'undefined' || typeof window.plausible !== 'function') {
    return;
  }
  try {
    window.plausible(name, props ? { props } : undefined);
  } catch {
    // Analytics must never interrupt user actions.
  }
}
