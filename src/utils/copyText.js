// Clipboard copy helper with execCommand fallback for restricted browsers and WebViews.
// Returns true when text was copied via either Clipboard API or textarea fallback.
// Emits only strictly allowlisted error names or fixed codes via console.warn.

const ALLOWED_ERROR_NAMES = new Set([
  'NotAllowedError',
  'SecurityError',
  'AbortError',
  'TypeError',
  'RangeError',
  'InvalidStateError',
  'DOMException',
]);

function safeErrorCode(error, emptyFallback = 'UnknownError') {
  if (!error) return emptyFallback;
  const name = typeof error === 'object' && typeof error.name === 'string' ? error.name : '';
  return ALLOWED_ERROR_NAMES.has(name) ? name : 'UnknownError';
}

export function selectNodeText(node, env = {}) {
  const win = env.window ?? (typeof window !== 'undefined' ? window : null);
  const doc = env.document ?? (typeof document !== 'undefined' ? document : null);
  if (!node || !win || !doc || typeof doc.createRange !== 'function' || typeof win.getSelection !== 'function') {
    return false;
  }
  try {
    const range = doc.createRange();
    range.selectNodeContents(node);
    const selection = win.getSelection();
    if (!selection) return false;
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  } catch (error) {
    const logger = env.console ?? (typeof console !== 'undefined' ? console : null);
    logger?.warn?.(`[vettalon] COPY_SELECT_FAILED (${safeErrorCode(error)})`);
    return false;
  }
}

export async function copyText(text, env = {}) {
  const value = String(text ?? '');
  const nav = env.navigator ?? (typeof navigator !== 'undefined' ? navigator : null);
  const doc = env.document ?? (typeof document !== 'undefined' ? document : null);
  const logger = env.console ?? (typeof console !== 'undefined' ? console : null);

  let clipboardError = null;
  if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
    try {
      await nav.clipboard.writeText(value);
      return true;
    } catch (error) {
      clipboardError = error;
    }
  }

  if (!doc || typeof doc.createElement !== 'function' || typeof doc.execCommand !== 'function' || !doc.body) {
    logger?.warn?.(`[vettalon] COPY_FALLBACK_UNAVAILABLE (${safeErrorCode(clipboardError, 'NoDomApi')})`);
    return false;
  }

  const textarea = doc.createElement('textarea');
  textarea.value = value;
  textarea.className = 'copy-fallback-textarea';
  textarea.setAttribute?.('readonly', '');
  textarea.setAttribute?.('aria-hidden', 'true');
  if (textarea.style) {
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
  }

  const previousActive = doc.activeElement ?? null;
  doc.body.appendChild(textarea);

  let copied = false;
  let execError = null;
  try {
    textarea.focus?.();
    textarea.select?.();
    textarea.setSelectionRange?.(0, value.length);
    copied = Boolean(doc.execCommand('copy'));
  } catch (error) {
    execError = error;
    copied = false;
  } finally {
    if (typeof textarea.remove === 'function') {
      textarea.remove();
    } else if (textarea.parentNode && typeof textarea.parentNode.removeChild === 'function') {
      textarea.parentNode.removeChild(textarea);
    }
    if (previousActive && typeof previousActive.focus === 'function') {
      try {
        previousActive.focus();
      } catch (focusError) {
        logger?.warn?.(`[vettalon] COPY_FOCUS_RESTORE_FAILED (${safeErrorCode(focusError)})`);
      }
    }
  }

  if (!copied) {
    logger?.warn?.(`[vettalon] COPY_FAILED (${safeErrorCode(execError || clipboardError, 'ExecCommandFalse')})`);
  }
  return copied;
}
