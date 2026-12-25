// Cookieless, in-memory-only blog reading metrics for Vettalon articles.
// Loaded as a same-origin static script under strict CSP (no inline script).
// Active only on /blog/<slug>/ and /en/blog/<slug>/ routes when pathname matches
// the mounted <article data-blog-slug data-blog-lang> element.

(function () {
  var PRODUCT_ID = 'vettalon';
  var READ_50_MS = 30000;
  var READ_90_MS = 45000;
  var ENGAGED_2M_MS = 120000;
  var PENDING_DOM_TIMEOUT_MS = 5000;

  const ALLOWED_CTA_TARGETS = new Set(['github', 'rules', 'download', 'editions']);
  const ALLOWED_ERROR_NAMES = new Set([
    'NotAllowedError',
    'SecurityError',
    'AbortError',
    'TypeError',
    'RangeError',
    'InvalidStateError',
    'DOMException',
  ]);

  var activeSession = null;
  var suspendedSession = null;
  var pendingDomObserver = null;
  var pendingDomTimer = null;

  function now() {
    if (window.performance && typeof window.performance.now === 'function') {
      return window.performance.now();
    }
    return Date.now();
  }

  function parseBlogArticleRoute(pathname) {
    if (typeof pathname !== 'string') return null;
    var enMatch = pathname.match(/^\/en\/blog\/([a-z0-9-]+)\/?$/);
    if (enMatch) {
      return { slug: enMatch[1], lang: 'en' };
    }
    var zhMatch = pathname.match(/^\/blog\/([a-z0-9-]+)\/?$/);
    if (zhMatch) {
      return { slug: zhMatch[1], lang: 'zh-TW' };
    }
    return null;
  }

  function findMatchingArticle(route) {
    if (!route) return null;
    var articleEl = document.querySelector('article[data-blog-slug]');
    if (!articleEl) return null;
    var domSlug = articleEl.getAttribute('data-blog-slug');
    var domLang = articleEl.getAttribute('data-blog-lang');
    if (domSlug !== route.slug || domLang !== route.lang) {
      return null;
    }
    return articleEl;
  }

  function clearPendingDomWatch() {
    if (pendingDomObserver) {
      pendingDomObserver.disconnect();
      pendingDomObserver = null;
    }
    if (pendingDomTimer !== null) {
      window.clearTimeout(pendingDomTimer);
      pendingDomTimer = null;
    }
  }

  function safeErrorCode(error) {
    var name = error && typeof error === 'object' && typeof error.name === 'string' ? error.name : '';
    return ALLOWED_ERROR_NAMES.has(name) ? name : 'UnknownError';
  }

  function emitEvent(name, props) {
    if (typeof window.plausible !== 'function') return;
    try {
      window.plausible(name, { props: props });
    } catch (error) {
      // Analytics must never interrupt reading or navigation, and logs only a controlled code.
      if (typeof console !== 'undefined' && typeof console.warn === 'function') {
        console.warn('[vettalon] BLOG_ANALYTICS_FAILED (' + name + ': ' + safeErrorCode(error) + ')');
      }
    }
  }

  function flushVisibleMs(session) {
    if (!session || session.visibleSince === null) return;
    session.accumulatedMs += Math.max(0, now() - session.visibleSince);
    session.visibleSince = null;
  }

  function getActiveMs(session) {
    if (!session) return 0;
    var liveDelta = session.visibleSince !== null ? Math.max(0, now() - session.visibleSince) : 0;
    return session.accumulatedMs + liveDelta;
  }

  function destroySession(options) {
    var preserveSuspended = Boolean(options && options.preserveSuspended);
    clearPendingDomWatch();
    if (!preserveSuspended) {
      suspendedSession = null;
    }
    if (!activeSession) return;

    flushVisibleMs(activeSession);
    if (activeSession.intervalId !== null) {
      window.clearInterval(activeSession.intervalId);
    }
    if (activeSession.observer) {
      activeSession.observer.disconnect();
    }
    window.removeEventListener('scroll', activeSession.onScroll);
    window.removeEventListener('resize', activeSession.onScroll);
    document.removeEventListener('visibilitychange', activeSession.onVisibility);
    if (activeSession.articleEl) {
      activeSession.articleEl.removeEventListener('click', activeSession.onClick);
    }
    activeSession = null;
  }

  function isSessionAligned(session) {
    if (!session || activeSession !== session) return false;
    var route = parseBlogArticleRoute(window.location ? window.location.pathname : '');
    if (!route || route.slug !== session.slug || route.lang !== session.lang) {
      destroySession();
      return false;
    }
    var el = session.articleEl;
    if (!el || el.isConnected === false) {
      destroySession();
      return false;
    }
    if (el.getAttribute('data-blog-slug') !== route.slug || el.getAttribute('data-blog-lang') !== route.lang) {
      destroySession();
      return false;
    }
    return true;
  }

  function startSession(route, articleEl, restored) {
    destroySession({ preserveSuspended: true });
    suspendedSession = null;

    var sentinelEl = articleEl.querySelector('[data-blog-sentinel="90"]');
    var state = {
      slug: route.slug,
      lang: route.lang,
      accumulatedMs: restored ? restored.accumulatedMs : 0,
      visibleSince: document.visibilityState === 'visible' ? now() : null,
      reached50: restored ? restored.reached50 : false,
      reached90: restored ? restored.reached90 : false,
      sent50: restored ? restored.sent50 : false,
      sent90: restored ? restored.sent90 : false,
      sent2m: restored ? restored.sent2m : false,
      articleEl: articleEl,
      intervalId: null,
      observer: null,
      onScroll: null,
      onVisibility: null,
      onClick: null,
    };

    function baseProps() {
      return {
        slug: state.slug,
        lang: state.lang,
        product: PRODUCT_ID,
      };
    }

    function checkDepth() {
      if (document.visibilityState !== 'visible') return;
      if (!isSessionAligned(state)) return;

      // Measure 50% scroll depth against the <article> element itself.
      var rect = articleEl.getBoundingClientRect();
      var scrollY = window.scrollY || window.pageYOffset || 0;
      var viewportH = window.innerHeight || document.documentElement.clientHeight || 0;
      var articleTop = rect.top + scrollY;
      var articleHeight = Math.max(rect.height, 1);
      var depth = (scrollY + viewportH - articleTop) / articleHeight;
      if (depth >= 0.5) {
        state.reached50 = true;
      }

      // Measure 90% depth via the pre-footer article sentinel.
      if (!state.reached90 && sentinelEl) {
        var sRect = sentinelEl.getBoundingClientRect();
        if (sRect.top <= viewportH) {
          state.reached90 = true;
          if (state.observer) {
            state.observer.disconnect();
            state.observer = null;
          }
        }
      }
    }

    function evaluateThresholds() {
      if (document.visibilityState !== 'visible') return;
      if (!isSessionAligned(state)) return;

      var activeMs = getActiveMs(state);
      if (!state.sent50 && state.reached50 && activeMs >= READ_50_MS) {
        state.sent50 = true;
        emitEvent('blog_read_50', baseProps());
      }
      if (!state.sent90 && state.reached90 && activeMs >= READ_90_MS) {
        state.sent90 = true;
        emitEvent('blog_read_90', baseProps());
      }
      if (!state.sent2m && activeMs >= ENGAGED_2M_MS) {
        state.sent2m = true;
        emitEvent('blog_engaged_2m', baseProps());
      }
    }

    state.onScroll = function () {
      if (document.visibilityState !== 'visible') return;
      if (!isSessionAligned(state)) return;
      checkDepth();
      evaluateThresholds();
    };

    state.onVisibility = function () {
      if (!isSessionAligned(state)) return;
      if (document.visibilityState !== 'visible') {
        flushVisibleMs(state);
        return;
      }
      if (state.visibleSince === null) {
        state.visibleSince = now();
      }
      checkDepth();
      evaluateThresholds();
    };

    state.onClick = function (event) {
      if (!isSessionAligned(state)) return;
      var targetNode = event.target;
      var ctaEl =
        targetNode && typeof targetNode.closest === 'function'
          ? targetNode.closest('a[data-blog-cta], button[data-blog-cta]')
          : null;
      if (!ctaEl || !articleEl.contains(ctaEl)) return;
      var target = ctaEl.getAttribute('data-blog-cta');
      if (typeof target !== 'string' || !ALLOWED_CTA_TARGETS.has(target)) return;
      var props = baseProps();
      props.target = target;
      emitEvent('blog_cta_click', props);
    };

    if (!state.reached90 && sentinelEl && typeof window.IntersectionObserver === 'function') {
      state.observer = new window.IntersectionObserver(
        function (entries) {
          if (document.visibilityState !== 'visible') return;
          if (!isSessionAligned(state)) return;
          for (var i = 0; i < entries.length; i += 1) {
            var entry = entries[i];
            if (
              entry.isIntersecting ||
              (entry.boundingClientRect && entry.boundingClientRect.top <= (window.innerHeight || 0))
            ) {
              state.reached90 = true;
              if (state.observer) {
                state.observer.disconnect();
                state.observer = null;
              }
              evaluateThresholds();
              break;
            }
          }
        },
        { threshold: 0 },
      );
      state.observer.observe(sentinelEl);
    }

    window.addEventListener('scroll', state.onScroll, { passive: true });
    window.addEventListener('resize', state.onScroll, { passive: true });
    document.addEventListener('visibilitychange', state.onVisibility);
    articleEl.addEventListener('click', state.onClick);

    state.intervalId = window.setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      if (!isSessionAligned(state)) return;
      checkDepth();
      evaluateThresholds();
    }, 1000);

    activeSession = state;
    if (document.visibilityState === 'visible') {
      checkDepth();
      evaluateThresholds();
    }
  }

  function watchForMatchingArticle(expectedRoute) {
    clearPendingDomWatch();
    if (typeof window.MutationObserver !== 'function') return;
    var rootNode = document.body || document.documentElement;
    if (!rootNode) return;

    pendingDomObserver = new window.MutationObserver(function () {
      var currentRoute = parseBlogArticleRoute(window.location ? window.location.pathname : '');
      if (!currentRoute || currentRoute.slug !== expectedRoute.slug || currentRoute.lang !== expectedRoute.lang) {
        clearPendingDomWatch();
        return;
      }
      var matched = findMatchingArticle(currentRoute);
      if (matched) {
        clearPendingDomWatch();
        sync();
      }
    });
    pendingDomObserver.observe(rootNode, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-blog-slug', 'data-blog-lang'],
    });
    pendingDomTimer = window.setTimeout(clearPendingDomWatch, PENDING_DOM_TIMEOUT_MS);
  }

  function sync() {
    var route = parseBlogArticleRoute(window.location ? window.location.pathname : '');
    if (!route) {
      destroySession();
      return;
    }

    var articleEl = findMatchingArticle(route);
    if (!articleEl) {
      // Pathname and DOM slug do not match; teardown immediately and wait for matching DOM.
      destroySession();
      watchForMatchingArticle(route);
      return;
    }

    clearPendingDomWatch();
    if (
      activeSession &&
      activeSession.slug === route.slug &&
      activeSession.lang === route.lang &&
      activeSession.articleEl === articleEl
    ) {
      return;
    }

    var restored =
      suspendedSession &&
      suspendedSession.slug === route.slug &&
      suspendedSession.lang === route.lang
        ? suspendedSession
        : null;
    startSession(route, articleEl, restored);
  }

  function handleRouteTransition() {
    var route = parseBlogArticleRoute(window.location ? window.location.pathname : '');
    if (
      activeSession &&
      (!route || route.slug !== activeSession.slug || route.lang !== activeSession.lang)
    ) {
      destroySession();
    }
    sync();
  }

  function handlePageHide() {
    if (!activeSession) {
      clearPendingDomWatch();
      return;
    }
    flushVisibleMs(activeSession);
    suspendedSession = {
      slug: activeSession.slug,
      lang: activeSession.lang,
      accumulatedMs: activeSession.accumulatedMs,
      reached50: activeSession.reached50,
      reached90: activeSession.reached90,
      sent50: activeSession.sent50,
      sent90: activeSession.sent90,
      sent2m: activeSession.sent2m,
    };
    destroySession({ preserveSuspended: true });
  }

  function handlePageShow(event) {
    if ((event && event.persisted) || !activeSession) {
      sync();
    }
  }

  function patchHistoryMethod(methodName) {
    if (!window.history || typeof window.history[methodName] !== 'function') return;
    var original = window.history[methodName];
    if (original.__vettalonBlogMetricsWrapped) return;
    var wrapped = function () {
      var result = original.apply(this, arguments);
      handleRouteTransition();
      return result;
    };
    wrapped.__vettalonBlogMetricsWrapped = true;
    window.history[methodName] = wrapped;
  }

  function getState() {
    if (!activeSession) return null;
    var activeMs = getActiveMs(activeSession);
    return {
      slug: activeSession.slug,
      lang: activeSession.lang,
      activeMs: activeMs,
      activeSeconds: Math.floor(activeMs / 1000),
      reached50: activeSession.reached50,
      reached90: activeSession.reached90,
      sent50: activeSession.sent50,
      sent90: activeSession.sent90,
      sent2m: activeSession.sent2m,
    };
  }

  patchHistoryMethod('pushState');
  patchHistoryMethod('replaceState');

  window.__vettalonBlogMetrics = {
    sync: sync,
    destroy: destroySession,
    getState: getState,
    parseBlogArticleRoute: parseBlogArticleRoute,
  };

  window.addEventListener('popstate', handleRouteTransition);
  window.addEventListener('vettalon:locationchange', handleRouteTransition);
  window.addEventListener('vettalon:blog-mount', sync);
  window.addEventListener('vettalon:blog-unmount', function () {
    destroySession();
  });
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('pageshow', handlePageShow);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sync);
  } else {
    sync();
  }
})();
