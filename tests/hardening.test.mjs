import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { copyText, selectNodeText } from '../src/utils/copyText.js';
import { trackEvent } from '../src/analytics.js';
import { legal } from '../src/legal.js';
import { downloadCopy } from '../src/download-copy.js';
import { content } from '../src/i18n.js';

function parseCspDirectives(csp) {
  const map = new Map();
  for (const part of csp.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [directive, ...tokens] = trimmed.split(/\s+/);
    map.set(directive, tokens);
  }
  return map;
}

test('copyText uses navigator.clipboard first, falls back to textarea + execCommand, and warns instead of silently swallowing total failure', async () => {
  // 1. Primary path: Clipboard API succeeds without warnings.
  let written = null;
  const warnings = [];
  const fakeConsole = { warn: (...args) => warnings.push(args) };
  const okPrimary = await copyText('npm i -g vettalon@0.16.0', {
    navigator: {
      clipboard: {
        async writeText(val) {
          written = val;
        },
      },
    },
    document: null,
    console: fakeConsole,
  });
  assert.equal(okPrimary, true);
  assert.equal(written, 'npm i -g vettalon@0.16.0');
  assert.equal(warnings.length, 0);

  // 2. Fallback path: Clipboard API rejects (e.g., restricted WebView).
  let appendedNode = null;
  let removed = false;
  let selected = false;
  let selectionRange = null;
  let execCmd = null;
  let focusRestored = false;
  const previousActive = { focus() { focusRestored = true; } };
  const fakeDoc = {
    activeElement: previousActive,
    body: {
      appendChild(node) {
        appendedNode = node;
      },
    },
    createElement(tag) {
      assert.equal(tag, 'textarea');
      return {
        value: '',
        className: '',
        style: {},
        attrs: {},
        setAttribute(k, v) {
          this.attrs[k] = v;
        },
        focus() {},
        select() {
          selected = true;
        },
        setSelectionRange(start, end) {
          selectionRange = [start, end];
        },
        remove() {
          removed = true;
        },
      };
    },
    execCommand(cmd) {
      execCmd = cmd;
      return true;
    },
  };

  const okFallback = await copyText('vettalon deps-check .', {
    navigator: {
      clipboard: {
        async writeText() {
          throw new Error('NotAllowedError');
        },
      },
    },
    document: fakeDoc,
    console: fakeConsole,
  });
  assert.equal(okFallback, true);
  assert.equal(appendedNode.value, 'vettalon deps-check .');
  assert.equal(appendedNode.className, 'copy-fallback-textarea');
  assert.equal(appendedNode.attrs.readonly, '');
  assert.equal(selected, true);
  assert.deepEqual(selectionRange, [0, 'vettalon deps-check .'.length]);
  assert.equal(execCmd, 'copy');
  assert.equal(removed, true);
  assert.equal(focusRestored, true);

  // 3. Both paths fail cleanly, return false, and emit a controlled code warning (never raw error object/message).
  const okFail = await copyText('vettalon', {
    navigator: {
      clipboard: {
        async writeText() {
          const err = new Error('SENSITIVE_RAW_MESSAGE_SHOULD_NOT_APPEAR');
          err.name = 'NotAllowedError';
          throw err;
        },
      },
    },
    document: {
      body: { appendChild() {} },
      createElement: () => ({ style: {}, remove() {} }),
      execCommand: () => false,
    },
    console: fakeConsole,
  });
  assert.equal(okFail, false);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].length, 1, 'copyText warning must log a single controlled string argument');
  assert.equal(typeof warnings[0][0], 'string');
  assert.match(warnings[0][0], /COPY_FAILED \(NotAllowedError\)/);
  assert.doesNotMatch(warnings[0][0], /SENSITIVE_RAW_MESSAGE_SHOULD_NOT_APPEAR/);

  // 3b. Arbitrary or synthetic error.name not in strict allowlist must map to UnknownError.
  const okSyntheticFail = await copyText('vettalon', {
    navigator: {
      clipboard: {
        async writeText() {
          const err = new Error('raw');
          err.name = 'SyntheticMaliciousName_XYZ';
          throw err;
        },
      },
    },
    document: {
      body: { appendChild() {} },
      createElement: () => ({ style: {}, remove() {} }),
      execCommand: () => false,
    },
    console: fakeConsole,
  });
  assert.equal(okSyntheticFail, false);
  assert.equal(warnings.length, 2);
  assert.equal(warnings[1].length, 1);
  assert.match(warnings[1][0], /COPY_FAILED \(UnknownError\)/);
  assert.doesNotMatch(warnings[1][0], /SyntheticMaliciousName_XYZ/);

  // 4. selectNodeText helper selects node contents cleanly.
  let selectedNode = null;
  const addedRanges = [];
  const okSelect = selectNodeText({ id: 'code-el' }, {
    window: {
      getSelection: () => ({
        removeAllRanges() {},
        addRange(r) { addedRanges.push(r); },
      }),
    },
    document: {
      createRange: () => ({
        selectNodeContents(node) { selectedNode = node; },
      }),
    },
    console: fakeConsole,
  });
  assert.equal(okSelect, true);
  assert.deepEqual(selectedNode, { id: 'code-el' });
  assert.equal(addedRanges.length, 1);
});

test('trackEvent and blog-metrics never interrupt UI on analytics failure and enforce strict error.name allowlist', async () => {
  const prevWindow = globalThis.window;
  const prevWarn = console.warn;
  const warned = [];
  try {
    console.warn = (...args) => warned.push(args);
    globalThis.window = {
      plausible() {
        const err = new TypeError('SENSITIVE_ANALYTICS_RAW_DETAIL');
        throw err;
      },
    };
    const ok = trackEvent('cli_copy_install', { source: 'hero' });
    assert.equal(ok, false);
    assert.equal(warned.length, 1);
    assert.equal(warned[0].length, 1, 'trackEvent warning must log a single controlled string argument');
    assert.equal(typeof warned[0][0], 'string');
    assert.match(warned[0][0], /ANALYTICS_TRACK_FAILED \(cli_copy_install: TypeError\)/);
    assert.doesNotMatch(warned[0][0], /SENSITIVE_ANALYTICS_RAW_DETAIL/);

    // Synthetic/arbitrary error.name must map to UnknownError rather than echoing back.
    globalThis.window = {
      plausible() {
        const err = new Error('raw');
        err.name = 'InjectedAnalyticsToken_123';
        throw err;
      },
    };
    const okSynthetic = trackEvent('cli_copy_audit', { source: 'hero' });
    assert.equal(okSynthetic, false);
    assert.equal(warned.length, 2);
    assert.equal(warned[1].length, 1);
    assert.match(warned[1][0], /ANALYTICS_TRACK_FAILED \(cli_copy_audit: UnknownError\)/);
    assert.doesNotMatch(warned[1][0], /InjectedAnalyticsToken_123/);
  } finally {
    globalThis.window = prevWindow;
    console.warn = prevWarn;
  }

  // Verify blog-metrics.js uses strict ALLOWED_ERROR_NAMES Set and maps synthetic error.name to UnknownError at runtime.
  const blogMetricsSrc = await readFile('public/assets/js/blog-metrics.js', 'utf8');
  assert.match(blogMetricsSrc, /const ALLOWED_ERROR_NAMES = new Set\(/);
  assert.match(blogMetricsSrc, /BLOG_ANALYTICS_FAILED/);
  assert.doesNotMatch(blogMetricsSrc, /console\.warn\([^)]*,\s*error\)/);

  const blogWarned = [];
  let clickHandler = null;
  const ctaEl = {
    getAttribute(attr) {
      return attr === 'data-blog-cta' ? 'rules' : null;
    },
  };
  const articleEl = {
    isConnected: true,
    getAttribute(attr) {
      if (attr === 'data-blog-slug') return 'test-slug';
      if (attr === 'data-blog-lang') return 'zh-TW';
      return null;
    },
    querySelector() { return null; },
    getBoundingClientRect() { return { top: 0, height: 1000 }; },
    contains(node) { return node === ctaEl; },
    addEventListener(type, fn) { if (type === 'click') clickHandler = fn; },
    removeEventListener() {},
  };
  const mockWindow = {
    location: { pathname: '/blog/test-slug/' },
    innerHeight: 800,
    scrollY: 0,
    performance: { now: () => 1000 },
    history: { pushState() {}, replaceState() {} },
    addEventListener() {},
    removeEventListener() {},
    setInterval() { return 1; },
    clearInterval() {},
    setTimeout() { return 1; },
    clearTimeout() {},
    plausible() {
      const err = new Error('raw blog detail');
      err.name = 'SyntheticBlogLeak_999';
      throw err;
    },
  };
  const mockDocument = {
    readyState: 'complete',
    visibilityState: 'visible',
    documentElement: { clientHeight: 800 },
    querySelector(sel) { return sel === 'article[data-blog-slug]' ? articleEl : null; },
    addEventListener() {},
    removeEventListener() {},
  };
  vm.runInNewContext(blogMetricsSrc, {
    window: mockWindow,
    document: mockDocument,
    console: { warn: (...args) => blogWarned.push(args) },
  });
  assert.equal(typeof clickHandler, 'function', 'blog-metrics.js should attach click handler on matching article');
  clickHandler({ target: { closest: () => ctaEl } });
  assert.equal(blogWarned.length, 1);
  assert.equal(blogWarned[0].length, 1);
  assert.match(blogWarned[0][0], /BLOG_ANALYTICS_FAILED \(blog_cta_click: UnknownError\)/);
  assert.doesNotMatch(blogWarned[0][0], /SyntheticBlogLeak_999/);
  assert.doesNotMatch(blogWarned[0][0], /raw blog detail/);
});

test('all copy UI components route through copyText, show explicit failure feedback, and keep existing 13 Plausible events backward-compatible', async () => {
  for (const file of [
    'src/components/Hero.jsx',
    'src/components/OpticalRadar.jsx',
    'src/components/RulesPage.jsx',
    'src/components/BlogArticlePage.jsx',
    'src/components/BlogRichText.jsx',
  ]) {
    const src = await readFile(file, 'utf8');
    assert.match(src, /copyText/, `${file} must use shared copyText helper`);
    assert.match(src, /selectNodeText/, `${file} must assist manual selection on copy failure`);
    assert.match(src, /Copy failed/, `${file} must display explicit failure message when copy fails`);
    assert.match(src, /role="status" aria-live="polite"/, `${file} must announce copy failures accessibly`);
    assert.doesNotMatch(src, /navigator\.clipboard\.writeText/, `${file} must not call navigator.clipboard.writeText directly`);
  }

  const radarSrc = await readFile('src/components/OpticalRadar.jsx', 'utf8');
  assert.match(radarSrc, /await copyText\(TOOLCHAIN_DEMO\.installCommand\)/);
  assert.match(radarSrc, /trackEvent\('cli_copy_install', \{ source: 'hero', locale \}\)/);
  assert.doesNotMatch(radarSrc, /['"]cta_copy_install['"]/);
  const heroSrc = await readFile('src/components/Hero.jsx', 'utf8');
  assert.match(heroSrc, /await copyText\(TOOLCHAIN_DEMO\.auditCommand\)/);
  assert.match(heroSrc, /trackEvent\('cli_copy_audit', \{ source: 'hero', locale \}\)/);

  const rulesSrc = await readFile('src/components/RulesPage.jsx', 'utf8');
  assert.match(
    rulesSrc,
    /handleCopy\('audit-cmd', 'vettalon toolchain audit --scope project', 'cli_copy_audit', \{ source: 'rules' \}/,
  );
  assert.match(
    rulesSrc,
    /handleCopy\('deps-cmd', 'vettalon deps-check \.', 'cli_copy_deps_check', \{ source: 'rules_deps_check', locale \}/,
  );
  // cli_copy_audit must appear only once in RulesPage.jsx (on toolchain audit, never on deps-check).
  assert.equal((rulesSrc.match(/'cli_copy_audit'/g) || []).length, 1);
  // Rule card copy-link failure must render selectable fallback URL block and auto-select it.
  assert.match(rulesSrc, /rule-card__copy-fallback/);
  assert.match(rulesSrc, /rule-card__copy-fallback-url/);
  assert.match(rulesSrc, /ruleFallbackRef/);

  const blogArticleSrc = await readFile('src/components/BlogArticlePage.jsx', 'utf8');
  assert.doesNotMatch(
    blogArticleSrc,
    /'cli_copy_install'/,
    'BlogArticlePage must not contaminate Hero cli_copy_install aggregate bucket',
  );
  assert.match(
    blogArticleSrc,
    /trackEvent\('blog_cli_copy_install', \{ source: 'blog_cta', locale, slug: post\.slug \}\)/,
  );
});

function stripNginxComments(source) {
  let out = '';
  let quote = null;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < source.length) {
        out += source[i + 1];
        i += 1;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      if (i < source.length) out += '\n';
      continue;
    }
    out += ch;
  }
  return out;
}

function assertNginxSecurityConfig(source) {
  const active = stripNginxComments(source);
  const serverMatch = active.match(/\bserver\s*\{([\s\S]*)\}\s*$/);
  assert.ok(serverMatch, 'nginx.conf must declare a server block');
  // Strip location blocks to verify active directives declared directly at the server level.
  const serverLevelOnly = serverMatch[1].replace(/location\s+[^{]+\{[^}]*\}/g, '');

  assert.match(serverLevelOnly, /\babsolute_redirect\s+off;/, 'nginx.conf must set absolute_redirect off at server level');
  assert.doesNotMatch(serverLevelOnly, /\babsolute_redirect\s+on;/, 'nginx.conf must not enable absolute_redirect on at server level');
  assert.doesNotMatch(
    serverLevelOnly,
    /\badd_header_inherit\b/,
    'nginx.conf must not override default add_header_inherit behavior at server level',
  );
  assert.doesNotMatch(active, /\badd_header_inherit\s+off\b/, 'nginx.conf must never disable add_header_inherit');
  assert.match(serverLevelOnly, /add_header\s+Strict-Transport-Security\s+"max-age=31536000"\s+always;/);
  assert.match(serverLevelOnly, /add_header\s+X-Frame-Options\s+"SAMEORIGIN"\s+always;/);
  assert.match(serverLevelOnly, /add_header\s+X-Content-Type-Options\s+"nosniff"\s+always;/);
  assert.match(serverLevelOnly, /add_header\s+Referrer-Policy\s+"strict-origin-when-cross-origin"\s+always;/);
  assert.match(serverLevelOnly, /add_header\s+Permissions-Policy\s+"camera=\(\), microphone=\(\), geolocation=\(\)"\s+always;/);
  assert.doesNotMatch(active, /X-XSS-Protection/i);

  const cspMatch = serverLevelOnly.match(/add_header\s+Content-Security-Policy\s+"([^"]+)"\s+always;/);
  assert.ok(cspMatch, 'nginx.conf must declare Content-Security-Policy at server level');
  const csp = cspMatch[1];
  assert.doesNotMatch(csp, /'unsafe-inline'/i, 'CSP must not allow unsafe-inline');
  assert.doesNotMatch(csp, /'unsafe-eval'/i, 'CSP must not allow unsafe-eval');

  const directives = parseCspDirectives(csp);
  assert.deepEqual(directives.get('default-src'), ["'self'"]);
  assert.deepEqual(directives.get('script-src'), ["'self'", 'https://plausible.io']);
  assert.deepEqual(directives.get('style-src'), ["'self'"]);
  assert.deepEqual(directives.get('font-src'), ["'self'"]);
  assert.deepEqual(directives.get('img-src'), ["'self'", 'data:']);
  assert.deepEqual(directives.get('connect-src'), ["'self'", 'https://plausible.io']);
  assert.deepEqual(directives.get('base-uri'), ["'self'"]);
  assert.deepEqual(directives.get('form-action'), ["'self'"]);
  assert.deepEqual(directives.get('object-src'), ["'none'"]);
  assert.deepEqual(directives.get('frame-ancestors'), ["'self'"]);

  // Exact 301 redirects use a strict whole-block allowlist so no extra directive
  // (such as add_header_inherit off, add_header, or absolute_redirect) can disable inheritance.
  const expectedRedirects = [
    ['/security', '/support/'],
    ['/security/', '/support/'],
    ['/en/security', '/en/support/'],
    ['/en/security/', '/en/support/'],
    ['/security.txt', '/.well-known/security.txt'],
  ];
  for (const [fromPath, toPath] of expectedRedirects) {
    const escapedFrom = fromPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = [...active.matchAll(new RegExp(`location\\s*=\\s*${escapedFrom}\\s*\\{([^}]*)\\}`, 'g'))];
    assert.equal(matches.length, 1, `nginx.conf must define exactly one exact redirect location for ${fromPath}`);
    const normalizedBody = matches[0][1].trim().replace(/\s+/g, ' ');
    assert.equal(
      normalizedBody,
      `return 301 ${toPath};`,
      `${fromPath} redirect must contain only "return 301 ${toPath};" to strictly inherit server headers and absolute_redirect off`,
    );
  }
}

test('nginx.conf enforces server-level security headers, absolute_redirect off, strict CSP without unsafe-inline or unsafe-eval, and redirects /security paths to /support/', async () => {
  const nginx = await readFile('nginx.conf', 'utf8');
  assertNginxSecurityConfig(nginx);
});

test('nginx security validator strips comments quote-awarely and rejects commented-out directives or redirect overrides', async () => {
  // Quote-aware comment stripping preserves # inside single/double quotes and strips unquoted comments (including apostrophes).
  const sample = [
    "# don't match commented directive",
    'add_header X-Hash "a#b" \'c#d\'; # trailing comment',
    'add_header X-Esc "quote \\" # still inside"; # outside',
  ].join('\n');
  assert.equal(
    stripNginxComments(sample),
    '\nadd_header X-Hash "a#b" \'c#d\'; \nadd_header X-Esc "quote \\" # still inside"; ',
  );

  const nginx = await readFile('nginx.conf', 'utf8');

  // Commenting out absolute_redirect off; must fail validation.
  const commentedRedirect = nginx.replace('absolute_redirect off;', '# absolute_redirect off;');
  assert.notEqual(commentedRedirect, nginx);
  assert.throws(() => assertNginxSecurityConfig(commentedRedirect), /absolute_redirect off/);

  // Disabling or overriding add_header_inherit at server level must fail validation.
  const serverInheritOff = nginx.replace(
    'absolute_redirect off;',
    'absolute_redirect off;\n    add_header_inherit off;',
  );
  assert.throws(() => assertNginxSecurityConfig(serverInheritOff), /add_header_inherit/);

  const serverInheritMerge = nginx.replace(
    'absolute_redirect off;',
    'absolute_redirect off;\n    add_header_inherit merge;',
  );
  assert.throws(() => assertNginxSecurityConfig(serverInheritMerge), /add_header_inherit/);

  // Commenting out HSTS or CSP must fail validation.
  const commentedHsts = nginx.replace('add_header Strict-Transport-Security', '# add_header Strict-Transport-Security');
  assert.throws(() => assertNginxSecurityConfig(commentedHsts), /Strict-Transport-Security/);

  const commentedCsp = nginx.replace('add_header Content-Security-Policy', '# add_header Content-Security-Policy');
  assert.throws(() => assertNginxSecurityConfig(commentedCsp), /Content-Security-Policy/);

  // Adding add_header_inherit off; to any of the five exact 301 redirect locations must fail validation.
  for (const [fromPath, toPath] of [
    ['/security', '/support/'],
    ['/security/', '/support/'],
    ['/en/security', '/en/support/'],
    ['/en/security/', '/en/support/'],
    ['/security.txt', '/.well-known/security.txt'],
  ]) {
    const targetBlock = `location = ${fromPath} {\n        return 301 ${toPath};`;
    assert.ok(nginx.includes(targetBlock), `expected block for ${fromPath}`);
    const mutated = nginx.replace(
      targetBlock,
      `location = ${fromPath} {\n        add_header_inherit off;\n        return 301 ${toPath};`,
    );
    assert.throws(() => assertNginxSecurityConfig(mutated), /add_header_inherit|must contain only/);
  }

  // Overriding absolute_redirect or add_header inside a /security/ redirect location must fail validation.
  const overriddenRedirect = nginx.replace(
    'location = /security/ {\n        return 301 /support/;',
    'location = /security/ {\n        absolute_redirect on;\n        return 301 /support/;',
  );
  assert.throws(() => assertNginxSecurityConfig(overriddenRedirect), /must contain only/);

  const overriddenHeader = nginx.replace(
    'location = /security/ {\n        return 301 /support/;',
    'location = /security/ {\n        add_header X-Custom "1";\n        return 301 /support/;',
  );
  assert.throws(() => assertNginxSecurityConfig(overriddenHeader), /must contain only/);
});

test('Dockerfile uses multi-stage build from source, includes docs/feature-map.md in build stage, and ignore files preserve it', async () => {
  const dockerfile = await readFile('Dockerfile', 'utf8');
  assert.match(dockerfile, /FROM\s+node:(22|24)[^\n]*\s+AS\s+build/i);
  assert.match(dockerfile, /npm ci/);
  assert.match(dockerfile, /COPY\s+docs\/feature-map\.md\s+\.\/docs\/feature-map\.md/);
  assert.match(dockerfile, /npm run check/);
  assert.ok(
    dockerfile.indexOf('COPY docs/feature-map.md ./docs/feature-map.md') < dockerfile.indexOf('npm run check'),
    'Dockerfile must copy docs/feature-map.md before running npm run check',
  );
  assert.match(dockerfile, /COPY\s+--from=build\s+\/app\/dist\/\s+\/usr\/share\/nginx\/html\//);
  assert.doesNotMatch(dockerfile, /^COPY\s+dist\//m, 'Dockerfile must never copy host dist/ directly');

  const dockerignore = await readFile('.dockerignore', 'utf8');
  for (const entry of ['node_modules', 'dist', '.git']) {
    assert.match(dockerignore, new RegExp(`^${entry.replace('.', '\\.')}/?$`, 'm'), `.dockerignore must exclude ${entry}`);
  }
  assert.doesNotMatch(dockerignore, /^docs\/?$/m, '.dockerignore must not exclude entire docs directory without traversal');
  assert.match(dockerignore, /^docs\/\*$/m, '.dockerignore must exclude other docs/* files');
  assert.match(dockerignore, /^!docs\/feature-map\.md$/m, '.dockerignore must re-include !docs/feature-map.md');

  const gcloudignore = await readFile('.gcloudignore', 'utf8');
  assert.match(gcloudignore, /^dist\/?$/m, '.gcloudignore must exclude dist/');
  assert.doesNotMatch(gcloudignore, /^src\/?$/m, '.gcloudignore must NOT exclude src/ for multi-stage Cloud Run builds');
  assert.doesNotMatch(gcloudignore, /^docs\/?$/m, '.gcloudignore must not exclude entire docs/ directory without traversal');
  assert.match(gcloudignore, /^docs\/\*$/m, '.gcloudignore must exclude other docs/* files');
  assert.match(gcloudignore, /^!docs\/feature-map\.md$/m, '.gcloudignore must re-include !docs/feature-map.md');
});

test('plausible-init.js explicitly disables auto-capture options while preserving custom event queue', async () => {
  for (const file of ['public/plausible-init.js', 'dist/plausible-init.js']) {
    const src = await readFile(file, 'utf8');
    const mockWindow = {};
    vm.runInNewContext(src, { window: mockWindow });
    assert.equal(typeof mockWindow.plausible, 'function', file);
    assert.deepEqual(JSON.parse(JSON.stringify(mockWindow.plausible.o)), {
      formSubmissions: false,
      fileDownloads: false,
      outboundLinks: false,
    });
    mockWindow.plausible('cli_copy_install', { props: { source: 'hero' } });
    assert.equal(mockWindow.plausible.q.length, 1);
  }
});

test('legal, privacy, download, and FAQ copy include accurate legal A-area disclosures without B-area or unverified claims', async () => {
  const forbiddenBArea = /offline-license-clock\.json|anti-rollback|Founding 10|louis\.li@dudustudio\.monster|30 天離線快取|30-day offline grace cache|Ed25519/i;
  const stripTags = (html) => html.replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');

  for (const locale of ['zh', 'en']) {
    const privacyText = JSON.stringify(legal[locale].privacy);
    const privacySec1 = JSON.stringify(legal[locale].privacy.sections[0]);
    const productParas = legal[locale].privacy.sections[1].p;
    const licenseParas = legal[locale].privacy.sections[2].p;
    const privacySec4 = JSON.stringify(legal[locale].privacy.sections[3]);

    assert.equal(productParas.length, 7, `${locale} privacy section 2 should separate each data-flow path into its own paragraph`);
    assert.match(
      privacySec1,
      locale === 'zh' ? /統一編號：94139082/ : /Taiwan Business Tax ID: 94139082/,
      `${locale} privacy section 1 missing formatted tax ID`,
    );

    // Paragraph 0: deterministic offline commands and scoped Docker container execution phase with asset/prep/LLM exceptions.
    const [pOffline, pOnline, pByok, pJev, pMalIndex, pHunt, pUpdater] = productParas;
    assert.match(pOffline, /toolchain audit/, `${locale} offline para missing toolchain audit`);
    assert.match(pOffline, /toolchain pin/, `${locale} offline para missing toolchain pin`);
    assert.match(pOffline, /deps-check/, `${locale} offline para missing deps-check`);
    assert.match(pOffline, /vettalon\.policy\.toml/, `${locale} offline para missing vettalon.policy.toml`);
    assert.match(pOffline, /VerifiedGate/, `${locale} offline para missing VerifiedGate`);
    assert.match(
      pOffline,
      locale === 'zh' ? /容器執行階段/ : /container execution phase/,
      `${locale} offline para must scope Docker offline claim to container execution phase`,
    );
    assert.match(
      pOffline,
      locale === 'zh' ? /備妥容器映像與相依資產/ : /container images and dependencies are prepared locally/,
      `${locale} offline para must state pre-prepared local assets condition`,
    );
    assert.match(
      pOffline,
      locale === 'zh' ? /Node 目標於相依準備階段可能連線 npm/ : /Node targets may contact npm during dependency preparation/,
      `${locale} offline para must disclose Node/npm dependency preparation exception`,
    );
    assert.match(
      pOffline,
      locale === 'zh' ? /選配驗證流程可能先將選取程式碼與上下文傳送至使用者設定之模型/ : /optional verification flows combined with scanning may first send selected code and context to user-configured models/,
      `${locale} offline para must disclose optional model-call exception`,
    );

    // Paragraph 1: opt-in --online (deps-check / toolchain audit) with config-identifiable private registry/scope exclusion.
    assert.match(pOnline, /deps-check --online/, `${locale} --online para missing deps-check --online`);
    assert.match(pOnline, /toolchain audit --online/, `${locale} --online para missing toolchain audit --online`);
    assert.match(pOnline, /DC004/, `${locale} --online para missing DC004`);
    assert.match(pOnline, /DC005/, `${locale} --online para missing DC005`);
    assert.match(pOnline, /MC008/, `${locale} --online para missing MC008`);
    assert.match(pOnline, /registry\.npmjs\.org/, `${locale} --online para missing npm registry`);
    assert.match(pOnline, /pypi\.org/, `${locale} --online para missing PyPI`);
    assert.match(pOnline, /crates\.io/, `${locale} --online para missing crates.io`);
    assert.match(pOnline, /api\.osv\.dev/, `${locale} --online para missing api.osv.dev`);
    assert.match(
      pOnline,
      locale === 'zh' ? /依設定排除可辨識之私有登錄處與排除 scope/ : /excluding private registries and excluded scopes identifiable from your configuration/,
      `${locale} --online para must bound private-scope exclusion to config-identifiable registries/scopes`,
    );

    // Paragraph 2 & 3: BYOK LLM and --rank jev.
    assert.match(pByok, /BYOK/, `${locale} BYOK para missing BYOK`);
    assert.match(pByok, /Ollama/, `${locale} BYOK para missing Ollama`);
    assert.match(pJev, /--rank jev/, `${locale} Jev para missing --rank jev`);
    assert.match(pJev, /TypeSafe AI, Inc\./, `${locale} Jev para missing TypeSafe AI, Inc.`);
    assert.match(pJev, /https:\/\/api\.typesafe\.ai/, `${locale} Jev para missing api.typesafe.ai`);

    // Paragraph 4: mal-index update (OSV GCS zip by default + --from-file offline).
    assert.match(pMalIndex, /mal-index update/, `${locale} mal-index para missing mal-index update`);
    assert.match(
      pMalIndex,
      /osv-vulnerabilities\.storage\.googleapis\.com\/<ecosystem>\/all\.zip/,
      `${locale} mal-index para missing default OSV all.zip endpoint`,
    );
    assert.match(pMalIndex, /--from-file/, `${locale} mal-index para missing --from-file offline option`);

    // Paragraph 5: hunt (public registries + OSV + third-party package source sent to configured AI model during deep review; no private-scope guarantee).
    assert.match(pHunt, /`hunt`/, `${locale} hunt para missing hunt`);
    assert.match(pHunt, /crates\.io/, `${locale} hunt para missing crates.io`);
    assert.match(pHunt, /registry\.npmjs\.org/, `${locale} hunt para missing registry.npmjs.org`);
    assert.match(pHunt, /pypi\.org/, `${locale} hunt para missing pypi.org`);
    assert.match(pHunt, /proxy\.golang\.org/, `${locale} hunt para missing proxy.golang.org`);
    assert.match(pHunt, /api\.osv\.dev/, `${locale} hunt para missing api.osv.dev`);
    assert.match(
      pHunt,
      locale === 'zh' ? /第三方套件之原始碼與上下文傳送至使用者選用之 AI 模型/ : /sends that third-party package source code and context to the AI model you configure/,
      `${locale} hunt para must disclose sending third-party package source/context to configured AI model`,
    );
    assert.match(
      pHunt,
      locale === 'zh' ? /不提供私有 scope 排除保證/ : /does not carry a private-scope exclusion guarantee/,
      `${locale} hunt para must explicitly disclaim --online private-scope guarantee`,
    );

    // Paragraph 6: Desktop 0.8.1 updater defaults and user-triggered checks.
    assert.match(
      pUpdater,
      locale === 'zh' ? /Desktop 0\.8\.1）的自動更新檢查預設關閉/ : /Automatic update checks are off by default in Desktop 0\.8\.1/,
      `${locale} updater para must state that automatic checks are off by default`,
    );
    assert.match(
      pUpdater,
      locale === 'zh' ? /於支援內建更新的平台，只有在使用者明確啟用自動檢查或主動要求手動檢查時，App 才會透過 HTTPS/ : /On platforms supporting in-app updates, the app checks for updates over HTTPS.*only if you explicitly enable automatic checks or request a manual check/,
      `${locale} updater para must state when HTTPS checks can run on supported platforms`,
    );
    assert.match(
      pUpdater,
      /https:\/\/github\.com\/zhixuli0406\/vettalon-releases\/releases\/latest\/download\/latest\.json/,
      `${locale} updater para missing pinned latest.json endpoint`,
    );
    assert.match(pUpdater, /release-assets\.githubusercontent\.com/, `${locale} updater para missing release-assets endpoint`);
    assert.match(
      pUpdater,
      locale === 'zh' ? /下載更新套件後，再以 Minisign 驗證該更新套件及其簽署版本/ : /After downloading an update package from `release-assets\.githubusercontent\.com`, Minisign verifies the downloaded update package and its signed version/,
      `${locale} updater para must state Minisign verifies downloaded update package and its signed version (not latest.json)`,
    );
    assert.doesNotMatch(
      pUpdater,
      /Minisign 簽章版本資訊|Minisign-signed version metadata/,
      `${locale} updater para must not imply latest.json metadata itself is Minisign-verified`,
    );
    assert.match(
      pUpdater,
      locale === 'zh' ? /安裝前一律徵求使用者確認/ : /always asks before installation/,
      `${locale} updater para missing install confirmation`,
    );
    assert.match(
      pUpdater,
      locale === 'zh' ? /離線／氣隙模式不會發出任何對外更新檢查請求/ : /In offline or air-gapped mode, the app makes no outbound update checks/,
      `${locale} updater para must state that offline or air-gapped mode blocks outbound update checks`,
    );

    // Section 3: Polar activate/validate/deactivate + ~/.vettalon local cache.
    const licenseText = JSON.stringify(licenseParas);
    assert.match(licenseText, /api\.polar\.sh\/v1\/customer-portal\/license-keys\/activate/, `${locale} privacy missing Polar activate endpoint`);
    assert.match(licenseText, /validate/, `${locale} privacy missing Polar validate operation`);
    assert.match(licenseText, /deactivate/, `${locale} privacy missing Polar deactivate operation`);
    assert.match(licenseText, /activation ID/i, `${locale} privacy missing activation ID disclosure`);
    assert.match(licenseText, /~\/\.vettalon/, `${locale} privacy missing ~/.vettalon cache path`);
    assert.doesNotMatch(privacyText, forbiddenBArea, `${locale} privacy must not contain B-area or unverified claims`);

    // Section 4: Plausible + cookieless blog-metrics.js.
    assert.match(privacySec4, /Plausible Analytics/, `${locale} privacy section 4 missing Plausible Analytics`);
    assert.match(privacySec4, /blog-metrics\.js/, `${locale} privacy section 4 missing blog-metrics.js disclosure`);
    assert.match(privacySec4, /blog_read_50/, `${locale} privacy section 4 missing blog_read_50`);
    assert.match(privacySec4, /blog_read_90/, `${locale} privacy section 4 missing blog_read_90`);
    assert.match(privacySec4, /blog_engaged_2m/, `${locale} privacy section 4 missing blog_engaged_2m`);
    assert.match(privacySec4, /blog_cta_click/, `${locale} privacy section 4 missing blog_cta_click`);
    assert.match(
      privacySec4,
      locale === 'zh' ? /閱讀深度與停留時間彙總事件/ : /aggregated reading-depth and dwell-time events/,
      `${locale} privacy section 4 missing reading-depth and dwell-time disclosure`,
    );
    assert.match(
      privacySec4,
      locale === 'zh' ? /不跨站追蹤、不使用廣告 Cookie/ : /without cross-site tracking or advertising cookies/,
      `${locale} privacy section 4 missing no-tracking / no-ad-cookie disclosure`,
    );

    const termsText = JSON.stringify(legal[locale].terms);
    const termsSec1 = JSON.stringify(legal[locale].terms.sections[0]);
    assert.match(
      termsSec1,
      locale === 'zh' ? /統一編號：94139082/ : /Taiwan Business Tax ID: 94139082/,
      `${locale} terms section 1 missing formatted tax ID`,
    );
    assert.match(termsText, /vettalon\.policy\.toml/, `${locale} terms missing Policy-as-Code`);
    assert.match(termsText, /break-glass/, `${locale} terms missing CI break-glass disclaimer`);
    assert.match(termsText, /ISO\/IEC 27001/, `${locale} terms missing ISO 27001 disclaimer`);
    assert.match(termsText, /SOC 2/, `${locale} terms missing SOC 2 disclaimer`);
    assert.match(termsText, /EU AI Act/, `${locale} terms missing EU AI Act disclaimer`);
    assert.match(
      termsText,
      locale === 'zh' ? /控制項對照標籤/ : /control mapping labels/,
      `${locale} terms missing control mapping labels disclaimer`,
    );
    assert.match(
      termsText,
      locale === 'zh' ? /CE 符合性評鑑/ : /CE conformity assessment/,
      `${locale} terms missing CE conformity assessment disclaimer`,
    );
    assert.match(
      termsText,
      locale === 'zh' ? /亦不構成零誤報或零漏報之保證/ : /do not guarantee zero false positives or zero false negatives/,
      `${locale} terms missing zero false-positive/false-negative disclaimer`,
    );
    assert.doesNotMatch(termsText, forbiddenBArea, `${locale} terms must not contain B-area or unverified claims`);

    const jevFaq = content[locale].faq.items.find((it) => /Jev/.test(it.q));
    assert.ok(jevFaq, `${locale} FAQ missing Jev entry`);
    assert.match(jevFaq.a, /TypeSafe AI, Inc\./, `${locale} FAQ Jev entry must name TypeSafe AI, Inc.`);
  }

  // ZH and EN specific Polar field checks (H1 + R2 M1 label field).
  const zhPrivacy = JSON.stringify(legal.zh.privacy);
  assert.match(zhPrivacy, /組織 ID/);
  assert.match(zhPrivacy, /含作業系統資訊的 `label` 欄位/);
  assert.match(zhPrivacy, /啟用 ID/);
  const enPrivacy = JSON.stringify(legal.en.privacy);
  assert.match(enPrivacy, /organization ID/);
  assert.match(enPrivacy, /`label` field containing operating system information/);
  assert.match(enPrivacy, /activation ID/);

  // Prerendered legal HTML must lock each disclosure into its own rendered paragraph inside <article class="legal">.
  for (const [locale, file] of [['zh', 'dist/privacy/index.html'], ['en', 'dist/en/privacy/index.html']]) {
    const html = await readFile(file, 'utf8');
    const articleMatch = html.match(/<article class="legal">([\s\S]*?)<\/article>/);
    assert.ok(articleMatch, `${file} missing <article class="legal">`);
    const articleHtml = articleMatch[1];
    const sections = [...articleHtml.matchAll(/<section class="legal__sect">([\s\S]*?)<\/section>/g)].map((m) => m[1]);
    assert.ok(sections.length >= 4, `${file} should render at least 4 legal sections`);

    const sec1Text = stripTags(sections[0]);
    const sec2Paras = [...sections[1].matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => stripTags(m[1]));
    const sec3Text = stripTags(sections[2]);
    const sec4Text = stripTags(sections[3]);

    assert.ok(sec1Text.includes(locale === 'zh' ? '統一編號：94139082' : 'Taiwan Business Tax ID: 94139082'), `${file} sec1 missing formatted tax ID`);
    assert.equal(sec2Paras.length, 7, `${file} sec2 should render 7 distinct paragraphs`);
    assert.ok(sec2Paras[0].includes('VerifiedGate') && sec2Paras[0].includes('npm'), `${file} sec2 p0 missing scoped offline & npm prep exception`);
    assert.ok(sec2Paras[1].includes('deps-check --online') && sec2Paras[1].includes('api.osv.dev'), `${file} sec2 p1 missing --online endpoints`);
    assert.ok(sec2Paras[4].includes('mal-index update') && sec2Paras[4].includes('osv-vulnerabilities.storage.googleapis.com/<ecosystem>/all.zip') && sec2Paras[4].includes('--from-file'), `${file} sec2 p4 missing mal-index update disclosure`);
    assert.ok(sec2Paras[5].includes('hunt') && sec2Paras[5].includes('api.osv.dev') && (locale === 'zh' ? sec2Paras[5].includes('第三方套件之原始碼與上下文') : sec2Paras[5].includes('third-party package source code and context')), `${file} sec2 p5 missing hunt source-transmission disclosure`);
    assert.ok(sec2Paras[6].includes('latest.json') && sec2Paras[6].includes('release-assets.githubusercontent.com') && sec2Paras[6].includes('Minisign') && (locale === 'zh' ? sec2Paras[6].includes('下載更新套件後，再以 Minisign 驗證該更新套件及其簽署版本') : sec2Paras[6].includes('Minisign verifies the downloaded update package and its signed version')), `${file} sec2 p6 missing accurate Desktop 0.8.1 updater & Minisign verification disclosure`);
    assert.ok(sec3Text.includes('~/.vettalon') && sec3Text.includes('label'), `${file} sec3 missing Polar label / ~/.vettalon`);
    assert.ok(sec4Text.includes('blog-metrics.js') && sec4Text.includes('Plausible Analytics'), `${file} sec4 missing blog-metrics.js / Plausible`);
    assert.doesNotMatch(html, forbiddenBArea, `${file} must not contain B-area or unverified claims`);
  }

  for (const [locale, file] of [['zh', 'dist/terms/index.html'], ['en', 'dist/en/terms/index.html']]) {
    const html = await readFile(file, 'utf8');
    const articleMatch = html.match(/<article class="legal">([\s\S]*?)<\/article>/);
    assert.ok(articleMatch, `${file} missing <article class="legal">`);
    const articleText = stripTags(articleMatch[1]);
    assert.ok(articleText.includes(locale === 'zh' ? '統一編號：94139082' : 'Taiwan Business Tax ID: 94139082'), `${file} missing formatted tax ID`);
    assert.ok(articleText.includes('vettalon.policy.toml'), `${file} missing vettalon.policy.toml`);
    assert.ok(articleText.includes('break-glass'), `${file} missing break-glass`);
    assert.ok(articleText.includes(locale === 'zh' ? 'CE 符合性評鑑' : 'CE conformity assessment'), `${file} missing CE conformity assessment disclaimer`);
    assert.doesNotMatch(html, forbiddenBArea, `${file} must not contain B-area or unverified claims`);
  }

  for (const [locale, file] of [['zh', 'dist/support/index.html'], ['en', 'dist/en/support/index.html']]) {
    const html = await readFile(file, 'utf8');
    const articleMatch = html.match(/<article class="legal">([\s\S]*?)<\/article>/);
    assert.ok(articleMatch, `${file} missing <article class="legal">`);
    const articleText = stripTags(articleMatch[1]);
    const updateParagraph = [...articleMatch[1].matchAll(/<p>([\s\S]*?)<\/p>/g)]
      .map((match) => stripTags(match[1]))
      .find((paragraph) => paragraph.includes(locale === 'zh' ? '預設關閉' : 'off by default'));
    assert.ok(updateParagraph, `${file} missing desktop update paragraph`);
    assert.match(
      updateParagraph,
      locale === 'zh' ? /macOS 與 Windows 支援 App 內更新。/ : /In-app updates work on macOS and Windows\./,
      `${file} must identify macOS and Windows as the platforms with in-app updates`,
    );
    assert.doesNotMatch(updateParagraph, /AppImage/i, `${file} must not list AppImage among in-app update platforms`);
    assert.match(
      articleText,
      locale === 'zh'
        ? /停止發行 AppImage。原本使用 AppImage.*取得新版 \.deb，再透過系統套件管理員安裝/
        : /AppImage was discontinued.*older AppImage.*download the new \.deb.*install it through your system package manager/,
      `${file} must direct existing AppImage users to install the .deb through their package manager`,
    );
  }

  // Download page must describe Team seats as named users, clarify Apache-2.0 CLI boundary with Python/JS/TS verification scope, and use rel="noopener noreferrer".
  assert.match(downloadCopy.zh.install.activate, /10 位具名使用者/);
  assert.doesNotMatch(JSON.stringify(downloadCopy.zh), /10 台裝置|Team 可啟用 10 台/);
  assert.match(downloadCopy.zh.cli.body, /Apache-2\.0/);
  assert.match(downloadCopy.zh.cli.body, /Python、JavaScript 與 TypeScript/);
  assert.match(downloadCopy.zh.cli.body, /非付費桌面版獨佔/);
  assert.match(downloadCopy.en.install.activate, /10 named users/);
  assert.doesNotMatch(JSON.stringify(downloadCopy.en), /10 devices/i);
  assert.match(downloadCopy.en.cli.body, /Apache-2\.0/);
  assert.match(downloadCopy.en.cli.body, /Python, JavaScript, and TypeScript/);
  assert.match(downloadCopy.en.cli.body, /none of these core capabilities are exclusive to the paid desktop app/i);

  // Lock prerendered /download/ assertions strictly to the rendered CLI block (never satisfied by JSON-LD).
  for (const [locale, file] of [['zh', 'dist/download/index.html'], ['en', 'dist/en/download/index.html']]) {
    const html = await readFile(file, 'utf8');
    const articleMatch = html.match(/<article class="download">([\s\S]*?)<\/article>/);
    assert.ok(articleMatch, `${file} missing <article class="download">`);
    const articleHtml = articleMatch[1];
    const cliHeading = downloadCopy[locale].cli.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const cliBlockMatch = articleHtml.match(new RegExp(`<h2 class="download__h2">${cliHeading}</h2><p>([\\s\\S]*?)</p><pre class="download__cmd"><code>([\\s\\S]*?)</code></pre>`));
    assert.ok(cliBlockMatch, `${file} missing rendered CLI block`);
    const cliBodyText = stripTags(cliBlockMatch[1]);
    assert.ok(cliBodyText.includes('Apache-2.0'), `${file} CLI block missing Apache-2.0`);
    assert.ok(
      cliBodyText.includes(locale === 'zh' ? 'Python、JavaScript 與 TypeScript' : 'Python, JavaScript, and TypeScript'),
      `${file} CLI block missing Python/JavaScript/TypeScript verification scope`,
    );
    assert.ok(
      cliBodyText.includes(locale === 'zh' ? '非付費桌面版獨佔' : 'none of these core capabilities are exclusive to the paid desktop app'),
      `${file} CLI block missing non-exclusivity boundary`,
    );

    const articleText = stripTags(articleHtml);
    assert.ok(articleText.includes(locale === 'zh' ? '10 位具名使用者' : '10 named users'), `${file} article missing named-users wording`);
    assert.doesNotMatch(articleText, /10 台裝置|10 devices/i, `${file} must not misstate Team seats as devices`);
  }

  const downloadSrc = await readFile('src/components/DownloadPage.jsx', 'utf8');
  const downloadAnchors = downloadSrc.match(/<a\b[^>]*>/g) || [];
  assert.ok(downloadAnchors.length >= 2, 'DownloadPage should render external download anchors');
  for (const anchor of downloadAnchors) {
    assert.match(anchor, /rel="noopener noreferrer"/, `DownloadPage anchor missing rel="noopener noreferrer": ${anchor}`);
  }
});

test('mobile CSS touch targets meet >=44px site-wide and brand marks are optimized below 40 KiB combined', async () => {
  const css = await readFile('src/prism/prism.css', 'utf8');
  const mobileBlock = css.slice(css.indexOf('@media (max-width: 767px)'));
  for (const selector of [
    /\.copy-bar__btn/,
    /\.blog-code__copy/,
    /\.rule-card__copy-link/,
    /\.rules-tab/,
    /\.rules-reset/,
    /\.btn--sm/,
    /\.case-picker button/,
    /\.evidence button/,
    /\.download__sha summary/,
  ]) {
    assert.match(mobileBlock, new RegExp(`${selector.source}[\\s\\S]*?min-height:\\s*44px`), `mobile CSS missing >=44px rule for ${selector}`);
  }

  const vettalonMark = await readFile('public/brand/vettalon-mark.png');
  const companyMark = await readFile('public/brand/company-mark.png');
  for (const [name, buf] of [['vettalon-mark.png', vettalonMark], ['company-mark.png', companyMark]]) {
    assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${name} must be valid PNG`);
  }
  assert.ok(
    vettalonMark.length + companyMark.length < 40 * 1024,
    `brand marks combined should be <40 KiB, got ${vettalonMark.length + companyMark.length}`,
  );
});

test('unified publication-text-gate covers dist/ and docs/feature-map.md and blocks internal GCP IDs, catering ERP terms, paths, and secrets', async () => {
  // 1. Default invocation of publication-text-gate.mjs must scan both dist/ and docs/feature-map.md and pass.
  const defaultRun = spawnSync(process.execPath, ['scripts/publication-text-gate.mjs'], { encoding: 'utf8' });
  assert.equal(defaultRun.status, 0, defaultRun.stderr);

  const gateSrc = await readFile('scripts/publication-text-gate.mjs', 'utf8');
  assert.match(gateSrc, /docs\/feature-map\.md/, 'publication-text-gate.mjs default targets must include docs/feature-map.md');

  // 2. docs/feature-map.md must document QA tool source, exact verified versions + SHA-256, and synced touch scope without private paths.
  const featureMap = await readFile('docs/feature-map.md', 'utf8');
  assert.match(featureMap, /Node\.js/);
  assert.match(featureMap, /Python/);
  assert.match(featureMap, /playwright/i);
  assert.match(featureMap, /sharp/i);
  assert.match(featureMap, /V3 DemoLab/);
  assert.match(featureMap, /QA_TOOL_DIR/);
  assert.match(featureMap, /6 路由 × 4 類互動元素（`<button>`、`a\.btn`、`<select>`、`<summary>`，共 106 個目標）/);
  assert.match(featureMap, /debdcde2d268365f7a144db850bed6bedbb5280522a8e6fb473ba6dbf0ca85ca/);
  assert.doesNotMatch(featureMap, /offline-license-clock\.json|anti-rollback/i);

  // 3. publication-text-gate.mjs must reject /Volumes/ paths, internal GCP project IDs, Taiwan catering ERP terms, secret tokens, and SmartScreen bypass instructions on both directories and single files.
  const temp = await mkdtemp(join(tmpdir(), 'vettalon-leak-gate-'));
  try {
    const docFile = join(temp, 'feature-map.md');
    for (const forbidden of [
      '/Volumes/Build/v3-demolab-tools/run-v3-qa.mjs',
      'gcloud --project louis-999999',
      '志宏食品 ERP 備註',
      '台灣團膳 ERP 規格',
      'catering-erp internal',
      '-----BEGIN OPENSSH PRIVATE KEY-----',
      'ghp_1234567890abcdefghij1234567890abcd',
      'AKIAIOSFODNN7EXAMPLE',
      'Windows 若顯示 SmartScreen 提示，點「其他資訊」→「仍要執行」。',
      'If SmartScreen appears, choose More info > Run anyway.',
      'Click Run anyway to continue installation.',
      'Bypass SmartScreen warning before executing.',
    ]) {
      await writeFile(docFile, forbidden);
      for (const target of [temp, docFile]) {
        const run = spawnSync(process.execPath, ['scripts/publication-text-gate.mjs', target], { encoding: 'utf8' });
        assert.equal(run.status, 1, `publication-text-gate must reject ${forbidden} on ${target}`);
        assert.ok(!(run.stdout + run.stderr).includes(forbidden), 'gate error output must not echo leaked text');
      }
    }

    // Positive check: legitimate SHA-256 verification copy must pass the publication gate.
    await writeFile(docFile, 'Verify the installer against SHA256SUMS on GitHub Releases before running it.');
    const safeDocRun = spawnSync(process.execPath, ['scripts/publication-text-gate.mjs', docFile], { encoding: 'utf8' });
    assert.equal(safeDocRun.status, 0, safeDocRun.stderr);

    // Negative & positive HTML strict-CSP inline style checks.
    const htmlFile = join(temp, 'page.html');
    await writeFile(htmlFile, '<!doctype html><html><body><div class="audit-sim__progress-bar" data-progress="100"></div></body></html>');
    const cleanHtmlRun = spawnSync(process.execPath, ['scripts/publication-text-gate.mjs', htmlFile], { encoding: 'utf8' });
    assert.equal(cleanHtmlRun.status, 0, cleanHtmlRun.stderr);

    for (const badHtml of [
      '<!doctype html><html><body><div class="audit-sim__progress-bar" style="transform:scaleX(1)"></div></body></html>',
      '<!doctype html><html><head><style>body{color:red}</style></head><body></body></html>',
    ]) {
      await writeFile(htmlFile, badHtml);
      const badHtmlRun = spawnSync(process.execPath, ['scripts/publication-text-gate.mjs', htmlFile], { encoding: 'utf8' });
      assert.equal(badHtmlRun.status, 1, `publication-text-gate must reject inline style HTML: ${badHtml}`);
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test('R2-H-01 and R2-H-02: zero SmartScreen bypass wording and zero inline style= attributes across all prerendered HTML pages', async () => {
  // Verify download copy points to the published installer digests.
  for (const locale of ['zh', 'en']) {
    const winStep = downloadCopy[locale].install.steps.windows;
    assert.doesNotMatch(winStep, /SmartScreen|仍要執行|Run anyway|其他資訊|More info/i, `${locale} windows step must not instruct SmartScreen bypass`);
    assert.match(winStep, /SHA-256.*GitHub Release/, `${locale} windows step must guide SHA-256 checksum verification`);
    assert.doesNotMatch(winStep, /SHA256SUMS/, `${locale} windows step must use the release asset digest`);
  }

  // Verify AuditSimulator uses discrete data-progress attribute with matching CSS rules instead of inline style.
  const simSrc = await readFile('src/components/AuditSimulator.jsx', 'utf8');
  assert.doesNotMatch(simSrc, /\bstyle=\{\{/, 'AuditSimulator.jsx must not use inline style prop');
  assert.match(simSrc, /data-progress=\{String\(progress\)\}/, 'AuditSimulator.jsx must bind discrete data-progress attribute');
  const prismCss = await readFile('src/prism/prism.css', 'utf8');
  for (const step of ['0', '25', '50', '75', '100']) {
    assert.match(
      prismCss,
      new RegExp(`\\.audit-sim__progress-bar\\[data-progress="${step}"\\]`),
      `src/prism/prism.css missing discrete progress rule for data-progress="${step}"`,
    );
  }

  // Recursively collect every prerendered HTML page under dist/ and verify zero inline style= and zero <style> tags.
  async function collectHtml(dir, out = []) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) await collectHtml(full, out);
      else if (entry.isFile() && entry.name.endsWith('.html')) out.push(full);
    }
    return out;
  }

  const htmlFiles = await collectHtml('dist');
  assert.equal(htmlFiles.length, 48, `expected 48 prerendered HTML files under dist/, found ${htmlFiles.length}`);
  for (const file of htmlFiles) {
    const html = await readFile(file, 'utf8');
    const htmlWithoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    assert.doesNotMatch(htmlWithoutScripts, /<[a-zA-Z][^>]*\sstyle\s*=/i, `${file} must not contain inline style= attributes under strict style-src 'self' CSP`);
    assert.doesNotMatch(htmlWithoutScripts, /<style\b/i, `${file} must not contain inline <style> tags under strict style-src 'self' CSP`);
    assert.doesNotMatch(html, /SmartScreen|仍要執行|Run anyway/i, `${file} must not contain SmartScreen bypass wording`);
  }
});
