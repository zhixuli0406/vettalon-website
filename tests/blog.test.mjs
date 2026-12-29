import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import { BLOG_POSTS, getBlogPost } from '../src/data/blogPosts.js';
import { parseRoute } from '../src/route.js';
import { cases } from '../src/evidence/cases.js';
import { LEGAL_PAGES } from '../src/legal.js';
import { render } from '../dist-server/entry-server.js';

const EXPECTED_SLUGS = [
  'github-actions-scan-cursor-rules-claude-md-sarif-vettalon',
  'zero-llm-offline-ai-coding-agent-security-scanner-vettalon',
  'audit-ai-coding-agent-control-planes-github-prs-vettalon',
  'vettalon-v0110-offline-deps-check-35-agent-rules',
  'audit-claude-settings-json-hooks-anthropic-base-url-vettalon',
  'audit-mcp-json-uvx-npx-toolchain-pin-vettalon',
];

test('blog posts registry matches the 6 approved slugs, uses pre-structured AST nodes, and computes positive reading minutes', () => {
  assert.deepEqual(
    BLOG_POSTS.map((p) => p.slug),
    EXPECTED_SLUGS,
  );
  for (const post of BLOG_POSTS) {
    assert.equal(getBlogPost(post.slug), post);
    assert.match(post.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Array.isArray(post.zh.title), `${post.slug} zh.title must be pre-structured AST nodes`);
    assert.ok(Array.isArray(post.en.title), `${post.slug} en.title must be pre-structured AST nodes`);
    for (const locale of ['zh', 'en']) {
      for (const section of post[locale].sections) {
        assert.ok(Array.isArray(section.heading), `${post.slug} ${locale} section heading must be AST nodes`);
      }
    }
    assert.ok(Number.isInteger(post.readingMinutes.zh) && post.readingMinutes.zh >= 4 && post.readingMinutes.zh <= 10, `${post.slug} zh minutes: ${post.readingMinutes.zh}`);
    assert.ok(Number.isInteger(post.readingMinutes.en) && post.readingMinutes.en >= 4 && post.readingMinutes.en <= 10, `${post.slug} en minutes: ${post.readingMinutes.en}`);
  }
  assert.equal(getBlogPost('nonexistent-slug'), null);
});

test('route parser handles /blog/, /en/blog/, and article slugs cleanly', () => {
  assert.deepEqual(parseRoute('/blog/'), { locale: 'zh', page: 'blog' });
  assert.deepEqual(parseRoute('/en/blog/'), { locale: 'en', page: 'blog' });
  assert.deepEqual(
    parseRoute('/blog/vettalon-v0110-offline-deps-check-35-agent-rules/'),
    { locale: 'zh', page: 'blog/vettalon-v0110-offline-deps-check-35-agent-rules' },
  );
  assert.deepEqual(
    parseRoute('/en/blog/audit-mcp-json-uvx-npx-toolchain-pin-vettalon/'),
    { locale: 'en', page: 'blog/audit-mcp-json-uvx-npx-toolchain-pin-vettalon' },
  );
});

test('all 48 prerendered pages exist and SEO/GEO indexes include all 14 blog URLs', async () => {
  const expectedPages = [
    '',
    'rules',
    'offline-slopsquatting-scanner',
    'blog',
    ...EXPECTED_SLUGS.map((s) => `blog/${s}`),
    'download',
    ...LEGAL_PAGES,
    'evidence',
    ...cases.map((c) => `evidence/${c.id}`),
  ];
  assert.equal(expectedPages.length * 2, 48, 'expected 48 prerendered HTML pages across zh and en');

  for (const localePrefix of ['', 'en/']) {
    for (const page of expectedPages) {
      const filePath = page ? `dist/${localePrefix}${page}/index.html` : `dist/${localePrefix}index.html`;
      const html = await readFile(filePath, 'utf8');
      assert.ok(html.includes('<!doctype html>'), `${filePath} must be valid prerendered HTML`);
    }
  }

  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const locMatches = sitemap.match(/<loc>[^<]+<\/loc>/g) || [];
  assert.equal(locMatches.length, 48, 'sitemap.xml must contain all 48 prerendered URLs');

  const llms = await readFile('dist/llms.txt', 'utf8');
  const llmsFull = await readFile('dist/llms-full.txt', 'utf8');

  const blogPaths = [
    '/blog/',
    '/en/blog/',
    ...EXPECTED_SLUGS.flatMap((s) => [`/blog/${s}/`, `/en/blog/${s}/`]),
  ];
  for (const path of blogPaths) {
    const absUrl = `https://vettalon.dudustudio.monster${path}`;
    assert.ok(sitemap.includes(`<loc>${absUrl}</loc>`), `sitemap.xml missing ${absUrl}`);
    assert.ok(llmsFull.includes(absUrl), `llms-full.txt missing ${absUrl}`);
    if (!path.startsWith('/en/')) {
      assert.ok(llms.includes(absUrl), `llms.txt missing ${absUrl}`);
    }
  }
});

test('all 14 prerendered blog pages enforce canonical, hreflang, JSON-LD, nav active state, 3-entry CTA, and zero leaks', async () => {
  const forbiddenMainPatterns = [
    /DuDuClaw/i,
    /10\s*秒/,
    /\bin seconds\b/i,
    /(?<!無法保證|不保證|絕非|不等於真實世界|不等於|不構成)零誤報/,
    /100%\s*攔截/,
    /CLI\s*支援\s*Windows/i,
    /第三部分/,
    /第四部分/,
    /QA Handover/i,
    /speak-human-tw/,
    /交稿前 5 維/,
    /DO_NOT_PUBLISH/,
    /\/Users\//,
  ];

  // Index pages
  for (const locale of ['zh', 'en']) {
    const prefix = locale === 'en' ? 'en/' : '';
    const html = await readFile(`dist/${prefix}blog/index.html`, 'utf8');
    const canonicalUrl = `https://vettalon.dudustudio.monster/${prefix}blog/`;
    assert.ok(html.includes(`<link rel="canonical" href="${canonicalUrl}" />`));
    assert.ok(html.includes('<link rel="alternate" hreflang="zh-Hant" href="https://vettalon.dudustudio.monster/blog/" />'));
    assert.ok(html.includes('<link rel="alternate" hreflang="en" href="https://vettalon.dudustudio.monster/en/blog/" />'));
    assert.ok(html.includes('<link rel="alternate" hreflang="x-default" href="https://vettalon.dudustudio.monster/blog/" />'));
    assert.ok(html.includes(`<meta property="og:image" content="https://vettalon.dudustudio.monster/og/blog/index-${locale}.png?v=v019blog" />`));
    assert.ok(html.includes(`<a href="${locale === 'en' ? '/en/blog/' : '/blog/'}" aria-current="page">`));
    assert.match(html, new RegExp(`href="${locale === 'en' ? '/blog/' : '/en/blog/'}"\\s+hreflang="${locale === 'en' ? 'zh-Hant' : 'en'}"`, 'i'));

    const ldRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(ldRaw);
    const ld = JSON.parse(ldRaw);
    const blogNode = ld['@graph'].find((n) => Array.isArray(n['@type']) && n['@type'].includes('Blog') && n['@type'].includes('CollectionPage'));
    assert.ok(blogNode, `dist/${prefix}blog/index.html must emit Blog + CollectionPage JSON-LD`);
    assert.equal(blogNode.blogPost.length, 6);

    const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    const mainWithoutPre = mainHtml.replace(/<pre\b[\s\S]*?<\/pre>/g, '');
    assert.ok(!mainWithoutPre.includes('`'), `${prefix}blog/index.html must not expose raw markdown backticks`);
    for (const pattern of forbiddenMainPatterns) {
      assert.doesNotMatch(mainHtml, pattern, `${prefix}blog/index.html matched forbidden ${pattern}`);
    }
  }

  // Article pages
  for (const post of BLOG_POSTS) {
    for (const locale of ['zh', 'en']) {
      const prefix = locale === 'en' ? 'en/' : '';
      const otherPrefix = locale === 'en' ? '' : 'en/';
      const file = `dist/${prefix}blog/${post.slug}/index.html`;
      const html = await readFile(file, 'utf8');
      const canonicalUrl = `https://vettalon.dudustudio.monster/${prefix}blog/${post.slug}/`;
      const zhUrl = `https://vettalon.dudustudio.monster/blog/${post.slug}/`;
      const enUrl = `https://vettalon.dudustudio.monster/en/blog/${post.slug}/`;
      const ogImg = `https://vettalon.dudustudio.monster/og/blog/${post.slug}-${locale}.png?v=v011blog`;
      const expectedLangAttr = locale === 'en' ? 'en' : 'zh-TW';

      assert.ok(html.includes(`<link rel="canonical" href="${canonicalUrl}" />`), file);
      assert.ok(html.includes(`<link rel="alternate" hreflang="zh-Hant" href="${zhUrl}" />`), file);
      assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${enUrl}" />`), file);
      assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${zhUrl}" />`), file);
      assert.ok(html.includes('<meta property="og:type" content="article" />'), file);
      assert.ok(html.includes(`<meta property="article:published_time" content="${post.publishedAt}" />`), file);
      assert.ok(html.includes(`<meta property="og:image" content="${ogImg}" />`), file);
      assert.ok(html.includes(`<meta name="twitter:image" content="${ogImg}" />`), file);
      assert.ok(html.includes('<script defer src="/assets/js/blog-metrics.js"></script>'), file);
      assert.ok(html.includes(`<a href="${locale === 'en' ? '/en/blog/' : '/blog/'}" aria-current="page">`), file);
      assert.match(html, new RegExp(`href="/${otherPrefix}blog/${post.slug}/"\\s+hreflang="${locale === 'en' ? 'zh-Hant' : 'en'}"`, 'i'), file);

      const ldRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
      assert.ok(ldRaw, file);
      const ld = JSON.parse(ldRaw);
      assert.equal(ld['@type'], 'TechArticle', file);
      assert.equal(ld.headline, post[locale].plainTitle, file);
      assert.equal(ld.description, post[locale].description, file);
      assert.equal(ld.datePublished, post.publishedAt, file);
      assert.equal(ld.dateModified, post.updatedAt, file);
      assert.equal(ld.inLanguage, locale === 'en' ? 'en' : 'zh-Hant', file);
      assert.equal(ld.mainEntityOfPage['@id'], canonicalUrl, file);
      assert.equal(ld.image, ogImg, file);
      assert.ok(ld.author?.name, file);
      assert.equal(ld.publisher.name, 'Dudu Technology Ltd.', file);
      assert.equal(ld.publisher.taxID, '94139082', file);
      assert.equal(ld.publisher.address.postalCode, '806002', file);

      const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
      assert.ok(mainHtml.includes(`data-blog-slug="${post.slug}"`), `${file} missing data-blog-slug`);
      assert.ok(mainHtml.includes(`data-blog-lang="${expectedLangAttr}"`), `${file} missing data-blog-lang`);
      assert.ok(mainHtml.includes('<code class="inline-code mono">'), `${file} must render inline code spans`);
      assert.ok(mainHtml.includes('data-blog-sentinel="90"'), `${file} must render 90% scroll sentinel`);
      assert.ok(mainHtml.includes('macOS &amp; Linux'), `${file} CTA must specify macOS & Linux`);

      // Verify end-of-article CTA strictly contains 3 interactive entries (CLI copy button, /rules/ CTA, GitHub CTA).
      const ctaHtml = mainHtml.match(/<section class="blog-cta"[\s\S]*?<\/section>/)?.[0] ?? '';
      assert.ok(ctaHtml, `${file} missing .blog-cta section`);
      const ctaButtons = ctaHtml.match(/<button\b/g) || [];
      const ctaLinks = ctaHtml.match(/<a\b/g) || [];
      assert.equal(ctaButtons.length, 1, `${file} .blog-cta must have exactly 1 CLI copy button`);
      assert.equal(ctaLinks.length, 2, `${file} .blog-cta must have exactly 2 CTA links (rules + github)`);
      assert.ok(ctaHtml.includes('data-blog-cta="rules"'), `${file} CTA missing data-blog-cta="rules"`);
      assert.ok(ctaHtml.includes('data-blog-cta="github"'), `${file} CTA missing data-blog-cta="github"`);
      assert.ok(ctaHtml.includes('AS-IS'), `${file} CTA missing AS-IS static detection disclaimer`);

      // Verify third-party links (e.g. npmjs.com) are never marked with data-blog-cta.
      const npmLinkMatches = mainHtml.match(/<a\b[^>]*npmjs\.com[^>]*>/g) || [];
      for (const linkTag of npmLinkMatches) {
        assert.ok(!linkTag.includes('data-blog-cta'), `${file} third-party npmjs link must not carry data-blog-cta`);
      }

      const mainWithoutPre = mainHtml.replace(/<pre\b[\s\S]*?<\/pre>/g, '');
      assert.ok(!mainWithoutPre.includes('`'), `${file} must not expose raw markdown backticks outside <pre>`);
      assert.ok(!mainWithoutPre.includes('**'), `${file} must not expose raw markdown bold markers outside <pre>`);
      for (const pattern of forbiddenMainPatterns) {
        assert.doesNotMatch(mainHtml, pattern, `${file} matched forbidden ${pattern}`);
      }

      if (post.slug === 'audit-ai-coding-agent-control-planes-github-prs-vettalon') {
        assert.ok(mainHtml.includes('v0.10.1') && mainHtml.includes('v0.11.0') && mainHtml.includes('40'), `${file} missing version notice bar`);
      }
      if (post.slug === 'vettalon-v0110-offline-deps-check-35-agent-rules') {
        assert.doesNotMatch(mainHtml, /仍停在.*33\s*條|currently reflects the 33-rule/i, `${file} must not retain outdated 33-rule docs sync claim`);
        assert.ok(mainHtml.includes('40') && mainHtml.includes('tc-rules-5') && mainHtml.includes('dc-rules-1'), `${file} must state live 40-rule sync`);
      }
    }
  }
});

test('all 14 blog OG PNG images exist with exact 1200x630 dimensions and 0644 permissions', async () => {
  const names = [
    'index-zh.png',
    'index-en.png',
    ...EXPECTED_SLUGS.flatMap((slug) => [`${slug}-zh.png`, `${slug}-en.png`]),
  ];
  for (const name of names) {
    for (const dir of ['public/og/blog', 'dist/og/blog']) {
      const file = `${dir}/${name}`;
      const png = await readFile(file);
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file);
      assert.equal(png.readUInt32BE(16), 1200, `${file} width`);
      assert.equal(png.readUInt32BE(20), 630, `${file} height`);
    }
    const info = await stat(`public/og/blog/${name}`);
    assert.equal(info.mode & 0o777, 0o644, `public/og/blog/${name} mode must be 0644`);
  }
});

test('BlogRichText has zero runtime markdown regex parsing and preserves .table-scroll and 404 SSR fallback', async () => {
  const richTextSrc = await readFile('src/components/BlogRichText.jsx', 'utf8');
  assert.match(richTextSrc, /className="table-scroll"/);
  assert.match(richTextSrc, /className="blog-table"/);
  assert.doesNotMatch(richTextSrc, /dangerouslySetInnerHTML/);
  assert.doesNotMatch(richTextSrc, /INLINE_TOKEN_RE|\.split\(|new RegExp|\[\^`\]|\*\*\[/);
  assert.match(richTextSrc, /data-blog-cta=\{node\.ctaTarget \|\| undefined\}/);

  const prismCss = await readFile('src/prism/prism.css', 'utf8');
  assert.match(prismCss, /\.table-scroll\s*\{[^}]*overflow-x:\s*auto/);
  assert.match(prismCss, /\.blog-table thead th\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(prismCss, /\.blog-table \.num\s*\{[^}]*tabular-nums/);

  // Verify SSR renders unknown blog slugs cleanly to a 404 fallback without crashing.
  const missingHtml = render('zh', 'blog/does-not-exist');
  assert.ok(missingHtml.includes('404 · NOT FOUND'));
});

test('nginx.conf enforces strict CSP without unsafe-inline and real 404 for unknown /blog/* paths', async () => {
  const nginx = await readFile('nginx.conf', 'utf8');
  const scriptSrc = nginx.match(/script-src\s+([^;]+);/)?.[1] ?? '';
  assert.equal(scriptSrc.trim(), "'self' https://plausible.io");
  assert.ok(!scriptSrc.includes('unsafe-inline'));
  assert.match(nginx, /location \^~ \/blog\/ \{\s*try_files \$uri \$uri\/ =404;\s*\}/);
  assert.match(nginx, /location \^~ \/en\/blog\/ \{\s*try_files \$uri \$uri\/ =404;\s*\}/);
});

test('blog-metrics.js lifecycle: DOM/slug guard, pushState/popstate, BFCache pageshow, monotonic clock, hidden suppression, article 50% depth, and explicit data-blog-cta', async () => {
  const scriptSrc = await readFile('public/assets/js/blog-metrics.js', 'utf8');
  assert.doesNotMatch(scriptSrc, /document\.cookie|localStorage|sessionStorage/);

  function createHarness(initialPath, initialDom = null) {
    const events = [];
    const windowListeners = new Map();
    const docListeners = new Map();
    let intervals = new Map();
    let timeouts = new Map();
    let nextTimerId = 1;
    let observerCallback = null;
    let observerDisconnected = false;
    let mutationCallbacks = new Set();
    let clockMs = 1000;

    let articleRect = { top: 0, height: 2000 };
    let bodyRect = { top: 0, height: 1000 };
    let sentinelRect = { top: 1800 };

    function parseDefaultDom(path) {
      const en = path.match(/^\/en\/blog\/([a-z0-9-]+)\/?$/);
      if (en) return { slug: en[1], lang: 'en' };
      const zh = path.match(/^\/blog\/([a-z0-9-]+)\/?$/);
      if (zh) return { slug: zh[1], lang: 'zh-TW' };
      return null;
    }

    function makeArticle(domMeta) {
      if (!domMeta) return null;
      const listeners = new Map();
      const el = {
        isConnected: true,
        slug: domMeta.slug,
        lang: domMeta.lang,
        listeners,
        getAttribute(name) {
          if (name === 'data-blog-slug') return el.slug;
          if (name === 'data-blog-lang') return el.lang;
          return null;
        },
        getBoundingClientRect: () => articleRect,
        contains: () => true,
        querySelector(sel) {
          if (sel === '[data-blog-body]') return { getBoundingClientRect: () => bodyRect };
          if (sel === '[data-blog-sentinel="90"]') return { getBoundingClientRect: () => sentinelRect };
          return null;
        },
        addEventListener(type, fn) {
          listeners.set(type, fn);
        },
        removeEventListener(type, fn) {
          if (listeners.get(type) === fn) listeners.delete(type);
        },
      };
      return el;
    }

    let currentArticle = makeArticle(initialDom === undefined ? parseDefaultDom(initialPath) : initialDom ?? parseDefaultDom(initialPath));

    const mockDocument = {
      readyState: 'complete',
      visibilityState: 'visible',
      body: {},
      documentElement: { clientHeight: 800 },
      querySelector(sel) {
        return sel === 'article[data-blog-slug]' ? currentArticle : null;
      },
      addEventListener(type, fn) {
        if (!docListeners.has(type)) docListeners.set(type, new Set());
        docListeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        docListeners.get(type)?.delete(fn);
      },
    };

    const mockHistory = {
      pushState(_state, _title, url) {
        if (typeof url === 'string') {
          mockWindow.location.pathname = url;
        }
      },
      replaceState(_state, _title, url) {
        if (typeof url === 'string') {
          mockWindow.location.pathname = url;
        }
      },
    };

    const mockWindow = {
      URL,
      performance: { now: () => clockMs },
      history: mockHistory,
      location: {
        pathname: initialPath,
        origin: 'https://vettalon.dudustudio.monster',
        hostname: 'vettalon.dudustudio.monster',
      },
      scrollY: 0,
      innerHeight: 800,
      plausible(name, payload) {
        events.push(JSON.parse(JSON.stringify({ name, props: payload?.props })));
      },
      addEventListener(type, fn) {
        if (!windowListeners.has(type)) windowListeners.set(type, new Set());
        windowListeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        windowListeners.get(type)?.delete(fn);
      },
      setInterval(fn) {
        const id = nextTimerId++;
        intervals.set(id, fn);
        return id;
      },
      clearInterval(id) {
        intervals.delete(id);
      },
      setTimeout(fn) {
        const id = nextTimerId++;
        timeouts.set(id, fn);
        return id;
      },
      clearTimeout(id) {
        timeouts.delete(id);
      },
      IntersectionObserver: class {
        constructor(cb) {
          observerCallback = cb;
          observerDisconnected = false;
        }
        observe() {}
        disconnect() {
          observerDisconnected = true;
        }
      },
      MutationObserver: class {
        constructor(cb) {
          this.cb = cb;
        }
        observe() {
          mutationCallbacks.add(this.cb);
        }
        disconnect() {
          mutationCallbacks.delete(this.cb);
        }
      },
    };

    const context = vm.createContext({ window: mockWindow, document: mockDocument, URL });
    vm.runInContext(scriptSrc, context);

    return {
      events,
      mockWindow,
      mockDocument,
      advanceClock(ms) {
        clockMs += ms;
      },
      fireIntervalTicks(count = 1) {
        for (let i = 0; i < count; i += 1) {
          for (const fn of [...intervals.values()]) fn();
        }
      },
      setVisibility(state) {
        mockDocument.visibilityState = state;
        for (const fn of [...(docListeners.get('visibilitychange') || [])]) fn();
      },
      setScrollY(y) {
        mockWindow.scrollY = y;
        articleRect = { top: -y, height: 2000 };
        bodyRect = { top: -y, height: 1000 };
        sentinelRect = { top: 1800 - y };
        for (const fn of [...(windowListeners.get('scroll') || [])]) fn();
      },
      fireResize() {
        for (const fn of [...(windowListeners.get('resize') || [])]) fn();
      },
      triggerSentinel() {
        observerCallback?.([{ isIntersecting: true, boundingClientRect: { top: 400 } }]);
      },
      dispatchWindowEvent(type, payload = {}) {
        for (const fn of [...(windowListeners.get(type) || [])]) fn(payload);
      },
      clickCtaAttr(attrValue) {
        if (!currentArticle) return;
        const clickHandler = currentArticle.listeners.get('click');
        if (!clickHandler) return;
        const fakeEl = attrValue !== null
          ? { getAttribute: (name) => (name === 'data-blog-cta' ? attrValue : null) }
          : null;
        clickHandler({
          target: {
            closest: (sel) => (sel.includes('data-blog-cta') ? fakeEl : null),
          },
        });
      },
      setDomArticle(domMeta) {
        if (currentArticle) currentArticle.isConnected = false;
        currentArticle = makeArticle(domMeta);
        articleRect = { top: 0, height: 2000 };
        bodyRect = { top: 0, height: 1000 };
        sentinelRect = { top: 1800 };
        mockWindow.scrollY = 0;
        for (const cb of [...mutationCallbacks]) cb();
      },
      getActiveIntervalCount: () => intervals.size,
      isObserverDisconnected: () => observerDisconnected,
    };
  }

  // 1. Non-article pages must never activate metrics.
  for (const nonArticlePath of ['/', '/blog/', '/en/blog/', '/rules/']) {
    const h = createHarness(nonArticlePath, null);
    assert.equal(h.getActiveIntervalCount(), 0, `${nonArticlePath} must not start timer`);
    assert.equal(h.mockWindow.__vettalonBlogMetrics.getState(), null);
  }

  // 2. M4 (<article> 50% depth) + M3 (monotonic clock anti-drift & hidden event suppression).
  const slugA = 'vettalon-v0110-offline-deps-check-35-agent-rules';
  const h = createHarness(`/blog/${slugA}/`);
  assert.equal(h.getActiveIntervalCount(), 1);

  // Scroll to y=100: inner body would be 900/1000=0.9, but <article> is 900/2000=0.45 (<0.5).
  h.setScrollY(100);
  h.advanceClock(35000);
  h.fireIntervalTicks(1);
  assert.equal(h.events.length, 0, '50% depth must measure <article> height, not shorter inner body');

  // Tick 50 times without advancing monotonic clock on a fresh session -> must NOT trigger at 0ms elapsed.
  const hDrift = createHarness(`/blog/${slugA}/`);
  hDrift.setScrollY(200); // (200 + 800) / 2000 = 0.50 on <article>
  hDrift.advanceClock(20000);
  hDrift.fireIntervalTicks(50);
  assert.equal(hDrift.events.length, 0, 'tick count must not replace monotonic elapsed ms');
  // Single throttled tick after 30s total monotonic time MUST trigger blog_read_50.
  hDrift.advanceClock(10000);
  hDrift.fireIntervalTicks(1);
  assert.deepEqual(hDrift.events, [
    { name: 'blog_read_50', props: { slug: slugA, lang: 'zh-TW', product: 'vettalon' } },
  ]);

  // Hidden suppression: hide tab at t=35s, trigger scroll/resize/sentinel/ticks after 100s -> ZERO events while hidden!
  h.setVisibility('hidden');
  h.advanceClock(100000);
  h.setScrollY(400);
  h.fireResize();
  h.triggerSentinel();
  h.fireIntervalTicks(5);
  assert.equal(h.events.length, 0, 'hidden tab must never emit read or engaged events on scroll/resize/sentinel/tick');
  assert.equal(h.mockWindow.__vettalonBlogMetrics.getState().activeMs, 35000);

  // Return to visible -> reached50 updates and fires blog_read_50 immediately (35s >= 30s), NOT blog_engaged_2m (still 35s < 120s).
  h.setVisibility('visible');
  assert.deepEqual(h.events, [
    { name: 'blog_read_50', props: { slug: slugA, lang: 'zh-TW', product: 'vettalon' } },
  ]);

  // 3. M2: BFCache pagehide -> pageshow(persisted: true) restores accumulatedMs and sent50 flag, and fires remaining events.
  h.dispatchWindowEvent('pagehide', { persisted: true });
  assert.equal(h.getActiveIntervalCount(), 0, 'pagehide must clear active interval');
  assert.equal(h.mockWindow.__vettalonBlogMetrics.getState(), null);
  h.advanceClock(90000); // Time spent in BFCache must not count toward active reading time.
  h.dispatchWindowEvent('pageshow', { persisted: true });
  assert.equal(h.getActiveIntervalCount(), 1, 'pageshow(persisted:true) must restart active timer');
  assert.equal(h.events.length, 1, 'already-sent blog_read_50 must not duplicate after BFCache restore');

  // Trigger 90% sentinel and add 10s visible time (35s + 10s = 45s) -> blog_read_90 fires cleanly.
  h.triggerSentinel();
  h.advanceClock(10000);
  h.fireIntervalTicks(1);
  assert.equal(h.events.length, 2);
  assert.deepEqual(h.events[1], {
    name: 'blog_read_90',
    props: { slug: slugA, lang: 'zh-TW', product: 'vettalon' },
  });

  // Add 75s more visible time (45s + 75s = 120s) -> blog_engaged_2m fires cleanly once.
  h.advanceClock(75000);
  h.fireIntervalTicks(1);
  assert.equal(h.events.length, 3);
  assert.deepEqual(h.events[2], {
    name: 'blog_engaged_2m',
    props: { slug: slugA, lang: 'zh-TW', product: 'vettalon' },
  });

  // 4. M5 / L1: Strict Set allowlist only; prototype keys and untagged/invalid links emit 0 events.
  h.clickCtaAttr(null); // e.g., third-party GitHub link without data-blog-cta
  h.clickCtaAttr('other-site'); // uncontrolled value
  h.clickCtaAttr('constructor'); // prototype property must be rejected
  h.clickCtaAttr('__proto__'); // prototype property must be rejected
  h.clickCtaAttr('toString'); // prototype property must be rejected
  h.clickCtaAttr('github');
  h.clickCtaAttr('rules');
  h.clickCtaAttr('download');
  h.clickCtaAttr('editions');
  const ctaEvents = h.events.filter((e) => e.name === 'blog_cta_click');
  assert.deepEqual(
    ctaEvents.map((e) => e.props),
    [
      { slug: slugA, lang: 'zh-TW', product: 'vettalon', target: 'github' },
      { slug: slugA, lang: 'zh-TW', product: 'vettalon', target: 'rules' },
      { slug: slugA, lang: 'zh-TW', product: 'vettalon', target: 'download' },
      { slug: slugA, lang: 'zh-TW', product: 'vettalon', target: 'editions' },
    ],
  );

  // 5. M1: pushState / popstate with stale DOM must tear down immediately and never misattribute old DOM to new slug.
  const slugB = 'audit-mcp-json-uvx-npx-toolchain-pin-vettalon';
  const countBeforePush = h.events.length;
  h.mockWindow.history.pushState(null, '', `/en/blog/${slugB}/`);
  // DOM still holds slugA! Session MUST be torn down immediately.
  assert.equal(h.getActiveIntervalCount(), 0, 'stale DOM after pushState must not keep old timer alive');
  assert.equal(h.mockWindow.__vettalonBlogMetrics.getState(), null);
  h.clickCtaAttr('github');
  h.advanceClock(60000);
  h.fireIntervalTicks(1);
  assert.equal(h.events.length, countBeforePush, 'stale DOM must never emit events attributed to new slug');

  // Once React updates DOM to matching slugB/en, MutationObserver activates the new session cleanly.
  h.setDomArticle({ slug: slugB, lang: 'en' });
  assert.equal(h.getActiveIntervalCount(), 1, 'matching DOM after pushState must start new session');
  assert.equal(h.mockWindow.__vettalonBlogMetrics.getState().slug, slugB);
  assert.equal(h.mockWindow.__vettalonBlogMetrics.getState().lang, 'en');
  h.clickCtaAttr('rules');
  assert.deepEqual(h.events.at(-1), {
    name: 'blog_cta_click',
    props: { slug: slugB, lang: 'en', product: 'vettalon', target: 'rules' },
  });

  // popstate back to non-article /en/blog/ tears down cleanly.
  h.mockWindow.location.pathname = '/en/blog/';
  h.dispatchWindowEvent('popstate');
  assert.equal(h.getActiveIntervalCount(), 0);
  assert.equal(h.isObserverDisconnected(), true);
  assert.equal(h.mockWindow.__vettalonBlogMetrics.getState(), null);
});

test('src/main.jsx history sync drives real SSR route re-renders on pushState, replaceState, and popstate alongside blog-metrics.js', async () => {
  const mainSrc = await readFile('src/main.jsx', 'utf8');
  assert.match(mainSrc, /attachHistoryRouteSync/);
  assert.match(mainSrc, /pushState/);
  assert.match(mainSrc, /replaceState/);
  assert.match(mainSrc, /popstate/);
  assert.match(mainSrc, /vettalon:locationchange/);

  const scriptSrc = await readFile('public/assets/js/blog-metrics.js', 'utf8');
  assert.match(scriptSrc, /new Set\(\['github', 'rules', 'download', 'editions'\]\)/);
  assert.match(scriptSrc, /ALLOWED_CTA_TARGETS\.has\(target\)/);

  // Extract attachHistoryRouteSync and run it alongside real blog-metrics.js and real SSR render()
  // so History API transitions directly re-render <article data-blog-slug data-blog-lang> without manual DOM edits.
  const fnMatch = mainSrc.match(/const LOCATION_CHANGE_EVENT = '[^']+';\s*function attachHistoryRouteSync[\s\S]*?\n\}/);
  assert.ok(fnMatch, 'attachHistoryRouteSync must be defined in src/main.jsx');

  const events = [];
  const winListeners = new Map();
  const docListeners = new Map();
  const mutationCbs = new Set();
  const intervals = new Map();
  let nextId = 1;
  let clockMs = 1000;
  let currentArticle = null;

  function renderArticleFromRoute(route) {
    if (currentArticle) currentArticle.isConnected = false;
    const html = render(route.locale, route.page);
    const slugMatch = html.match(/data-blog-slug="([^"]+)"/);
    const langMatch = html.match(/data-blog-lang="([^"]+)"/);
    if (slugMatch && langMatch) {
      const listeners = new Map();
      currentArticle = {
        isConnected: true,
        listeners,
        getAttribute(attr) {
          if (attr === 'data-blog-slug') return slugMatch[1];
          if (attr === 'data-blog-lang') return langMatch[1];
          return null;
        },
        getBoundingClientRect: () => ({ top: 0, height: 2000 }),
        contains: () => true,
        querySelector: () => null,
        addEventListener(type, fn) {
          listeners.set(type, fn);
        },
        removeEventListener(type, fn) {
          if (listeners.get(type) === fn) listeners.delete(type);
        },
      };
    } else {
      currentArticle = null;
    }
    for (const cb of [...mutationCbs]) cb();
  }

  const mockDocument = {
    readyState: 'complete',
    visibilityState: 'visible',
    body: {},
    documentElement: { clientHeight: 800 },
    querySelector: (sel) => (sel === 'article[data-blog-slug]' ? currentArticle : null),
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn);
    },
  };

  const slug1 = 'audit-ai-coding-agent-control-planes-github-prs-vettalon';
  const slug2 = 'audit-claude-settings-json-hooks-anthropic-base-url-vettalon';
  const slug3 = 'audit-mcp-json-uvx-npx-toolchain-pin-vettalon';

  const mockWindow = {
    URL,
    Event: class {
      constructor(type) {
        this.type = type;
      }
    },
    performance: { now: () => clockMs },
    location: {
      pathname: `/blog/${slug1}/`,
      origin: 'https://vettalon.dudustudio.monster',
      hostname: 'vettalon.dudustudio.monster',
    },
    history: {
      pushState(_s, _t, url) {
        mockWindow.location.pathname = url;
      },
      replaceState(_s, _t, url) {
        mockWindow.location.pathname = url;
      },
    },
    scrollY: 0,
    innerHeight: 800,
    plausible(name, payload) {
      events.push(JSON.parse(JSON.stringify({ name, props: payload?.props })));
    },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, new Set());
      winListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      winListeners.get(type)?.delete(fn);
    },
    dispatchEvent(evt) {
      for (const fn of [...(winListeners.get(evt.type) || [])]) fn(evt);
    },
    setInterval(fn) {
      const id = nextId++;
      intervals.set(id, fn);
      return id;
    },
    clearInterval(id) {
      intervals.delete(id);
    },
    setTimeout: () => nextId++,
    clearTimeout() {},
    MutationObserver: class {
      constructor(cb) {
        this.cb = cb;
      }
      observe() {
        mutationCbs.add(this.cb);
      }
      disconnect() {
        mutationCbs.delete(this.cb);
      }
    },
  };

  // Mount initial SSR article, load blog-metrics.js, then attach main.jsx history sync.
  renderArticleFromRoute(parseRoute(mockWindow.location.pathname));
  const ctx = vm.createContext({
    window: mockWindow,
    document: mockDocument,
    URL,
    Event: mockWindow.Event,
    parseRoute,
  });
  vm.runInContext(scriptSrc, ctx);
  const attachFn = vm.runInContext(`(() => { ${fnMatch[0]}; return attachHistoryRouteSync; })()`, ctx);
  const detach = attachFn(mockWindow, (nextRoute) => renderArticleFromRoute(nextRoute));

  assert.equal(mockWindow.__vettalonBlogMetrics.getState().slug, slug1);
  assert.equal(mockWindow.__vettalonBlogMetrics.getState().lang, 'zh-TW');

  // Drive transition via pushState (no manual DOM replacement).
  mockWindow.history.pushState(null, '', `/en/blog/${slug2}/`);
  assert.equal(currentArticle.getAttribute('data-blog-slug'), slug2);
  assert.equal(currentArticle.getAttribute('data-blog-lang'), 'en');
  assert.equal(mockWindow.__vettalonBlogMetrics.getState().slug, slug2);
  assert.equal(mockWindow.__vettalonBlogMetrics.getState().lang, 'en');

  // Drive transition via replaceState (no manual DOM replacement).
  mockWindow.history.replaceState(null, '', `/blog/${slug3}/`);
  assert.equal(currentArticle.getAttribute('data-blog-slug'), slug3);
  assert.equal(currentArticle.getAttribute('data-blog-lang'), 'zh-TW');
  assert.equal(mockWindow.__vettalonBlogMetrics.getState().slug, slug3);
  assert.equal(mockWindow.__vettalonBlogMetrics.getState().lang, 'zh-TW');

  // Drive transition to non-article index via popstate -> unmounts article and tears down metrics.
  mockWindow.location.pathname = '/blog/';
  mockWindow.dispatchEvent(new mockWindow.Event('popstate'));
  assert.equal(currentArticle, null);
  assert.equal(mockWindow.__vettalonBlogMetrics.getState(), null);
  assert.equal(intervals.size, 0);

  // Cleanup restores history wrappers cleanly without error.
  detach();
  assert.equal(events.length, 0);
});
