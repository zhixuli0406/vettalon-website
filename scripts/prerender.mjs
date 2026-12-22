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
const { PLAN } = await import(join(root, 'src/plan.js'));
const { cases } = await import(join(root, 'src/evidence/cases.js'));
const { homepageEvidence } = await import(join(root, 'src/evidence/homepage.js'));
const { render } = await import(join(root, 'dist-server/entry-server.js'));
const { downloadCopy } = await import(join(root, 'src/download-copy.js'));
const { DESKTOP_VERSION } = await import(join(root, 'src/downloads.js'));
const { RULES, RULES_VERSION } = await import(join(root, 'src/data/rules.js'));
const { AGENTS } = await import(join(root, 'src/data/agents.js'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function orgFor(locale) {
  const isEn = locale === 'en';
  return {
    '@type': 'Organization',
    name: isEn ? LEGAL_NAME_EN : LEGAL_NAME_ZH,
    legalName: LEGAL_NAME_EN,
    alternateName: isEn ? LEGAL_NAME_ZH : LEGAL_NAME_EN,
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
    softwareVersion: '0.10.0',
    license: 'https://www.apache.org/licenses/LICENSE-2.0',
    description: isEn
      ? 'Open-source Apache-2.0 Rust CLI (macOS & Linux only, no license check). toolchain audit/pin runs 100% offline across 7 AI coding agent control planes and 33 deterministic tc-rules-4 rules with zero LLM calls; optional --profile deep sends selected code to user-configured models (or local Ollama) and hunt queries public registries and OSV.'
      : '開源 Apache-2.0 Rust 命令列工具（僅支援 macOS 與 Linux，不含 Windows，無授權檢核）。toolchain audit/pin 提供 100% 離線、零 LLM 呼叫之 7 大 AI Agent 控制面 33 條 tc-rules-4 規則稽核；選用 --profile deep 會依設定連至雲端模型（或本機 Ollama），hunt 會查詢公開套件登錄處與 OSV。',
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
      ? `Commercial desktop app (${DESKTOP_VERSION}), local dashboard, and enterprise reports for code audit and review. Requires online license verification at activation and every 30 days. Desktop ${DESKTOP_VERSION} does not yet embed the CLI v0.10.0 (tc-rules-4) 33-rule toolchain control-plane core.`
      : `商業版桌面 App（現行版本 ${DESKTOP_VERSION}）、本機儀表板與企業報告。啟用與每 30 天須連網核對授權；現行 Desktop ${DESKTOP_VERSION} 尚未內嵌 CLI v0.10.0（tc-rules-4）33 條工具鏈控制面核心。`,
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
          version: RULES_VERSION,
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
          title: '33 AI Coding Agent Security Rules (tc-rules-4) | Vettalon',
          description: 'Complete reference for all 33 deterministic offline rules (ST001-ST005, TC001-TC014, MC001-MC007, PN001-PN004, CF001-CF003) auditing 7 AI coding agent ecosystems.',
        }
      : {
          title: '33 條 AI Coding Agent 控制面規則百科（tc-rules-4）｜Vettalon',
          description: '完整收錄 Vettalon toolchain audit 全部 33 條離線確定性規則（ST001–ST005、TC001–TC014、MC001–MC007、PN001–PN004、CF001–CF003），涵蓋 7 大 AI Agent 與修復指引。',
        };
  }
  if (page.startsWith('evidence')) {
    const item = cases.find(c => page === 'evidence/' + c.id);
    return { title: (item ? item.package + ' · ' + (item.cve ?? item.ghsa) + ' | ' : '') + (locale === 'en' ? 'Evidence wall | Vettalon' : '證據牆｜Vettalon'), description: item ? item.summary[locale] : (locale === 'en' ? 'Public case evidence with sources, methods, and verification limits.' : '公開逐案證據，附來源、測試方法與驗證限制。') };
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
  const ogImage = `${SITE_URL}/${locale === 'en' ? 'og-en.png' : 'og-zh.png'}?v=v010`;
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
    `<meta property="og:type" content="website" />`,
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

const PAGES = ['', 'rules', 'download', ...LEGAL_PAGES, 'evidence', ...cases.map(c => 'evidence/' + c.id)];

async function writePage(locale, page) {
  const lm = LOCALE_META[locale];
  const appHtml = render(locale, page);
  const html = template
    .replace('<!--app-head-->', headFor(locale, page))
    .replace('<!--app-html-->', appHtml)
    .replace('<html lang="zh-Hant">', `<html lang="${lm.lang}">`);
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
        `    <changefreq>monthly</changefreq>\n    <priority>${!u.page ? '1.0' : u.page === 'rules' ? '0.9' : u.page.startsWith('evidence') ? '0.7' : '0.3'}</priority>\n  </url>`,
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
  return (
    `# Vettalon\n\n` +
    `> ${c.meta.description}\n\n` +
    `${L('官網', 'Site')}: ${SITE_URL}/${locale === 'en' ? 'en/' : ''}\n` +
    `${L('規則百科（33 條）', 'Rules encyclopedia (33 rules)')}: ${SITE_URL}${pagePath(locale, 'rules')}\n` +
    `${L('原始碼', 'Source')}: ${GITHUB}\n` +
    `${L('桌面 App 下載', 'Desktop app download')}: ${SITE_URL}${downloadPath(locale)} (${downloadCopy[locale].metaDescription})\n\n` +
    `## ${L('7 大 AI Agent 控制面與 33 條離線規則', '7 AI Agent Control Planes & 33 Offline Rules')} (${RULES_VERSION})\n` +
    `${L('CLI v0.10.0 邊界', 'CLI v0.10.0 boundary')}: ${L('Apache-2.0 開源、macOS & Linux（不含 Windows）、toolchain audit/pin 與預設本機靜態掃描 100% 離線不連網且無授權檢核（--profile deep 依設定連雲端模型或本機 Ollama；hunt 查詢公開套件登錄處與 OSV）', 'Open Source Apache-2.0, macOS & Linux only (no Windows); toolchain audit/pin (33 control-plane rules) and default local static scan run 100% offline with zero license check (--profile deep contacts user-configured cloud models or local Ollama; hunt queries public registries and OSV)')}\n` +
    `${L(`桌面 App ${DESKTOP_VERSION} 邊界`, `Desktop App ${DESKTOP_VERSION} boundary`)}: ${L('Apple Silicon Mac / Windows / Linux（不支援 Intel Mac）、啟用及每 30 天授權檢核、尚未內嵌 CLI v0.10.0（tc-rules-4）33 條工具鏈控制面核心', 'Apple Silicon Mac / Windows / Linux (no Intel Macs), online license check at activation and every 30 days, does not yet embed the CLI v0.10.0 (tc-rules-4) 33-rule toolchain control-plane core')}\n` +
    `${L('涵蓋 Agent', 'Covered agents')}: ${AGENTS.map((a) => `${a.id} (${a.kinds.join('/')})`).join(', ')}\n` +
    RULES.map((r) => `- ${r.id} [${r.severity.toUpperCase()}]: ${locale === 'en' ? r.name.en : r.name.zh} (${SITE_URL}${pagePath(locale, 'rules')}#${r.id})`).join('\n') +
    `\n\n## ${L('核心能力', 'Capabilities')}\n` +
    c.product.cards.map((x) => `- ${x.name}: ${x.desc}`).join('\n') +
    `\n\n## ${L('價格', 'Pricing')}\n` +
    c.editions.cards.map((x) => `- ${x.name}: ${x.price}. ${x.priceNote}`).join('\n') +
    `\n${c.editions.note}\n${c.editions.support.rule}\n` +
    `${L('服務條款', 'Terms')}: ${SITE_URL}${pagePath(locale, 'terms')} · ` +
    `${L('隱私權政策', 'Privacy')}: ${SITE_URL}${pagePath(locale, 'privacy')} · ` +
    `${L('退款政策', 'Refunds')}: ${SITE_URL}${pagePath(locale, 'refund')} · ` +
    `${L('支援期與安全更新', 'Support and security updates')}: ${SITE_URL}${pagePath(locale, 'support')}` +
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
