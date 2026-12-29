import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { content } from '../src/i18n.js';
import { legal } from '../src/legal.js';
import { downloadCopy } from '../src/download-copy.js';
import { TOOLCHAIN_DEMO } from '../src/data/toolchainDemo.js';
import { BLOG_INDEX_META } from '../src/data/blogPosts.js';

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

const stripTags = (html) =>
  html
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

test('non-#editions surfaces align strictly to CLI v0.19.0 and vettalon-action v1.3.1', async () => {
  const rulesSrc = await readFile('src/data/rules.js', 'utf8');
  assert.doesNotMatch(rulesSrc, /v0\.11\.0/, 'src/data/rules.js must not retain stale v0.11.0 header');
  assert.match(rulesSrc, /v0\.19\.0/, 'src/data/rules.js must reference CLI v0.19.0');

  assert.equal(TOOLCHAIN_DEMO.installCommand, 'npm i -g vettalon@0.19.0');
  assert.match(TOOLCHAIN_DEMO.caption.zh, /v0\.19\.0/);
  assert.match(TOOLCHAIN_DEMO.caption.en, /v0\.19\.0/);

  for (const locale of ['zh', 'en']) {
    assert.match(BLOG_INDEX_META[locale].eyebrow, /CLI v0\.19\.0/);
    assert.match(BLOG_INDEX_META[locale].ogCategory, /CLI v0\.19\.0/);
    assert.doesNotMatch(BLOG_INDEX_META[locale].eyebrow, /v0\.11\.0/);
    assert.doesNotMatch(BLOG_INDEX_META[locale].ogCategory, /v0\.11\.0/);

    assert.equal(downloadCopy[locale].cli.cmd, 'npm i -g vettalon@0.19.0');
    assert.match(downloadCopy[locale].cli.body, /v0\.19\.0/);
    assert.doesNotMatch(downloadCopy[locale].cli.body, /v0\.11\.0|v0\.13\.0/);

    const nonEditionsCopy = JSON.stringify({
      meta: content[locale].meta,
      hero: content[locale].hero,
      product: content[locale].product,
      how: content[locale].how,
      faq: content[locale].faq,
      contact: content[locale].contact,
      footer: content[locale].footer,
    });
    assert.doesNotMatch(nonEditionsCopy, /v0\.11\.0|v0\.13\.0|v0\.17\.0|v1\.2\.0|v1\.3\.0/, `${locale} non-editions i18n copy has stale version`);
    assert.match(nonEditionsCopy, /v0\.19\.0/, `${locale} non-editions i18n copy must reference v0.19.0`);
    assert.match(nonEditionsCopy, /vettalon-action v1\.3\.1/, `${locale} non-editions i18n copy must reference vettalon-action v1.3.1`);
  }

  // Homepage rendered <main> excluding the byte-frozen #editions section must have zero stale v0.11.0 or v0.13.0 references.
  for (const [locale, file] of [['zh', 'dist/index.html'], ['en', 'dist/en/index.html']]) {
    const html = await readFile(file, 'utf8');
    const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    const withoutEditions = mainHtml.replace(/<section class="sect editions" id="editions"[\s\S]*?<\/section>/, '');
    assert.doesNotMatch(withoutEditions, /\bv?0\.11\.0\b|\bv?0\.13\.0\b|\bv1\.2\.0\b/, `${file} non-#editions main has stale CLI/action version`);
    assert.doesNotMatch(withoutEditions, /CLI v0\.16\.0|vettalon@0\.16\.0/, `${file} presents a stale current CLI release`);
    assert.ok(withoutEditions.includes('v0.19.0'), `${file} non-#editions main missing v0.19.0`);
    assert.ok(withoutEditions.includes('npm i -g vettalon@0.19.0'), `${file} missing npm i -g vettalon@0.19.0`);
    assert.ok(withoutEditions.includes('v1.3.1'), `${file} missing vettalon-action v1.3.1`);
    assert.match(html, /class="nav__stamp mono"[^>]*><span>CLI v0\.19\.0<\/span><span> · ACT v1\.3\.1<\/span>/, `${file} nav versions`);
    const languageScope = locale === 'zh' ? 'Python、JavaScript 與 TypeScript' : 'Python, JavaScript, and TypeScript';
    const editionFaq = content[locale].faq.items.find(({ a }) => a.includes('CLI v0.19.0'));
    assert.ok(editionFaq?.a.includes(languageScope), `${file} edition FAQ must cover all supported target languages`);
    const matrix = mainHtml.match(/<section\b[^>]*id="open-core-matrix"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.ok(matrix.includes(languageScope), `${file} CLI comparison must cover all supported target languages`);

    // Frozen #editions section must match origin/main byte-for-byte.
    const editionsHtml = html.match(/<section class="sect editions" id="editions"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.equal(Buffer.byteLength(editionsHtml), FROZEN_EDITIONS[locale].bytes, `${locale} #editions byte length drifted`);
    assert.equal(
      createHash('sha256').update(editionsHtml).digest('hex'),
      FROZEN_EDITIONS[locale].sha256,
      `${locale} #editions SHA-256 drifted`,
    );
  }

  for (const localePath of ['dist', 'dist/en']) {
    for (const page of ['rules', 'download', 'offline-slopsquatting-scanner']) {
      const file = `${localePath}/${page}/index.html`;
      const html = await readFile(file, 'utf8');
      const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
      assert.match(html, /class="nav__stamp mono"[^>]*><span>CLI v0\.19\.0<\/span><span> · ACT v1\.3\.1<\/span>/, `${file} nav versions`);
      assert.doesNotMatch(mainHtml, /\bv?0\.11\.0\b|\bv1\.2\.0\b|CLI v0\.16\.0|vettalon@0\.16\.0/, `${file} has a stale current version`);
      assert.ok(mainHtml.includes('v0.19.0'), `${file} must reference CLI v0.19.0`);
    }
  }

  const llms = await readFile('dist/llms.txt', 'utf8');
  const llmsFull = await readFile('dist/llms-full.txt', 'utf8');
  assert.ok(llms.includes('CLI v0.19.0 邊界'));
  assert.ok(llms.includes('vettalon-action v1.3.1（@v1）'));
  assert.ok(llms.includes('npm i -g vettalon@0.19.0'));
  assert.ok(llmsFull.includes('CLI v0.19.0 boundary'));
  assert.ok(llmsFull.includes('vettalon-action v1.3.1 (@v1)'));
  assert.ok(llmsFull.includes('npm i -g vettalon@0.19.0'));

  for (const [file, text, expectedSections] of [
    ['dist/llms.txt', llms, 1],
    ['dist/llms-full.txt', llmsFull, 2],
  ]) {
    const pricingSections = [...text.matchAll(/^## (?:價格|Pricing)\n([\s\S]*?)(?=^## )/gm)];
    assert.equal(pricingSections.length, expectedSections, `${file} pricing section count`);
    for (const [, pricing] of pricingSections) {
      assert.doesNotMatch(pricing, /\bv0\.11\.0\b/, `${file} pricing contains the old CLI version`);
      assert.equal((pricing.match(/\bCLI v0\.19\.0\b/g) ?? []).length, 2, `${file} pricing must label the CLI card and boundary with the current version`);
    }
  }
});

test('/terms/, /refund/, and /support/ explicitly name Polar Software, Inc. (MoR) and /terms/ §6 & §8 name Verified-Only Gate (vettalon.gate/1)', async () => {
  for (const locale of ['zh', 'en']) {
    const termsSections = legal[locale].terms.sections;
    const sec3 = JSON.stringify(termsSections[2]);
    const sec6 = JSON.stringify(termsSections[5]);
    const sec8 = JSON.stringify(termsSections[7]);

    assert.match(sec3, /Polar Software, Inc\./, `${locale} /terms/ §3 must name Polar Software, Inc.`);
    assert.match(sec3, /Merchant of Record/, `${locale} /terms/ §3 must state Merchant of Record`);
    assert.match(sec6, /Verified-Only/, `${locale} /terms/ §6 must name Verified-Only Gate`);
    assert.match(sec6, /vettalon\.gate\/1/, `${locale} /terms/ §6 must name vettalon.gate/1`);
    assert.match(sec8, /Verified-Only/, `${locale} /terms/ §8 must name Verified-Only Gate`);
    assert.match(sec8, /vettalon\.gate\/1/, `${locale} /terms/ §8 must name vettalon.gate/1`);

    const refundText = JSON.stringify(legal[locale].refund);
    assert.match(refundText, /Polar Software, Inc\./, `${locale} /refund/ must name Polar Software, Inc.`);
    assert.match(refundText, /Merchant of Record/, `${locale} /refund/ must state Merchant of Record`);

    const supportText = JSON.stringify(legal[locale].support);
    assert.match(supportText, /Polar Software, Inc\./, `${locale} /support/ must name Polar Software, Inc.`);
    assert.match(supportText, /Merchant of Record/, `${locale} /support/ must state Merchant of Record`);
  }

  for (const [locale, page] of [
    ['zh', 'terms'],
    ['en', 'terms'],
    ['zh', 'refund'],
    ['en', 'refund'],
    ['zh', 'support'],
    ['en', 'support'],
  ]) {
    const file = locale === 'en' ? `dist/en/${page}/index.html` : `dist/${page}/index.html`;
    const html = await readFile(file, 'utf8');
    const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    assert.ok(!mainHtml.includes('`'), `${file} must not expose raw markdown backticks inside <main>`);
    const text = stripTags(mainHtml);
    assert.ok(text.includes('Polar Software, Inc.'), `${file} rendered page missing Polar Software, Inc.`);
    assert.ok(text.includes('Merchant of Record'), `${file} rendered page missing Merchant of Record`);
    if (page === 'terms') {
      assert.ok(text.includes('vettalon.gate/1'), `${file} rendered /terms/ missing vettalon.gate/1`);
      assert.ok(text.includes('Verified-Only'), `${file} rendered /terms/ missing Verified-Only`);
    }
  }
});

test('Contact enterprise copy distinguishes open-source CLI reproduction/fix checks and preserves legal email policy', async () => {
  for (const locale of ['zh', 'en']) {
    const enterprise = content[locale].contact.options[1];
    assert.match(enterprise.d, /Apache-2\.0/, `${locale} Contact enterprise copy must clarify Apache-2.0 open-source CLI boundary`);
    assert.match(
      enterprise.d,
      locale === 'zh' ? /已內建於 Apache-2\.0 開源 CLI/ : /already included in the Apache-2\.0 open-source CLI/i,
      `${locale} Contact enterprise copy must clarify reproduction and fix checks are not paid-only`,
    );
    assert.equal(enterprise.href, 'mailto:info@dudustudio.monster');
  }

  for (const file of ['dist/index.html', 'dist/en/index.html']) {
    const html = await readFile(file, 'utf8');
    assert.doesNotMatch(html, /louis\.li@dudustudio\.monster|Founding 10|fonts\.googleapis|fonts\.gstatic|googletagmanager|google-analytics/i);
  }
});
