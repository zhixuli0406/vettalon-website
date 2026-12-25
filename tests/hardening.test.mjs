import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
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
  const okPrimary = await copyText('npm i -g vettalon@0.13.0', {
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
  assert.equal(written, 'npm i -g vettalon@0.13.0');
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

  // M4: Existing cli_copy_install and cli_copy_audit aggregation semantics stay 100% backward-compatible.
  // Dedicated non-overlapping event names are used for newly instrumented surfaces.
  const heroSrc = await readFile('src/components/Hero.jsx', 'utf8');
  assert.match(heroSrc, /handleCopy\('install', TOOLCHAIN_DEMO\.installCommand, 'cli_copy_install'/);
  assert.match(heroSrc, /handleCopy\('audit', TOOLCHAIN_DEMO\.auditCommand, 'cli_copy_audit'/);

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

test('nginx.conf enforces HSTS, strict CSP without unsafe-inline or unsafe-eval, and omits deprecated X-XSS-Protection', async () => {
  const nginx = await readFile('nginx.conf', 'utf8');
  assert.match(nginx, /add_header\s+Strict-Transport-Security\s+"max-age=31536000"\s+always;/);
  assert.doesNotMatch(nginx, /X-XSS-Protection/i);

  const cspMatch = nginx.match(/add_header\s+Content-Security-Policy\s+"([^"]+)"\s+always;/);
  assert.ok(cspMatch, 'nginx.conf must declare Content-Security-Policy');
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
});

test('Dockerfile uses multi-stage build from source, includes docs/feature-map.md in build stage, and ignore files preserve it', async () => {
  const dockerfile = await readFile('Dockerfile', 'utf8');
  assert.match(dockerfile, /FROM\s+node:(22|24)[^\n]*\s+AS\s+build/i);
  assert.match(dockerfile, /npm ci/);
  assert.match(dockerfile, /COPY\s+docs\/feature-map\.md\s+\.\/docs\/feature-map\.md/);
  assert.match(dockerfile, /npm run build/);
  assert.ok(
    dockerfile.indexOf('COPY docs/feature-map.md ./docs/feature-map.md') < dockerfile.indexOf('npm run build'),
    'Dockerfile must copy docs/feature-map.md before running npm run build',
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

test('legal, privacy, download, and FAQ copy include accurate Wave 1A disclosures without unverified air-gapped claims', async () => {
  for (const locale of ['zh', 'en']) {
    const privacyText = JSON.stringify(legal[locale].privacy);
    assert.match(privacyText, /94139082/, `${locale} privacy missing tax ID`);
    assert.match(privacyText, /--online/, `${locale} privacy missing --online`);
    assert.match(privacyText, /DC004/, `${locale} privacy missing DC004`);
    assert.match(privacyText, /DC005/, `${locale} privacy missing DC005`);
    assert.match(privacyText, /MC008/, `${locale} privacy missing MC008`);
    assert.match(privacyText, /registry\.npmjs\.org/, `${locale} privacy missing npm registry`);
    assert.match(privacyText, /pypi\.org/, `${locale} privacy missing PyPI`);
    assert.match(privacyText, /crates\.io/, `${locale} privacy missing crates.io`);
    assert.match(privacyText, /api\.osv\.dev/, `${locale} privacy missing api.osv.dev`);
    assert.match(privacyText, /toolchain audit/, `${locale} privacy missing default offline toolchain audit`);
    assert.match(privacyText, /deps-check/, `${locale} privacy missing default offline deps-check`);
    assert.match(privacyText, /vettalon-releases/, `${locale} privacy missing desktop updater endpoint`);
    assert.match(privacyText, /api\.polar\.sh\/v1\/customer-portal\/license-keys\/activate/, `${locale} privacy missing Polar activate endpoint`);
    assert.match(privacyText, /validate/, `${locale} privacy missing Polar validate operation`);
    assert.match(privacyText, /deactivate/, `${locale} privacy missing Polar deactivate operation`);
    assert.match(privacyText, /activation ID/i, `${locale} privacy missing activation ID disclosure`);
    assert.match(privacyText, /~\/\.vettalon/, `${locale} privacy missing ~/.vettalon cache path`);
    assert.doesNotMatch(privacyText, /offline-license-clock\.json|anti-rollback/i, `${locale} privacy must not claim unverified air-gapped clock file`);
    assert.match(privacyText, /blog-metrics\.js/, `${locale} privacy missing blog-metrics.js disclosure`);
    assert.match(privacyText, /blog_read_50/, `${locale} privacy missing blog_read_50`);
    assert.match(privacyText, /blog_read_90/, `${locale} privacy missing blog_read_90`);
    assert.match(privacyText, /blog_engaged_2m/, `${locale} privacy missing blog_engaged_2m`);
    assert.match(privacyText, /blog_cta_click/, `${locale} privacy missing blog_cta_click`);

    const termsText = JSON.stringify(legal[locale].terms);
    assert.match(termsText, /94139082/, `${locale} terms missing tax ID`);
    assert.match(termsText, /vettalon\.policy\.toml/, `${locale} terms missing Policy-as-Code`);
    assert.match(termsText, /break-glass/, `${locale} terms missing CI break-glass disclaimer`);
    assert.match(termsText, /ISO\/IEC 27001/, `${locale} terms missing ISO 27001 disclaimer`);
    assert.match(termsText, /SOC 2/, `${locale} terms missing SOC 2 disclaimer`);
    assert.match(termsText, /EU AI Act/, `${locale} terms missing EU AI Act disclaimer`);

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

  // Prerendered privacy HTML must contain the accurate disclosures and omit unverified claims.
  for (const file of ['dist/privacy/index.html', 'dist/en/privacy/index.html']) {
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes('94139082'), `${file} missing 94139082`);
    assert.ok(html.includes('blog-metrics.js'), `${file} missing blog-metrics.js`);
    assert.ok(html.includes('--online'), `${file} missing --online`);
    assert.ok(html.includes('~/.vettalon'), `${file} missing ~/.vettalon`);
    assert.ok(html.includes('label'), `${file} missing Polar label disclosure`);
    assert.doesNotMatch(html, /offline-license-clock\.json|anti-rollback/i, `${file} must not claim unverified air-gapped clock file`);
  }

  // Download page must describe Team seats as named users and use rel="noopener noreferrer" on external download links.
  assert.match(downloadCopy.zh.install.activate, /10 位具名使用者/);
  assert.doesNotMatch(downloadCopy.zh.install.activate, /Team 可啟用 10 台/);
  assert.match(downloadCopy.en.install.activate, /10 named users/);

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

  // 3. publication-text-gate.mjs must reject /Volumes/ paths, internal GCP project IDs, Taiwan catering ERP terms, and secret tokens on both directories and single markdown files.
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
    ]) {
      await writeFile(docFile, forbidden);
      for (const target of [temp, docFile]) {
        const run = spawnSync(process.execPath, ['scripts/publication-text-gate.mjs', target], { encoding: 'utf8' });
        assert.equal(run.status, 1, `publication-text-gate must reject ${forbidden} on ${target}`);
        assert.ok(!(run.stdout + run.stderr).includes(forbidden), 'gate error output must not echo leaked text');
      }
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
