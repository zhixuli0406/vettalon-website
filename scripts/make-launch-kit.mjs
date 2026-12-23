// Generate the v0.10.0 Launch Visual Kit:
// 1. Bilingual 1200x630 OG cards (public/og-zh.png, public/og-en.png, plus public/og.png copy)
//    aligned with Wave 1 Spec Section 3.2.C (Engineer-First Evidence style),
//    derived directly from src/data/toolchainDemo.js as the single source of truth.
// 2. Flat 20px GitHub README SVG badge (public/badges/toolchain-audited.svg).
// Usage: node scripts/make-launch-kit.mjs  (set CHROME=/path/to/chrome to override)

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TOOLCHAIN_DEMO } from '../src/data/toolchainDemo.js';
import { RULES } from '../src/data/rules.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const badgeOut = join(root, 'public/badges/toolchain-audited.svg');
const TOOLCHAIN_RULE_COUNT = RULES.filter((rule) => rule.category !== 'DC').length;

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildReadmeBadgeSvg() {
  const rightLabel = `audited · ${TOOLCHAIN_RULE_COUNT} rules`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="264" height="20" role="img" aria-label="vettalon toolchain: ${rightLabel}">
  <title>vettalon toolchain: ${rightLabel}</title>
  <g shape-rendering="crispEdges">
    <rect width="136" height="20" fill="#142126"/>
    <rect x="136" width="128" height="20" fill="#0C7580"/>
  </g>
  <g fill="#FFFFFF" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, Liberation Mono, monospace" font-size="11" font-weight="600">
    <text x="68" y="14">vettalon toolchain</text>
    <text x="200" y="14">${rightLabel}</text>
  </g>
</svg>
`;
}

function buildOgHtml({ lang, titleLine1, titleLine2, subtitle }) {
  const fontDataUri = `data:font/woff2;base64,${readFileSync(join(root, 'public/fonts/UncutSans-Variable.woff2')).toString('base64')}`;
  const markDataUri = `data:image/png;base64,${readFileSync(join(root, 'public/brand/vettalon-mark.png')).toString('base64')}`;

  const groupsHtml = TOOLCHAIN_DEMO.items
    .map((item) => {
      const hitsHtml = item.findings
        .map(
          (finding) => `
          <div class="term-hit">
            <span class="sev sev--${esc(finding.severity.toLowerCase())}">${esc(finding.severity)}</span>
            <span class="rule">${esc(finding.rule)}</span>
            <span class="msg">${esc(finding.ogSummary || finding.summary)}</span>
          </div>`,
        )
        .join('');
      return `
      <div class="term-group">
        <div class="term-file">
          <span>${esc(item.path)}</span>
          <span class="term-kind">${esc(item.agent)}:${esc(item.kind)}</span>
        </div>
        ${hitsHtml}
      </div>`;
    })
    .join('');

  const refSummary = TOOLCHAIN_DEMO.references
    .slice(0, 2)
    .map((ref) => ref.id)
    .join(' · ');
  const syntheticBadge = TOOLCHAIN_DEMO.isSynthetic
    ? '<span class="term-pill term-pill--synthetic">SYNTHETIC PREVIEW</span>'
    : '<span class="term-pill">OFFLINE</span>';
  const summaryParts = TOOLCHAIN_DEMO.summaryLine.split(/\s*\|\s*/);
  const summaryStats = summaryParts.slice(0, 2).join('  ·  ');
  const exitText = summaryParts.find((part) => /^exit\s+\d+/i.test(part)) || TOOLCHAIN_DEMO.summaryLine;

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>Vettalon OG Card (${lang})</title>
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
    display: grid;
    grid-template-columns: 536px 1fr;
  }
  .rail {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: linear-gradient(180deg, #7DCFD2 0%, #0C7580 100%);
  }
  .left {
    padding: 56px 32px 52px 64px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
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
  }
  .brand-plinth img {
    width: 38px;
    height: 38px;
    object-fit: contain;
  }
  .brand-name {
    font-size: 26px;
    font-weight: 600;
    letter-spacing: -0.03em;
    color: #F0F4EE;
  }
  .brand-tag {
    margin-left: auto;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 13px;
    font-weight: 600;
    color: #7DCFD2;
    border: 1px solid #345363;
    padding: 4px 10px;
  }
  .copy {
    margin-top: 28px;
  }
  h1 {
    font-size: ${lang === 'en' ? '45px' : '43px'};
    line-height: 1.18;
    font-weight: 600;
    letter-spacing: -0.03em;
    color: #F0F4EE;
  }
  h1 span {
    display: block;
    color: #7DCFD2;
  }
  .sub {
    margin-top: 18px;
    font-size: 17px;
    line-height: 1.6;
    color: #B2C6C2;
  }
  .metrics {
    margin-top: 28px;
    padding-top: 18px;
    border-top: 1px solid #2E484D;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 15.5px;
    font-weight: 600;
    color: #EEF4F3;
    letter-spacing: 0.01em;
  }
  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 13.5px;
    color: #9EB5C2;
  }
  .right {
    padding: 48px 52px 48px 20px;
    display: flex;
    align-items: stretch;
  }
  .term {
    width: 100%;
    background: #102B48;
    border: 1px solid #345363;
    display: flex;
    flex-direction: column;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  .term-head {
    padding: 14px 18px;
    border-bottom: 1px solid #28465D;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 13px;
    color: #9EB5C2;
  }
  .term-head strong {
    color: #EEF4F3;
    font-weight: 600;
    white-space: nowrap;
  }
  .term-pill {
    padding: 2px 7px;
    border: 1px solid #3F6D7D;
    color: #7DCFD2;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.03em;
    white-space: nowrap;
  }
  .term-pill--synthetic {
    border-color: #CC8B2D;
    color: #F2C97D;
  }
  .term-body {
    padding: 24px 20px 18px;
    display: flex;
    flex-direction: column;
    gap: 18px;
    flex: 1;
    justify-content: flex-start;
  }
  .term-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 16px;
    border-bottom: 1px solid rgba(158, 181, 194, 0.16);
  }
  .term-group:last-of-type {
    border-bottom: 0;
    padding-bottom: 0;
  }
  .term-summary {
    margin-top: auto;
    padding-top: 14px;
    border-top: 1px solid rgba(158, 181, 194, 0.22);
    font-size: 12.5px;
    font-weight: 600;
    color: #B2C6C2;
  }
  .term-file {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 12.5px;
    font-weight: 600;
    color: #EEF4F3;
  }
  .term-kind {
    font-size: 11.5px;
    font-weight: 400;
    color: #9EB5C2;
  }
  .term-hit {
    display: grid;
    grid-template-columns: 48px 54px 1fr;
    gap: 9px;
    align-items: baseline;
    font-size: 12.5px;
    line-height: 1.38;
  }
  .sev {
    display: inline-block;
    text-align: center;
    padding: 1px 4px;
    font-size: 11px;
    font-weight: 700;
    color: #FFFFFF;
  }
  .sev--high { background: #B4532A; }
  .sev--low { background: #0C7580; }
  .rule {
    color: #7DCFD2;
    font-weight: 700;
  }
  .msg {
    color: #EEF4F3;
    white-space: nowrap;
  }
  .term-foot {
    padding: 13px 18px;
    border-top: 1px solid #28465D;
    background: rgba(7, 22, 40, 0.45);
    display: flex;
    justify-content: space-between;
    font-size: 12.5px;
    color: #7DCFD2;
    font-weight: 600;
  }
</style>
</head>
<body>
  <div class="rail"></div>
  <section class="left">
    <div>
      <div class="brand">
        <div class="brand-plinth"><img src="${markDataUri}" alt="" /></div>
        <span class="brand-name">Vettalon</span>
        <span class="brand-tag">${esc(TOOLCHAIN_DEMO.rulesVersion)}</span>
      </div>
      <div class="copy">
        <h1>${esc(titleLine1)}<span>${esc(titleLine2)}</span></h1>
        <p class="sub">${esc(subtitle)}</p>
        <p class="metrics">7 Agents · 33 Rules · Zero LLM Calls</p>
      </div>
    </div>
    <div class="foot">
      <span>Apache-2.0 · Dudu Technology Ltd.</span>
      <span>macOS &amp; Linux</span>
    </div>
  </section>
  <section class="right">
    <div class="term">
      <div class="term-head">
        <strong>$ ${esc(TOOLCHAIN_DEMO.auditCommand)}</strong>
        ${syntheticBadge}
      </div>
      <div class="term-body">
        ${groupsHtml}
        <div class="term-summary">${esc(summaryStats)}</div>
      </div>
      <div class="term-foot">
        <span>${esc(refSummary)}</span>
        <span>${esc(exitText)}</span>
      </div>
    </div>
  </section>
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
      // Spotlight query unavailable; fall through to error message.
    }
  }
  return undefined;
}

function renderHtmlToPng(chrome, htmlPath, outPng) {
  const profile = mkdtempSync(join(tmpdir(), 'vettalon-og-'));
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
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}

mkdirSync(dirname(badgeOut), { recursive: true });
writeFileSync(badgeOut, buildReadmeBadgeSvg(), 'utf8');
console.log(`make-launch-kit: wrote ${badgeOut}`);

const chrome = findChrome();
if (!chrome) {
  console.error('make-launch-kit: no Chrome binary found on PATH; set CHROME=/path/to/chrome');
  process.exit(1);
}

const workDir = mkdtempSync(join(tmpdir(), 'vettalon-og-html-'));
const variants = [
  {
    id: 'zh',
    lang: 'zh-Hant',
    titleLine1: '10 秒離線稽核',
    titleLine2: 'AI Agent 控制面',
    subtitle: '開啟陌生專案前，先抓出 hooks、MCP 與規則檔後門。',
    out: join(root, 'public/og-zh.png'),
  },
  {
    id: 'en',
    lang: 'en',
    titleLine1: 'Audit AI Agent',
    titleLine2: 'Configs Offline',
    subtitle: 'Catch pre-trust hooks, MCP shadowing, and rules-file backdoors before opening untrusted repos.',
    out: join(root, 'public/og-en.png'),
  },
];

try {
  for (const variant of variants) {
    const htmlPath = join(workDir, `og-${variant.id}.html`);
    writeFileSync(htmlPath, buildOgHtml(variant), 'utf8');
    renderHtmlToPng(chrome, htmlPath, variant.out);
    console.log(`make-launch-kit: wrote ${variant.out}`);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

copyFileSync(join(root, 'public/og-zh.png'), join(root, 'public/og.png'));
console.log(`make-launch-kit: synced ${join(root, 'public/og.png')}`);
