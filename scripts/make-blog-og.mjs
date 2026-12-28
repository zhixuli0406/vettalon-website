// Generate 1200x630 bilingual OG PNG cards for /blog/, /en/blog/, and all published blog articles.
// Uses self-hosted Uncut Sans and Prism dark slate-teal surface (#142126 + 6px #0C7580 accent rail).
// Usage: node scripts/make-blog-og.mjs (set CHROME=/path/to/chrome to override)

import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BLOG_INDEX_META, BLOG_POSTS } from '../src/data/blogPosts.js';
import { SLOPSQUATTING_COPY, SLOPSQUATTING_PAGE_ID } from '../src/data/slopsquattingScanner.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public/og/blog');

const FORBIDDEN_OG_PATTERNS = [
  /10\s*秒/,
  /\bin seconds\b/i,
  /零誤報/,
  /100%\s*攔截/,
  /CLI\s*支援\s*Windows/i,
  /DuDuClaw/i,
];

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function assertCleanOgText(label, text) {
  for (const pattern of FORBIDDEN_OG_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(`Forbidden OG phrase ${pattern} detected in ${label}`);
    }
  }
}

function buildBlogOgHtml({ lang, category, title, tags, routePath }) {
  assertCleanOgText(`${routePath} (${lang})`, `${category} ${title} ${tags.join(' ')}`);

  const fontDataUri = `data:font/woff2;base64,${readFileSync(join(root, 'public/fonts/UncutSans-Variable.woff2')).toString('base64')}`;
  const markDataUri = `data:image/png;base64,${readFileSync(join(root, 'public/brand/vettalon-mark.png')).toString('base64')}`;
  const lines = title.split('\n').map((line) => line.trim()).filter(Boolean);
  const titleHtml = lines.map((line) => `<span class="title-line">${esc(line)}</span>`).join('');
  const tagsHtml = tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('');
  const isEn = lang === 'en';
  const titleFontSize = isEn ? (lines.length >= 3 ? '49px' : '54px') : (lines.length >= 3 ? '46px' : '52px');

  return `<!doctype html>
<html lang="${isEn ? 'en' : 'zh-Hant'}">
<head>
<meta charset="utf-8" />
<title>Vettalon Blog OG (${esc(lang)})</title>
<style>
  @font-face {
    font-family: 'Uncut Sans';
    src: url('${fontDataUri}') format('woff2');
    font-weight: 300 700;
    font-style: normal;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    background: #142126;
    color: #F0F4EE;
    font-family: 'Uncut Sans', 'PingFang TC', 'Noto Sans TC', system-ui, sans-serif;
    position: relative;
    padding: 58px 64px 54px 70px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .rail {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 6px;
    background: #0C7580;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .brand-plinth {
    width: 48px;
    height: 48px;
    background: #EEF4F3;
    display: grid;
    place-items: center;
    padding: 5px;
    flex-shrink: 0;
  }
  .brand-plinth img {
    width: 38px;
    height: 38px;
    object-fit: contain;
  }
  .brand-name {
    font-size: 28px;
    font-weight: 600;
    letter-spacing: -0.03em;
    color: #F0F4EE;
  }
  .category-pill {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: #7DCFD2;
    border: 1px solid #3A5D66;
    background: rgba(12, 117, 128, 0.16);
    padding: 8px 16px;
    white-space: nowrap;
  }
  .center {
    display: flex;
    flex-direction: column;
    gap: 28px;
    margin-block: 8px;
  }
  h1 {
    font-size: ${titleFontSize};
    line-height: ${isEn ? '1.2' : '1.26'};
    font-weight: 600;
    letter-spacing: ${isEn ? '-0.03em' : '-0.02em'};
    color: #F0F4EE;
    max-width: 1040px;
  }
  .title-line {
    display: block;
  }
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  .tag {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 16px;
    font-weight: 600;
    color: #EEF4F3;
    background: #1B2C31;
    border: 1px solid #3A5253;
    border-left: 3px solid #0C7580;
    padding: 7px 14px;
    white-space: nowrap;
  }
  .foot {
    padding-top: 22px;
    border-top: 1px solid #2D4449;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 16px;
    color: #9EB5C2;
  }
  .foot__url {
    color: #7DCFD2;
    font-weight: 600;
  }
</style>
</head>
<body>
  <div class="rail"></div>
  <header class="top">
    <div class="brand">
      <div class="brand-plinth"><img src="${markDataUri}" alt="" /></div>
      <span class="brand-name">Vettalon</span>
    </div>
    <span class="category-pill">${esc(category)}</span>
  </header>
  <main class="center">
    <h1>${titleHtml}</h1>
    <div class="tags">${tagsHtml}</div>
  </main>
  <footer class="foot">
    <span class="foot__url">vettalon.dudustudio.monster${esc(routePath)}</span>
    <span>Apache-2.0 · Dudu Technology Ltd.</span>
  </footer>
</body>
</html>
`;
}

function findChrome() {
  if (process.env.CHROME && existsSync(process.env.CHROME)) {
    return process.env.CHROME;
  }
  const pathDirs = (process.env.PATH || '').split(delimiter).filter(Boolean);
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'Google Chrome']) {
    for (const dir of pathDirs) {
      const candidate = join(dir, name);
      if (existsSync(candidate)) return candidate;
    }
  }
  const macDefault = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (existsSync(macDefault)) return macDefault;
  if (process.platform === 'darwin') {
    try {
      const bundles = execFileSync(
        'mdfind',
        ["kMDItemCFBundleIdentifier == 'com.google.Chrome'"],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
      )
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      for (const bundle of bundles) {
        const candidate = join(bundle, 'Contents', 'MacOS', 'Google Chrome');
        if (existsSync(candidate)) return candidate;
      }
    } catch {
      // Spotlight query unavailable; fall through.
    }
  }
  return undefined;
}

function renderHtmlToPng(chrome, htmlPath, outPng) {
  const profile = mkdtempSync(join(tmpdir(), 'vettalon-blog-og-'));
  try {
    execFileSync(
      chrome,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        `--user-data-dir=${profile}`,
        '--window-size=1200,630',
        `--screenshot=${outPng}`,
        pathToFileURL(htmlPath).href,
      ],
      { stdio: 'pipe' },
    );
    chmodSync(outPng, 0o644);
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}

export function generateBlogOgImages() {
  const chrome = findChrome();
  if (!chrome) {
    throw new Error('make-blog-og: no Chrome binary found; set CHROME=/path/to/chrome');
  }

  mkdirSync(outDir, { recursive: true });
  const workDir = mkdtempSync(join(tmpdir(), 'vettalon-blog-og-html-'));

  const jobs = [
    {
      name: 'index-zh',
      lang: 'zh',
      category: BLOG_INDEX_META.zh.ogCategory,
      title: BLOG_INDEX_META.zh.ogTitle,
      tags: BLOG_INDEX_META.zh.ogTags,
      routePath: '/blog/',
      out: join(outDir, 'index-zh.png'),
    },
    {
      name: 'index-en',
      lang: 'en',
      category: BLOG_INDEX_META.en.ogCategory,
      title: BLOG_INDEX_META.en.ogTitle,
      tags: BLOG_INDEX_META.en.ogTags,
      routePath: '/en/blog/',
      out: join(outDir, 'index-en.png'),
    },
    {
      name: `${SLOPSQUATTING_PAGE_ID}-zh`,
      lang: 'zh',
      category: SLOPSQUATTING_COPY.zh.meta.ogCategory,
      title: SLOPSQUATTING_COPY.zh.meta.ogTitle,
      tags: SLOPSQUATTING_COPY.zh.meta.ogTags,
      routePath: `/${SLOPSQUATTING_PAGE_ID}/`,
      out: join(outDir, `${SLOPSQUATTING_PAGE_ID}-zh.png`),
    },
    {
      name: `${SLOPSQUATTING_PAGE_ID}-en`,
      lang: 'en',
      category: SLOPSQUATTING_COPY.en.meta.ogCategory,
      title: SLOPSQUATTING_COPY.en.meta.ogTitle,
      tags: SLOPSQUATTING_COPY.en.meta.ogTags,
      routePath: `/en/${SLOPSQUATTING_PAGE_ID}/`,
      out: join(outDir, `${SLOPSQUATTING_PAGE_ID}-en.png`),
    },
  ];

  for (const post of BLOG_POSTS) {
    for (const lang of ['zh', 'en']) {
      jobs.push({
        name: `${post.slug}-${lang}`,
        lang,
        category: post.ogCategory,
        title: post[lang].ogTitle,
        tags: post.ogTags,
        routePath: lang === 'en' ? '/en/blog/' : '/blog/',
        out: join(outDir, `${post.slug}-${lang}.png`),
      });
    }
  }

  try {
    for (const job of jobs) {
      const htmlPath = join(workDir, `${job.name}.html`);
      writeFileSync(htmlPath, buildBlogOgHtml(job), 'utf8');
      renderHtmlToPng(chrome, htmlPath, job.out);
      console.log(`make-blog-og: wrote ${job.out}`);
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  generateBlogOgImages();
}
