// Prerender both locales to static HTML and generate SEO/GEO files.
// Runs after `vite build` (client) and `vite build --ssr` (server bundle).
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { serializeJsonLd } from './json-ld.mjs';
import { validateDossierFiles } from './evidence-artifacts.mjs';
import { validatePairedBundleFiles } from './evidence-bundles.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const dist = join(root, 'dist');

const { content, LOCALE_META, SITE_URL, GITHUB, BUY_PRO, BUY_TEAM, downloadPath, pagePath } = await import(join(root, 'src/i18n.js'));
const { legal, LEGAL_PAGES, LEGAL_NAME_EN, LEGAL_NAME_ZH } = await import(join(root, 'src/legal.js'));
const { PLAN, TAX_ID } = await import(join(root, 'src/plan.js'));
const { cases } = await import(join(root, 'src/evidence/cases.js'));
const { homepageEvidence } = await import(join(root, 'src/evidence/homepage.js'));
const { render } = await import(join(root, 'dist-server/entry-server.js'));
const { downloadCopy } = await import(join(root, 'src/download-copy.js'));
const { DESKTOP_VERSION } = await import(join(root, 'src/downloads.js'));
const { RULES, RULES_VERSION, DEPS_RULES_VERSION, RULES_CATALOG_VERSION } = await import(join(root, 'src/data/rules.js'));
const { AGENTS } = await import(join(root, 'src/data/agents.js'));
const { BLOG_INDEX_META, BLOG_OG_VERSION, BLOG_POSTS, getBlogPost } = await import(join(root, 'src/data/blogPosts.js'));
const { SLOPSQUATTING_CLI_VERSION, SLOPSQUATTING_COPY, SLOPSQUATTING_OG_VERSION, SLOPSQUATTING_PAGE_ID } = await import(
  join(root, 'src/data/slopsquattingScanner.js'),
);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function orgFor(locale) {
  const isEn = locale === 'en';
  return {
    '@type': 'Organization',
    name: isEn ? LEGAL_NAME_EN : LEGAL_NAME_ZH,
    legalName: LEGAL_NAME_EN,
    alternateName: isEn ? LEGAL_NAME_ZH : LEGAL_NAME_EN,
    taxID: TAX_ID,
    url: 'https://www.dudustudio.monster/',
    email: 'info@dudustudio.monster',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '3F., No. 42, Yixin 2nd Rd., Qianzhen Dist.',
      addressLocality: 'Kaohsiung City',
      postalCode: '806002',
      addressCountry: 'TW',
    },
  };
}

function cliApp(locale) {
  const isEn = locale === 'en';
  return {
    '@type': 'SoftwareApplication',
    name: 'Vettalon CLI',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'macOS, Linux (Windows not supported)',
    softwareVersion: '0.16.0',
    license: 'https://www.apache.org/licenses/LICENSE-2.0',
    description: isEn
      ? 'Open-source Apache-2.0 Rust CLI (macOS & Linux only, no license check). toolchain audit/pin (7 AI coding agent control planes, 35 tc-rules-5 rules), deps-check (5 dc-rules-1 Slopsquatting and phantom-dependency rules), single-repo Policy-as-Code (vettalon.policy.toml), and Verified-Only Gate (vettalon.gate/1, N = V + U) run 100% offline with zero LLM calls by default; DC004, DC005, and MC008 are opt-in --online public registry checks; optional --profile deep sends selected code to user-configured models (or local Ollama) and hunt queries public registries and OSV.'
      : '開源 Apache-2.0 Rust 命令列工具（僅支援 macOS 與 Linux，不含 Windows，無授權檢核）。toolchain audit/pin（7 大 AI Agent 控制面、35 條 tc-rules-5 規則）、deps-check（5 條 dc-rules-1 Slopsquatting 與幽靈依賴規則）、單倉 Policy-as-Code（vettalon.policy.toml）與 Verified-Only 實證閘門（vettalon.gate/1，N = V + U）預設 100% 離線、零 LLM 呼叫；DC004、DC005 與 MC008 為 opt-in --online 公開登錄處查詢；選用 --profile deep 會依設定連至雲端模型（或本機 Ollama），hunt 會查詢公開套件登錄處與 OSV。',
    url: SITE_URL + LOCALE_META[locale].path,
    softwareHelp: GITHUB,
    offers: [
      { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Open-source CLI core (Apache-2.0)' },
    ],
    publisher: orgFor(locale),
    inLanguage: isEn ? 'en' : 'zh-Hant',
  };
}

function desktopApp(locale) {
  const isEn = locale === 'en';
  return {
    '@type': 'SoftwareApplication',
    name: 'Vettalon Desktop (Pro / Team)',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'macOS 11+ (Apple Silicon only; Intel Macs not supported), Windows 10/11 (x64), Linux (x86_64)',
    softwareVersion: DESKTOP_VERSION,
    description: isEn
      ? `Commercial desktop app (${DESKTOP_VERSION}), local dashboard, and enterprise reports for code audit and review. Requires online license verification at activation and every 30 days. Desktop ${DESKTOP_VERSION} does not yet embed the CLI v0.10.0 (toolchain audit control-plane expansion), v0.11.0 (tc-rules-5 and deps-check / dc-rules-1), v0.12.0 (Verified-Only Gate), v0.13.0 (Policy-as-Code), or v0.14.0–v0.16.0 (offline MCP assessment and opt-in JS/TS AST slicing) core.`
      : `商業版桌面 App（現行版本 ${DESKTOP_VERSION}）、本機儀表板與企業報告。啟用與每 30 天須連網核對授權；現行 Desktop ${DESKTOP_VERSION} 尚未內嵌 CLI v0.10.0（toolchain audit 控制面擴充）、v0.11.0（tc-rules-5 與 deps-check／dc-rules-1）、v0.12.0（Verified-Only 實證閘門）、v0.13.0（Policy-as-Code）與 v0.14.0–v0.16.0（離線 MCP 評估與選配 JS/TS AST 切片）核心。`,
    url: SITE_URL + downloadPath(locale),
    softwareHelp: GITHUB,
    downloadUrl: SITE_URL + downloadPath(locale),
    offers: [
      { '@type': 'Offer', price: PLAN.proPrice.replace(/\D/g, ''), priceCurrency: 'USD', description: 'Vettalon Pro, one-time purchase', url: BUY_PRO },
      { '@type': 'Offer', price: PLAN.teamPrice.replace(/\D/g, ''), priceCurrency: 'USD', description: `Vettalon Team, per year, ${PLAN.teamSeats} seats`, url: BUY_TEAM },
    ],
    publisher: orgFor(locale),
    inLanguage: isEn ? 'en' : 'zh-Hant',
  };
}

function faqPage(locale) {
  const c = content[locale];
  return {
    '@type': 'FAQPage',
    inLanguage: locale === 'en' ? 'en' : 'zh-Hant',
    mainEntity: c.faq.items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };
}

function jsonLd(locale, page) {
  if (page.startsWith('evidence')) return serializeJsonLd({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: metaFor(locale,page).title, url: SITE_URL + pagePath(locale,page), inLanguage: locale === 'en' ? 'en' : 'zh-Hant' });
  const lang = locale === 'en' ? 'en' : 'zh-Hant';
  const org = orgFor(locale);
  if (page === 'rules') {
    const m = metaFor(locale, page);
    return serializeJsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        org,
        {
          '@type': 'DefinedTermSet',
          name: m.title,
          description: m.description,
          url: SITE_URL + pagePath(locale, page),
          version: RULES_CATALOG_VERSION,
          inLanguage: lang,
          publisher: org,
          hasDefinedTerm: RULES.map((rule) => ({
            '@type': 'DefinedTerm',
            termCode: rule.id,
            name: locale === 'en' ? rule.name.en : rule.name.zh,
            description: locale === 'en' ? rule.trigger.en : rule.trigger.zh,
            url: `${SITE_URL}${pagePath(locale, page)}#${rule.id}`,
          })),
        },
      ],
    });
  }
  if (page === SLOPSQUATTING_PAGE_ID) {
    const m = metaFor(locale, page);
    const url = SITE_URL + pagePath(locale, page);
    return serializeJsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        org,
        {
          '@type': 'WebPage',
          '@id': url,
          name: m.title,
          description: m.description,
          url,
          inLanguage: lang,
          publisher: org,
        },
        {
          '@type': 'SoftwareApplication',
          name: 'Vettalon',
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'macOS, Linux',
          license: 'https://www.apache.org/licenses/LICENSE-2.0',
          softwareVersion: SLOPSQUATTING_CLI_VERSION,
          description: m.description,
          url,
          softwareHelp: GITHUB,
          offers: [
            { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Open-source CLI core (Apache-2.0)' },
          ],
          publisher: org,
          inLanguage: lang,
        },
      ],
    });
  }
  if (page === 'blog') {
    const m = metaFor(locale, page);
    const url = SITE_URL + pagePath(locale, page);
    const publisher = { ...orgFor(locale), name: LEGAL_NAME_EN };
    return serializeJsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        org,
        {
          '@type': ['Blog', 'CollectionPage'],
          '@id': url,
          name: m.title,
          description: m.description,
          url,
          inLanguage: lang,
          publisher,
          blogPost: BLOG_POSTS.map((post) => ({
            '@type': 'TechArticle',
            headline: (post[locale] ?? post.zh).plainTitle,
            description: (post[locale] ?? post.zh).description,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            url: SITE_URL + pagePath(locale, `blog/${post.slug}`),
            image: `${SITE_URL}${post.og[locale]}`,
            inLanguage: lang,
          })),
        },
      ],
    });
  }
  if (page.startsWith('blog/')) {
    const slug = page.slice('blog/'.length);
    const post = getBlogPost(slug);
    const item = post[locale] ?? post.zh;
    const url = SITE_URL + pagePath(locale, page);
    const publisher = { ...orgFor(locale), name: LEGAL_NAME_EN };
    return serializeJsonLd({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: item.plainTitle,
      description: item.description,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      inLanguage: lang,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      image: `${SITE_URL}${post.og[locale]}`,
      ...(post.softwareVersion
        ? {
            about: {
              '@type': 'SoftwareApplication',
              name: 'Vettalon',
              softwareVersion: post.softwareVersion,
            },
          }
        : {}),
      author: {
        '@type': 'Person',
        name: 'Louis Li',
        url: 'https://github.com/zhixuli0406',
      },
      publisher,
    });
  }
  if (page === 'download') return serializeJsonLd({ '@context': 'https://schema.org', '@graph': [org, { '@type': 'WebPage', name: downloadCopy[locale].title, url: SITE_URL + pagePath(locale, page), inLanguage: lang, publisher: org }, desktopApp(locale)] });
  const graph = page
    ? [org, { '@type': 'WebPage', name: legal[locale][page].title, url: SITE_URL + pagePath(locale, page), inLanguage: lang, publisher: org }]
    : [org, cliApp(locale), desktopApp(locale), faqPage(locale)];
  return serializeJsonLd({ '@context': 'https://schema.org', '@graph': graph });
}

// Title/description per page: legal pages use their own, the landing page the site meta.
function metaFor(locale, page) {
  const c = content[locale];
  if (!page) return { title: c.meta.title, description: c.meta.description };
  if (page === 'rules') {
    return locale === 'en'
      ? {
          title: '40 AI Coding Agent & Dependency Security Rules (tc-rules-5 + dc-rules-1) | Vettalon',
          description: 'Complete reference for all 40 rules in Vettalon CLI v0.16.0: 35 toolchain audit rules (tc-rules-5: ST001-ST005, TC001-TC015, MC001-MC008, PN001-PN004, CF001-CF003) across 7 AI coding agents, 5 deps-check rules (dc-rules-1: DC001-DC005), single-repo Policy-as-Code (vettalon.policy.toml), and Verified-Only Gate (vettalon.gate/1). 100% offline by default; DC004, DC005, and MC008 are opt-in --online.',
        }
      : {
          title: '40 條 AI Agent 控制面與依賴防禦規則百科（tc-rules-5 + dc-rules-1）｜Vettalon',
          description: '完整收錄 Vettalon CLI v0.16.0 全部 40 條規則：toolchain audit 35 條（tc-rules-5：ST001–ST005、TC001–TC015、MC001–MC008、PN001–PN004、CF001–CF003）、deps-check 5 條（dc-rules-1：DC001–DC005）、單倉 Policy-as-Code（vettalon.policy.toml）與 Verified-Only 實證閘門（vettalon.gate/1）。預設 100% 離線零 LLM 呼叫；DC004、DC005 與 MC008 為 opt-in --online。',
        };
  }
  if (page === SLOPSQUATTING_PAGE_ID) {
    const sm = (SLOPSQUATTING_COPY[locale] ?? SLOPSQUATTING_COPY.zh).meta;
    return { title: sm.title, description: sm.description };
  }
  if (page.startsWith('evidence')) {
    const item = cases.find(c => page === 'evidence/' + c.id);
    return { title: (item ? item.package + ' · ' + (item.cve ?? item.ghsa) + ' | ' : '') + (locale === 'en' ? 'Evidence wall | Vettalon' : '證據牆｜Vettalon'), description: item ? item.summary[locale] : (locale === 'en' ? 'Public case evidence with sources, methods, and verification limits.' : '公開逐案證據，附來源、測試方法與驗證限制。') };
  }
  if (page === 'blog') {
    const bm = BLOG_INDEX_META[locale] ?? BLOG_INDEX_META.zh;
    return { title: bm.metaTitle, description: bm.metaDescription };
  }
  if (page.startsWith('blog/')) {
    const post = getBlogPost(page.slice('blog/'.length));
    const item = post[locale] ?? post.zh;
    return {
      title: item.plainTitle + (locale === 'en' ? ' | Vettalon Blog' : '｜Vettalon 技術文章'),
      description: item.description,
    };
  }
  if (page === 'download') return { title: downloadCopy[locale].title + (locale === 'en' ? ' | ' : '｜') + 'Vettalon', description: downloadCopy[locale].metaDescription };
  const doc = legal[locale][page];
  return { title: doc.title + (locale === 'en' ? ' | ' : '｜') + 'Vettalon', description: doc.metaDescription };
}

function headFor(locale, page) {
  const c = content[locale];
  const lm = LOCALE_META[locale];
  const m = metaFor(locale, page);
  const url = SITE_URL + pagePath(locale, page);
  const altZh = SITE_URL + pagePath('zh', page);
  const altEn = SITE_URL + pagePath('en', page);
  const isBlogArticle = page.startsWith('blog/');
  const blogPost = isBlogArticle ? getBlogPost(page.slice('blog/'.length)) : null;
  const ogType = isBlogArticle ? 'article' : 'website';
  const ogImage =
    page === 'blog'
      ? `${SITE_URL}/og/blog/index-${locale}.png?v=${BLOG_OG_VERSION}`
      : page === SLOPSQUATTING_PAGE_ID
        ? `${SITE_URL}/og/blog/${SLOPSQUATTING_PAGE_ID}-${locale}.png?v=${SLOPSQUATTING_OG_VERSION}`
        : isBlogArticle && blogPost
          ? `${SITE_URL}${blogPost.og[locale]}`
          : `${SITE_URL}/${locale === 'en' ? 'og-en.png' : 'og-zh.png'}?v=v010`;
  const articleMeta =
    isBlogArticle && blogPost
      ? [
          `<meta property="article:published_time" content="${blogPost.publishedAt}" />`,
          `<meta property="article:modified_time" content="${blogPost.updatedAt}" />`,
          `<meta property="article:section" content="${esc(blogPost.category[locale])}" />`,
        ]
      : [];
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="keywords" content="${esc(c.meta.keywords)}" />`,
    `<meta name="author" content="${esc(locale === 'en' ? LEGAL_NAME_EN : LEGAL_NAME_ZH)}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="zh-Hant" href="${altZh}" />`,
    `<link rel="alternate" hreflang="en" href="${altEn}" />`,
    `<link rel="alternate" hreflang="x-default" href="${altZh}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    ...articleMeta,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:site_name" content="Vettalon" />`,
    `<meta property="og:locale" content="${lm.ogLocale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
    `<script type="application/ld+json">${jsonLd(locale, page)}</script>`,
  ].join('\n    ');
}

const template = await readFile(join(dist, 'index.html'), 'utf8');

const PAGES = [
  '',
  'rules',
  SLOPSQUATTING_PAGE_ID,
  'blog',
  ...BLOG_POSTS.map((p) => 'blog/' + p.slug),
  'download',
  ...LEGAL_PAGES,
  'evidence',
  ...cases.map((c) => 'evidence/' + c.id),
];

async function writePage(locale, page) {
  const lm = LOCALE_META[locale];
  const appHtml = render(locale, page);
  const html = template
    .replace('<!--app-head-->', headFor(locale, page))
    .replace('<!--app-html-->', appHtml)
    .replace('<html lang="zh-Hant"', `<html lang="${lm.lang}"`);
  const path = pagePath(locale, page);
  const dir = join(dist, path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), html);
  console.log(`prerendered ${locale} → ${path}`);
}

for (const locale of Object.keys(LOCALE_META)) {
  for (const page of PAGES) await writePage(locale, page);
}

// Validate copied public artifacts and generate records only from the reviewed manifest.
await validateDossierFiles(cases, dist);
await validatePairedBundleFiles(cases, dist);
await mkdir(join(dist,'evidence/records'), { recursive: true });
for (const item of cases) await writeFile(join(dist,'evidence/records',item.id + '.json'), JSON.stringify(item,null,2) + '\n');
await writeFile(join(dist,'evidence/records/index.json'), JSON.stringify(cases,null,2) + '\n');

// ── SEO/GEO files ──────────────────────────────────────────────────────────
const urls = PAGES.flatMap((page) =>
  Object.keys(LOCALE_META).map((locale) => ({ page, loc: SITE_URL + pagePath(locale, page) })),
);

const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n` +
        `    <xhtml:link rel="alternate" hreflang="zh-Hant" href="${SITE_URL}${pagePath('zh', u.page)}" />\n` +
        `    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${pagePath('en', u.page)}" />\n` +
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${pagePath('zh', u.page)}" />\n` +
        `    <changefreq>monthly</changefreq>\n    <priority>${!u.page ? '1.0' : u.page === 'rules' || u.page === SLOPSQUATTING_PAGE_ID ? '0.9' : u.page === 'blog' || u.page.startsWith('blog/') ? '0.8' : u.page.startsWith('evidence') ? '0.7' : '0.3'}</priority>\n  </url>`,
    )
    .join('\n') +
  `\n</urlset>\n`;
await writeFile(join(dist, 'sitemap.xml'), sitemap);

const robots =
  `# Vettalon — ${SITE_URL}\n` +
  `User-agent: *\nAllow: /\n\n` +
  `# AI / GEO crawlers are welcome to read and cite this site.\n` +
  ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-Web', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'CCBot', 'Bytespider', 'Applebot-Extended']
    .map((b) => `User-agent: ${b}\nAllow: /`)
    .join('\n') +
  `\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
await writeFile(join(dist, 'robots.txt'), robots);

// llms.txt — short machine-readable index for AI search (GEO).
function llms(locale) {
  const c = content[locale];
  const L = (zh, en) => (locale === 'en' ? en : zh);
  const tcRules = RULES.filter((r) => r.category !== 'DC');
  const dcRules = RULES.filter((r) => r.category === 'DC');
  return (
    `# Vettalon\n\n` +
    `> ${c.meta.description}\n\n` +
    `${L('官網', 'Site')}: ${SITE_URL}/${locale === 'en' ? 'en/' : ''}\n` +
    `${L('規則百科（40 條）', 'Rules encyclopedia (40 rules)')}: ${SITE_URL}${pagePath(locale, 'rules')}\n` +
    `${L('離線 Slopsquatting 掃描器指南（npm / PyPI / Cargo）', 'Offline Slopsquatting Scanner Guide (npm, PyPI, Cargo)')}: ${SITE_URL}${pagePath(locale, SLOPSQUATTING_PAGE_ID)}\n` +
    `${L('技術文章', 'Technical blog')}: ${SITE_URL}${pagePath(locale, 'blog')}\n` +
    `${L('原始碼', 'Source')}: ${GITHUB}\n` +
    `${L('桌面 App 下載', 'Desktop app download')}: ${SITE_URL}${downloadPath(locale)} (${downloadCopy[locale].metaDescription})\n\n` +
    `## ${L('7 大 AI Agent 控制面與依賴防禦 40 條規則', '7 AI Agent Control Planes & Dependency Defense — 40 Rules')} (${RULES_CATALOG_VERSION})\n` +
    `${L('CLI v0.16.0 邊界', 'CLI v0.16.0 boundary')}: ${L('Apache-2.0 開源、macOS & Linux（不含 Windows）、無授權檢核；toolchain audit/pin（35 條 tc-rules-5，含 TC015、MC008 與 MC002 npm/PyPI 擴展）、vettalon deps-check .（5 條 dc-rules-1）、單倉 Policy-as-Code（vettalon.policy.toml，schema_version = 1，canonical policy_digest）、Verified-Only 實證閘門（vettalon.gate/1，exit 0/1/2，SARIF 2.1.0 分母守恆 N = V + U）、離線 Docker MCP 評估、選配 JS/TS AST 切片與預設本機靜態掃描預設 100% 離線零 LLM 呼叫；DC004、DC005 與 MC008 為 opt-in --online 查詢公開登錄處；--profile deep 依設定連雲端模型或本機 Ollama；hunt 查詢公開套件登錄處與 OSV', 'Open Source Apache-2.0, macOS & Linux only (no Windows), zero license check; toolchain audit/pin (35 tc-rules-5 rules including TC015, MC008, and MC002 npm/PyPI launchers), vettalon deps-check . (5 dc-rules-1 rules), single-repo Policy-as-Code (vettalon.policy.toml, schema_version = 1, canonical policy_digest), Verified-Only Gate (vettalon.gate/1, exit 0/1/2, SARIF 2.1.0 conservation N = V + U), offline Docker MCP assessment, opt-in JS/TS AST slicing, and default local static scan run 100% offline with zero LLM calls by default; DC004, DC005, and MC008 are opt-in --online public registry checks; --profile deep contacts user-configured cloud models or local Ollama; hunt queries public registries and OSV')}\n` +
    `${L('GitHub Actions 狀態', 'GitHub Actions status')}: ${L('vettalon-action v1.3.0（@v1）已正式上線，支援四模式（scan、toolchain、deps-check、verification-gate）、policy 輸入、選配 JS/TS AST 切片（ast-slice-mode：off／shadow／strict）、40 碼 commit SHA 釘選與完整 0/1/2 退出碼契約；遇 exit 2 錯誤嚴禁上傳 SARIF（macOS／Linux runner，Windows 明確拒跑）', 'vettalon-action v1.3.0 (@v1) supports four modes (scan, toolchain, deps-check, verification-gate), policy input, opt-in JS/TS AST slicing (ast-slice-mode: off/shadow/strict), 40-char commit SHA pinning, and the full 0/1/2 exit code contract; exit 2 blocks SARIF upload (macOS & Linux runners; Windows runners fail closed)')}\n` +
    `${L(`桌面 App ${DESKTOP_VERSION} 邊界`, `Desktop App ${DESKTOP_VERSION} boundary`)}: ${L('Apple Silicon Mac / Windows / Linux（不支援 Intel Mac）、啟用及每 30 天授權檢核、尚未內嵌 CLI v0.10.0（toolchain audit 控制面擴充）、v0.11.0（tc-rules-5 與 deps-check／dc-rules-1）、v0.12.0（Verified-Only 實證閘門）、v0.13.0（Policy-as-Code）與 v0.14.0–v0.16.0（離線 MCP 評估與選配 JS/TS AST 切片）核心', 'Apple Silicon Mac / Windows / Linux (no Intel Macs), online license check at activation and every 30 days, does not yet embed the CLI v0.10.0 (toolchain audit control-plane expansion), v0.11.0 (tc-rules-5 and deps-check / dc-rules-1), v0.12.0 (Verified-Only Gate), v0.13.0 (Policy-as-Code), or v0.14.0–v0.16.0 (offline MCP assessment and opt-in JS/TS AST slicing) core')}\n` +
    `${L('涵蓋 Agent', 'Covered agents')}: ${AGENTS.map((a) => `${a.id} (${a.kinds.join('/')})`).join(', ')}\n\n` +
    `### ${L(`控制面規則（${RULES_VERSION}，${tcRules.length} 條）`, `Control-Plane Rules (${RULES_VERSION}, ${tcRules.length} rules)`)}\n` +
    tcRules.map((r) => `- ${r.id} [${r.severity.toUpperCase()}${r.optInOnline ? ' · opt-in --online' : ''}]: ${locale === 'en' ? r.name.en : r.name.zh} (${SITE_URL}${pagePath(locale, 'rules')}#${r.id})`).join('\n') +
    `\n\n### ${L(`Slopsquatting 與幽靈依賴防禦規則（${DEPS_RULES_VERSION}，${dcRules.length} 條 · vettalon deps-check .）`, `Slopsquatting & Phantom Dependency Rules (${DEPS_RULES_VERSION}, ${dcRules.length} rules · vettalon deps-check .)`)}\n` +
    dcRules.map((r) => `- ${r.id} [${r.severity.toUpperCase()}${r.optInOnline ? ' · opt-in --online' : ''}]: ${locale === 'en' ? r.name.en : r.name.zh} (${SITE_URL}${pagePath(locale, 'rules')}#${r.id})`).join('\n') +
    `\n\n## ${L('核心能力', 'Capabilities')}\n` +
    c.product.cards.map((x) => `- ${x.name}: ${x.desc}`).join('\n') +
    `\n\n## ${L('價格', 'Pricing')}\n` +
    c.editions.cards.map((x) => `- ${x.name}: ${x.price}. ${x.priceNote}`).join('\n') +
    `\n${c.editions.note}\n${c.editions.support.rule}\n` +
    `${L('服務條款', 'Terms')}: ${SITE_URL}${pagePath(locale, 'terms')} · ` +
    `${L('隱私權政策', 'Privacy')}: ${SITE_URL}${pagePath(locale, 'privacy')} · ` +
    `${L('退款政策', 'Refunds')}: ${SITE_URL}${pagePath(locale, 'refund')} · ` +
    `${L('支援期與安全更新', 'Support and security updates')}: ${SITE_URL}${pagePath(locale, 'support')}` +
    `\n\n## ${L('技術文章', 'Technical Blog')}\n` +
    `${L('列表頁', 'Blog index')}: ${SITE_URL}${pagePath(locale, 'blog')}\n` +
    BLOG_POSTS.map((post) => {
      const item = post[locale] ?? post.zh;
      return `- ${item.plainTitle} (${post.publishedAt}): ${item.description} — ${SITE_URL}${pagePath(locale, `blog/${post.slug}`)}`;
    }).join('\n') +
    `\n\n## ${L('案例證據', 'Case evidence')}\n` +
    homepageEvidence(cases, c.benchmarks.items).items.map((x) => `- ${x.v} ${x.k}: ${x.d}`).join('\n') +
    `\n\n## FAQ\n` +
    c.faq.items.map((x) => `### ${x.q}\n${x.a}`).join('\n\n') +
    `\n`
  );
}
await writeFile(join(dist, 'llms.txt'), llms('zh'));
await writeFile(join(dist, 'llms-full.txt'), llms('zh') + '\n---\n\n' + llms('en'));

console.log('SEO files: sitemap.xml, robots.txt, llms.txt, llms-full.txt');
