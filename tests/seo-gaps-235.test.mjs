import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { parseRoute } from '../src/route.js';
import { DESKTOP_VERSION } from '../src/downloads.js';
import {
  SLOPSQUATTING_CLI_VERSION,
  SLOPSQUATTING_INSTALL_CMD,
  SLOPSQUATTING_OG_VERSION,
  SLOPSQUATTING_PAGE_ID,
} from '../src/data/slopsquattingScanner.js';

const GAP_ROUTES = [
  {
    page: SLOPSQUATTING_PAGE_ID,
    zhPath: '/offline-slopsquatting-scanner/',
    enPath: '/en/offline-slopsquatting-scanner/',
  },
  {
    page: 'blog/github-actions-scan-cursor-rules-claude-md-sarif-vettalon',
    zhPath: '/blog/github-actions-scan-cursor-rules-claude-md-sarif-vettalon/',
    enPath: '/en/blog/github-actions-scan-cursor-rules-claude-md-sarif-vettalon/',
  },
  {
    page: 'blog/zero-llm-offline-ai-coding-agent-security-scanner-vettalon',
    zhPath: '/blog/zero-llm-offline-ai-coding-agent-security-scanner-vettalon/',
    enPath: '/en/blog/zero-llm-offline-ai-coding-agent-security-scanner-vettalon/',
  },
];

const FROZEN_EDITIONS = {
  zh: {
    bytes: 12212,
    sha256: 'e1ca56b9906faccca36f3646144f115d4c92e2703661bf16ba1368798c115f1f',
  },
  en: {
    bytes: 12634,
    sha256: '4e1911f42ccdc50b509b3d419216c491b635c2fc10da63734c49fe84c466d219',
  },
};

test('route parser maps all 6 SEO Gap #2/#3/#5 paths accurately in zh and en', () => {
  for (const r of GAP_ROUTES) {
    assert.deepEqual(parseRoute(r.zhPath), { locale: 'zh', page: r.page });
    assert.deepEqual(parseRoute(r.enPath), { locale: 'en', page: r.page });
  }
});

test('all 6 new pages enforce self canonical, bidirectional hreflang, language switcher, strict CSP, and sitemap/llms inclusion', async () => {
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const llms = await readFile('dist/llms.txt', 'utf8');
  const llmsFull = await readFile('dist/llms-full.txt', 'utf8');

  for (const r of GAP_ROUTES) {
    const zhAbs = `https://vettalon.dudustudio.monster${r.zhPath}`;
    const enAbs = `https://vettalon.dudustudio.monster${r.enPath}`;
    assert.ok(sitemap.includes(`<loc>${zhAbs}</loc>`), `sitemap.xml missing ${zhAbs}`);
    assert.ok(sitemap.includes(`<loc>${enAbs}</loc>`), `sitemap.xml missing ${enAbs}`);
    assert.ok(llms.includes(zhAbs), `llms.txt missing ${zhAbs}`);
    assert.ok(llmsFull.includes(zhAbs) && llmsFull.includes(enAbs), `llms-full.txt missing ${r.page}`);

    for (const [locale, path, otherPath, otherLang] of [
      ['zh', r.zhPath, r.enPath, 'en'],
      ['en', r.enPath, r.zhPath, 'zh-Hant'],
    ]) {
      const file = `dist${path}index.html`;
      const html = await readFile(file, 'utf8');
      const canonical = `https://vettalon.dudustudio.monster${path}`;

      assert.ok(html.includes(`<link rel="canonical" href="${canonical}" />`), `${file} canonical mismatch`);
      assert.ok(html.includes(`<link rel="alternate" hreflang="zh-Hant" href="${zhAbs}" />`), `${file} zh hreflang missing`);
      assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${enAbs}" />`), `${file} en hreflang missing`);
      assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${zhAbs}" />`), `${file} x-default hreflang missing`);
      assert.match(html, new RegExp(`href="${otherPath}"\\s+hreflang="${otherLang}"`, 'i'), `${file} language switcher mismatch`);

      // Strict CSP hygiene: 0 inline style=, 0 <style>, 0 executable inline <script>, 0 onclick=, 0 Google Fonts CDN
      const nonJsonLdScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(
        (m) => !/type=["']application\/ld\+json["']/i.test(m[1]),
      );
      for (const [, attrs, body] of nonJsonLdScripts) {
        assert.match(attrs, /\bsrc=["']/, `${file} must not emit executable inline <script>`);
        assert.equal(body.trim(), '', `${file} external script tag must have empty inline body`);
      }
      const htmlWithoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
      assert.doesNotMatch(htmlWithoutScripts, /<[a-zA-Z][^>]*\sstyle\s*=/i, `${file} must not contain inline style=`);
      assert.doesNotMatch(htmlWithoutScripts, /<style\b/i, `${file} must not contain <style>`);
      assert.doesNotMatch(htmlWithoutScripts, /\bonclick\s*=/i, `${file} must not contain onclick=`);
      assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic|SmartScreen|仍要執行|Run anyway|\/Users\/|\/Volumes\//i, `${file} leaked forbidden string`);

      const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
      const mainWithoutPre = mainHtml.replace(/<pre\b[\s\S]*?<\/pre>/g, '');
      assert.ok(!mainWithoutPre.includes('`'), `${file} exposed raw markdown backtick`);
      assert.ok(!mainWithoutPre.includes('**'), `${file} exposed raw markdown bold marker`);
      assert.ok(locale === 'zh' || locale === 'en');
    }
  }
});

test('Gap #2 landing page preserves empirical details and exposes current release pins, SoftwareApplication JSON-LD, OG image, and Plausible events', async () => {
  const scannerSrc = await readFile('src/components/SlopsquattingScannerPage.jsx', 'utf8');
  assert.match(scannerSrc, /copyText/);
  assert.match(scannerSrc, /selectNodeText/);
  assert.match(scannerSrc, /role="status" aria-live="polite"/);
  assert.match(scannerSrc, /trackEvent\('cta_copy_install'/);
  assert.match(scannerSrc, /trackEvent\('cta_github_repo'/);
  assert.doesNotMatch(scannerSrc, /navigator\.clipboard\.writeText/);
  assert.doesNotMatch(scannerSrc, /\bstyle=\{\{/);

  const nginx = await readFile('nginx.conf', 'utf8');
  assert.match(nginx, /location \^~ \/offline-slopsquatting-scanner\/ \{\s*try_files \$uri \$uri\/ =404;\s*\}/);
  assert.match(nginx, /location \^~ \/en\/offline-slopsquatting-scanner\/ \{\s*try_files \$uri \$uri\/ =404;\s*\}/);

  for (const [locale, file] of [
    ['zh', 'dist/offline-slopsquatting-scanner/index.html'],
    ['en', 'dist/en/offline-slopsquatting-scanner/index.html'],
  ]) {
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes('hero-stage scanner-hero'), `${file} missing Direction C slateDark hero`);
    assert.ok(!html.includes('v3-dot-grid'), `${file} must not emit retired dot-grid class`);
    assert.ok(html.includes('data-qa-hero="true"'), `${file} missing data-qa-hero`);
    assert.ok(html.includes('data-qa-primary-cta="true"'), `${file} missing data-qa-primary-cta`);
    assert.ok(html.includes(`<meta property="og:image" content="https://vettalon.dudustudio.monster/og/blog/${SLOPSQUATTING_PAGE_ID}-${locale}.png?v=${SLOPSQUATTING_OG_VERSION}" />`), `${file} missing OG image`);

    // Native HTML comparison table (never PNG)
    assert.ok(html.includes('<table class="data-table scanner-table">'), `${file} missing native HTML comparison table`);

    // Dual-layer inline SVG strictly depicting CLI behavior (zero Desktop, zero style=)
    const svgMatch = html.match(/<svg class="scanner-flow-svg"[\s\S]*?<\/svg>/);
    assert.ok(svgMatch, `${file} missing inline dual-layer SVG`);
    const svg = svgMatch[0];
    assert.ok(svg.includes('DC001–DC003'), `${file} SVG missing offline DC001-DC003`);
    assert.ok(svg.includes('DC004') && svg.includes('DC005'), `${file} SVG missing opt-in --online DC004/DC005`);
    assert.doesNotMatch(svg, /Desktop|桌面/i, `${file} SVG must depict CLI behavior only, never Desktop`);
    assert.doesNotMatch(svg, /\sstyle\s*=/i, `${file} SVG must not contain inline style=`);

    // Current release pins and empirical facts from the approved R3 spec.
    for (const token of [
      SLOPSQUATTING_INSTALL_CMD,
      'vettalon-action@5dc4aa825a1d4953553211797b423ea21f8135f1 # v1.3.1',
      'version: v0.19.0',
      'vettalon/releases/tag/v0.19.0',
      'v0.17.0',
      "upload-sarif: 'false'",
      'Incomplete: …',
      'incomplete_reasons',
      'mal_index_absent:npm',
      '--exclude-scope',
      'registries.private_npm_scopes',
      `desktop-v${DESKTOP_VERSION}`,
      locale === 'zh' ? '首次啟用' : 'first activation',
      'VerifiedGate',
    ]) {
      const decoded = html.replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
      assert.ok(decoded.includes(token), `${file} missing empirical detail: ${token}`);
    }

    // Visible FAQ has 3 items
    assert.equal((html.match(/class="scanner-faq__item"/g) || []).length, 3, `${file} must render 3 visible FAQ items`);

    // JSON-LD SoftwareApplication with version 0.19.0
    const ldRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(ldRaw, `${file} missing JSON-LD`);
    const ld = JSON.parse(ldRaw);
    const app = ld['@graph'].find((n) => n['@type'] === 'SoftwareApplication');
    assert.ok(app, `${file} JSON-LD missing SoftwareApplication`);
    assert.equal(app.name, 'Vettalon');
    assert.equal(app.applicationCategory, 'DeveloperApplication');
    assert.equal(app.operatingSystem, 'macOS, Linux');
    assert.equal(app.license, 'https://www.apache.org/licenses/LICENSE-2.0');
    assert.equal(app.softwareVersion, SLOPSQUATTING_CLI_VERSION);

    // OG image PNG dimensions & mode
    for (const dir of ['public/og/blog', 'dist/og/blog']) {
      const ogFile = `${dir}/${SLOPSQUATTING_PAGE_ID}-${locale}.png`;
      const png = await readFile(ogFile);
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', ogFile);
      assert.equal(png.readUInt32BE(16), 1200, `${ogFile} width`);
      assert.equal(png.readUInt32BE(20), 630, `${ogFile} height`);
    }
    const info = await stat(`public/og/blog/${SLOPSQUATTING_PAGE_ID}-${locale}.png`);
    assert.equal(info.mode & 0o777, 0o644);
  }
});

test('Gap #3 and #5 blog pages emit TechArticle softwareVersion 0.15.0, exact empirical boundaries, and zero tc-rules-4 / 33 Rules labels', async () => {
  for (const slug of [
    'github-actions-scan-cursor-rules-claude-md-sarif-vettalon',
    'zero-llm-offline-ai-coding-agent-security-scanner-vettalon',
  ]) {
    for (const locale of ['zh', 'en']) {
      const prefix = locale === 'en' ? 'en/' : '';
      const file = `dist/${prefix}blog/${slug}/index.html`;
      const html = await readFile(file, 'utf8');
      const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';

      assert.doesNotMatch(mainHtml, /\btc-rules-4\b|33\s*Rules|33\s*條規則/i, `${file} must not expose retired tc-rules-4 / 33 Rules`);
      assert.ok(mainHtml.includes('class="blog-toc-desktop"'), `${file} missing desktop sticky TOC`);
      assert.ok(mainHtml.includes('class="blog-toc-mobile"'), `${file} missing mobile collapsible TOC`);
      assert.ok(mainHtml.includes('data-blog-sentinel="90"'), `${file} missing 90% scroll sentinel`);

      const ldRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
      const ld = JSON.parse(ldRaw);
      assert.equal(ld['@type'], 'TechArticle');
      assert.equal(ld.about?.softwareVersion, '0.15.0');
      const footerCta = html.match(/<section class="blog-cta"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';
      assert.ok(footerCta.includes('npm i -g vettalon@0.19.0'), `${file} footer CTA must align to v0.19.0`);
    }
  }

  // Gap #3 specific facts
  const gap3Zh = await readFile('dist/blog/github-actions-scan-cursor-rules-claude-md-sarif-vettalon/index.html', 'utf8');
  const gap3En = await readFile('dist/en/blog/github-actions-scan-cursor-rules-claude-md-sarif-vettalon/index.html', 'utf8');
  assert.ok(gap3Zh.includes('20a54ba4fe2d2af492fef501d7302566194159fa'));
  assert.ok(gap3Zh.includes('N = V + U'));
  assert.ok(gap3Zh.includes('vettalon.policy.toml'));
  assert.ok(gap3Zh.includes('v0.19.0') && gap3En.includes('v0.19.0'), 'Gap #3 must align latest release reference to v0.19.0');

  // Gap #5 specific facts (7 AST slicing caps, 48 clean-room cases, Codex M1/M2/M3 privacy & Desktop boundaries)
  const gap5Zh = await readFile('dist/blog/zero-llm-offline-ai-coding-agent-security-scanner-vettalon/index.html', 'utf8');
  const gap5En = await readFile('dist/en/blog/zero-llm-offline-ai-coding-agent-security-scanner-vettalon/index.html', 'utf8');
  for (const token of [
    '512 KiB',
    'AST depth 128',
    '32 files per slice',
    '4 import edges',
    '150 ms',
    '16 MiB',
    'TP 12 / FP 0 / FN 0 / TN 12',
    'Desktop v0.7.0',
    'registries.private_npm_scopes',
    'replaces the entire policy list',
    'Ollama',
    'https://api.typesafe.ai',
    'first activation',
    'startup update checks',
    'article baseline',
  ]) {
    assert.ok(gap5En.includes(token), `Gap #5 en missing ${token}`);
  }
  assert.doesNotMatch(gap5En, /first launch/i, 'Gap #5 en must use first activation, not first launch');
  for (const token of ['會覆寫整份政策清單', 'Ollama', 'https://api.typesafe.ai', '首次啟用授權', '本文基準']) {
    assert.ok(gap5Zh.includes(token), `Gap #5 zh missing ${token}`);
  }
});

test('R2 Codex L1/L2 and Design P1/P2 fixes hold in source, CSS, and prerendered HTML', async () => {
  // L1: Gap #2 SVG bridge routes to Right Step 1 (y=97), not horizontal y=196 into Step 2
  const scannerSrc = await readFile('src/components/SlopsquattingScannerPage.jsx', 'utf8');
  assert.match(scannerSrc, /d="M 508 197 L 540 197 L 540 97 L 570 97"/);

  // L2: prerender.mjs metaFor() has no duplicate unreachable SLOPSQUATTING_PAGE_ID block
  const prerenderSrc = await readFile('scripts/prerender.mjs', 'utf8');
  const metaForSrc = prerenderSrc.slice(prerenderSrc.indexOf('function metaFor('), prerenderSrc.indexOf('function headFor('));
  assert.equal((metaForSrc.match(/if \(page === SLOPSQUATTING_PAGE_ID\)/g) || []).length, 1);

  // Design P1-2 & P2-1 CSS rules
  const prismCss = await readFile('src/prism/prism.css', 'utf8');
  assert.match(prismCss, /\.inline-code--nowrap\s*\{\s*white-space:\s*nowrap;\s*\}/);
  assert.match(prismCss, /h1 \.inline-code[\s\S]*?background:\s*transparent;/);
  assert.match(prismCss, /\.scanner-hero__title[\s\S]*?text-wrap:\s*balance;/);

  // Design P2-2 & P2-3 in prerendered Gap #2 HTML
  const gap2Zh = await readFile('dist/offline-slopsquatting-scanner/index.html', 'utf8');
  const gap2En = await readFile('dist/en/offline-slopsquatting-scanner/index.html', 'utf8');
  assert.ok(gap2Zh.includes('OPEN-SOURCE RUST CLI (APACHE-2.0) · MACOS &amp; LINUX'));
  assert.ok(gap2Zh.includes('inline-code-plain mono'));
  assert.ok(gap2Zh.includes('inline-code--nowrap'));
  assert.doesNotMatch(gap2Zh, /左欄|右欄/);
  assert.doesNotMatch(gap2En, /Left Lane|Right Lane/);
});

test('frozen #editions section remains byte-for-byte identical in both zh and en', async () => {
  for (const [locale, file] of [
    ['zh', 'dist/index.html'],
    ['en', 'dist/en/index.html'],
  ]) {
    const html = await readFile(file, 'utf8');
    const editionsHtml = html.match(/<section class="sect editions" id="editions"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.equal(Buffer.byteLength(editionsHtml), FROZEN_EDITIONS[locale].bytes, `${locale} #editions byte length drifted`);
    assert.equal(
      createHash('sha256').update(editionsHtml).digest('hex'),
      FROZEN_EDITIONS[locale].sha256,
      `${locale} #editions SHA-256 drifted`,
    );
  }
});
