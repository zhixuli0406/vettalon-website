import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { RULES, RULE_CATEGORIES, RULES_VERSION, DEPS_RULES_VERSION, RULES_CATALOG_VERSION } from '../src/data/rules.js';
import { AGENTS } from '../src/data/agents.js';
import { TOOLCHAIN_DEMO } from '../src/data/toolchainDemo.js';
import { RULES_LEGAL_NOTICE } from '../src/data/rulesLegal.js';
import { legal } from '../src/legal.js';
import { DESKTOP_VERSION } from '../src/downloads.js';
import { render } from '../dist-server/entry-server.js';

test('v0.17.0 rules encyclopedia contains all 40 rules across 6 categories (tc-rules-5 + dc-rules-1)', () => {
  assert.equal(RULES_VERSION, 'tc-rules-5');
  assert.equal(DEPS_RULES_VERSION, 'dc-rules-1');
  assert.equal(RULES_CATALOG_VERSION, 'tc-rules-5 + dc-rules-1');
  assert.equal(RULES.length, 40);
  const byCategory = new Map();
  const ids = new Set();
  for (const rule of RULES) {
    assert.ok(!ids.has(rule.id), `duplicate rule id ${rule.id}`);
    ids.add(rule.id);
    byCategory.set(rule.category, (byCategory.get(rule.category) || 0) + 1);
    assert.ok(rule.name.zh && rule.name.en, rule.id);
    assert.ok(rule.trigger.zh && rule.trigger.en, rule.id);
    assert.ok(rule.remediation.zh && rule.remediation.en, rule.id);
    assert.ok(rule.references.length >= 1, rule.id);
  }
  assert.equal(byCategory.get('ST'), 5);
  assert.equal(byCategory.get('TC'), 15);
  assert.equal(byCategory.get('MC'), 8);
  assert.equal(byCategory.get('PN'), 4);
  assert.equal(byCategory.get('CF'), 3);
  assert.equal(byCategory.get('DC'), 5);
  assert.equal(RULE_CATEGORIES.length, 6);
  assert.equal(RULE_CATEGORIES.reduce((sum, c) => sum + c.count, 0), 40);

  const st005 = RULES.find((r) => r.id === 'ST005');
  assert.ok(st005?.remediationCode?.includes('permissions'));
  assert.ok(st005?.remediationCode?.includes('deny'));

  const mc002 = RULES.find((r) => r.id === 'MC002');
  assert.deepEqual(mc002.severities, ['critical', 'high', 'medium']);
  assert.match(mc002.severityNote.en, /Critical \/ High \/ Medium/);
  assert.match(mc002.severityNote.zh, /Critical \/ High \/ Medium/);
  assert.doesNotMatch(mc002.severityNote.en, /two\+? medium signals/i);
  assert.doesNotMatch(mc002.severityNote.zh, /兩項以上中風險/);
  assert.match(mc002.severityNote.en, /non-MAL OSV/i);
  assert.match(mc002.severityNote.zh, /非 MAL OSV/);
  assert.match(mc002.trigger.en, /PyPI/);
  assert.match(mc002.trigger.en, /uvx/);
  assert.match(mc002.trigger.en, /pipx run/);
  assert.match(mc002.trigger.zh, /PyPI/);

  const tc015 = RULES.find((r) => r.id === 'TC015');
  assert.ok(tc015, 'TC015 must exist');
  assert.deepEqual(tc015.severities, ['critical', 'high', 'medium']);
  assert.match(tc015.severityNote.en, /Critical \/ High \/ Medium/);
  assert.match(tc015.severityNote.zh, /Critical \/ High \/ Medium/);
  assert.doesNotMatch(tc015.trigger.en, /--mal-index-dir/);
  assert.doesNotMatch(tc015.trigger.zh, /--mal-index-dir/);
  assert.match(tc015.trigger.en, /VETTALON_HOME/);
  assert.match(tc015.trigger.zh, /VETTALON_HOME/);

  const dc001 = RULES.find((r) => r.id === 'DC001');
  assert.ok(dc001, 'DC001 must exist');
  assert.deepEqual(dc001.severities, ['critical', 'high']);
  assert.match(dc001.severityNote.en, /Critical \/ High/);
  assert.match(dc001.severityNote.en, /--online/);
  assert.match(dc001.severityNote.zh, /--online/);
  assert.match(dc001.trigger.en, /--mal-index-dir/);
  assert.match(dc001.trigger.en, /~\/\.vettalon\/mal-index/);
  assert.match(dc001.trigger.en, /placeholder.*--online/i);
  assert.match(dc001.trigger.zh, /安全保留套件.*--online/);
  assert.doesNotMatch(dc001.trigger.en, /bundled local/i);
  assert.doesNotMatch(dc001.trigger.zh, /宣告檔與 lockfile/);

  for (const id of ['MC008', 'DC004', 'DC005']) {
    const rule = RULES.find((r) => r.id === id);
    assert.ok(rule?.optInOnline, `${id} must be marked optInOnline`);
    assert.match(rule.name.en, /opt-in --online/);
    assert.match(rule.name.zh, /opt-in --online/);
  }

  for (const id of ['CF001', 'CF002', 'CF003']) {
    const rule = RULES.find((r) => r.id === id);
    assert.ok(rule?.agents.includes('shared'), `${id} must include shared agent`);
  }
});

test('all 7 AI coding agent control planes are defined and rendered on homepage', () => {
  assert.deepEqual(
    AGENTS.map((a) => a.id),
    ['claude', 'codex', 'cursor', 'windsurf', 'vscode', 'gemini', 'shared'],
  );
  const claude = AGENTS.find((a) => a.id === 'claude');
  assert.ok(claude.files.some((f) => f.includes('~/.claude/CLAUDE.md')), 'claude must include ~/.claude/CLAUDE.md');
  for (const agent of AGENTS) {
    for (const fileEntry of agent.files) {
      assert.doesNotMatch(fileEntry, /rules\/\*\*|instructions\/\*\*|clinerules\/\*\*/);
    }
  }
  for (const locale of ['zh', 'en']) {
    const html = render(locale, '');
    assert.ok(html.includes('id="agents"'));
    for (const agent of AGENTS) {
      assert.ok(html.includes(`--agent ${agent.id}`), `${locale} missing ${agent.id}`);
    }
    assert.ok(html.includes('macOS &amp; Linux'));
    assert.ok(html.includes('Open Source · Apache-2.0'));
    assert.ok(html.includes('https://os.duduclaw.dudustudio.monster/'));
    assert.doesNotMatch(html, /gigra|tonelab|@dudustudio(?!\.monster)|志宏|團膳/i);
  }
});

test('prerendered /rules/ and /en/rules/ expose all 40 rule anchors, badge, and verbatim legal notice', async () => {
  for (const [locale, file] of [['zh', 'dist/rules/index.html'], ['en', 'dist/en/rules/index.html']]) {
    const html = await readFile(file, 'utf8');
    for (const rule of RULES) {
      assert.ok(html.includes(`id="${rule.id}"`), `${file} missing anchor ${rule.id}`);
    }
    assert.ok(html.includes('/badges/toolchain-audited.svg'));
    assert.ok(html.includes('vettalon deps-check .'));
    assert.ok(html.includes('--format sarif'));
    assert.doesNotMatch(html, /emit SARIF 2\.1\.0 by default|原生輸出 SARIF 2\.1\.0/);
    assert.doesNotMatch(html, /v0\.10\.1 規劃|planned for v0\.10\.1/i);
    const decodedHtml = html
      .replaceAll('&quot;', '"')
      .replaceAll('&#x27;', "'")
      .replaceAll('&amp;', '&');
    assert.ok(decodedHtml.includes(RULES_LEGAL_NOTICE[locale].body), `${file} must contain full verbatim legal notice`);
    const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    assert.ok(mainHtml.includes('<code class="inline-code mono">'), `${file} must render inline code spans`);
    assert.ok(!mainHtml.includes('`'), `${file} must not expose raw markdown backticks inside <main>`);
    assert.ok(html.includes('DefinedTermSet'));
    assert.ok(html.includes('tc-rules-5 + dc-rules-1'));
    assert.ok(html.includes(locale === 'en' ? 'og-en.png' : 'og-zh.png'));
  }

  for (const file of ['dist/index.html', 'dist/en/index.html']) {
    const html = await readFile(file, 'utf8');
    const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    assert.ok(!mainHtml.includes('`'), `${file} must not expose raw markdown backticks inside <main>`);
    assert.doesNotMatch(html, /v0\.10\.1 規劃|planned for v0\.10\.1/i);
  }

  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  assert.ok(sitemap.includes('https://vettalon.dudustudio.monster/rules/'));
  assert.ok(sitemap.includes('https://vettalon.dudustudio.monster/en/rules/'));

  const llms = await readFile('dist/llms-full.txt', 'utf8');
  assert.ok(llms.includes('/rules/'));
  assert.ok(llms.includes('/en/rules/'));
  for (const id of ['ST001', 'TC015', 'MC008', 'CF003', 'DC001', 'DC002', 'DC003', 'DC004', 'DC005']) {
    assert.ok(llms.includes(id), `llms-full.txt missing ${id}`);
  }
  assert.ok(llms.includes('vettalon deps-check .'));
  assert.ok(llms.includes('vettalon-action v1.3.0'));
});

test('legal pages enforce Kaohsiung jurisdiction, Polar MoR, TypeSafe Jev, and cookieless Plausible', async () => {
  assert.match(JSON.stringify(legal.zh.terms), /臺灣高雄地方法院/);
  assert.doesNotMatch(JSON.stringify(legal.zh.terms), /臺北地方法院/);
  assert.match(JSON.stringify(legal.en.terms), /Taiwan Kaohsiung District Court/);
  assert.doesNotMatch(JSON.stringify(legal.en.terms), /Taipei District Court/);

  assert.match(JSON.stringify(legal.zh.privacy), /api\.typesafe\.ai/);
  assert.match(JSON.stringify(legal.en.privacy), /api\.typesafe\.ai/);
  assert.match(JSON.stringify(legal.zh.privacy), /Polar Software, Inc\./);
  assert.match(JSON.stringify(legal.en.privacy), /Polar Software, Inc\./);
  assert.match(JSON.stringify(legal.zh.privacy), /SHA-256/);
  assert.match(JSON.stringify(legal.en.privacy), /SHA-256/);
  assert.match(JSON.stringify(legal.zh.privacy), /Plausible Analytics.*歐盟處理者.*plausible\.io/);
  assert.match(JSON.stringify(legal.en.privacy), /Plausible Analytics, EU processor, endpoint `plausible\.io`/);

  const nginx = await readFile('nginx.conf', 'utf8');
  assert.ok(nginx.includes('https://plausible.io'));
  assert.doesNotMatch(nginx, /googletagmanager|google-analytics|analytics\.google|fonts\.googleapis|fonts\.gstatic/i);
  const scriptSrcMatch = nginx.match(/script-src\s+([^;]+);/);
  assert.ok(scriptSrcMatch, 'nginx.conf CSP must declare script-src');
  assert.ok(scriptSrcMatch[1].includes("'self'"), 'script-src must allow self');
  assert.ok(scriptSrcMatch[1].includes('https://plausible.io'), 'script-src must allow https://plausible.io');
  assert.ok(!scriptSrcMatch[1].includes('unsafe-inline'), 'script-src must not allow unsafe-inline');
  assert.match(nginx, /connect-src\s+'self'\s+https:\/\/plausible\.io;/);

  const indexHtml = await readFile('dist/index.html', 'utf8');
  assert.ok(indexHtml.includes('<script async src="https://plausible.io/js/pa-Ape6RH7u9Bid2pxTKFbqj.js"></script>'));
  assert.ok(indexHtml.includes('<script src="/plausible-init.js"></script>'));
  assert.ok(!indexHtml.includes('script.tagged-events.js'));
  assert.ok(!indexHtml.includes('data-domain='));
  assert.ok(indexHtml.includes('content="#FFFFFF"'));
  assert.ok(indexHtml.includes('content="#111113"'));
  assert.ok(indexHtml.includes('<meta name="author" content="嘟嘟數位科技有限公司" />'));
  assert.ok(indexHtml.includes('"postalCode":"806002"'));
  assert.ok(indexHtml.includes('"taxID":"94139082"'));

  const plausibleInitJs = await readFile('dist/plausible-init.js', 'utf8');
  assert.ok(plausibleInitJs.includes('window.plausible.init'));
  assert.match(plausibleInitJs, /formSubmissions:\s*false/);
  assert.match(plausibleInitJs, /fileDownloads:\s*false/);
  assert.match(plausibleInitJs, /outboundLinks:\s*false/);

  const ecosystem = JSON.parse(await readFile('src/data/ecosystem.json', 'utf8'));
  assert.equal(ecosystem.analytics.scriptUrl, 'https://plausible.io/js/pa-Ape6RH7u9Bid2pxTKFbqj.js');

  for (const prerenderedFile of ['dist/en/index.html', 'dist/rules/index.html', 'dist/en/rules/index.html']) {
    const html = await readFile(prerenderedFile, 'utf8');
    assert.ok(html.includes('<script async src="https://plausible.io/js/pa-Ape6RH7u9Bid2pxTKFbqj.js"></script>'), `${prerenderedFile} missing Plausible v2 script`);
    assert.ok(html.includes('<script src="/plausible-init.js"></script>'), `${prerenderedFile} missing /plausible-init.js`);
    assert.ok(!html.includes('script.tagged-events.js'), `${prerenderedFile} still references legacy Plausible script`);
  }

  const enIndexHtml = await readFile('dist/en/index.html', 'utf8');
  assert.ok(enIndexHtml.includes('<meta name="author" content="Dudu Technology Ltd." />'));
  assert.ok(enIndexHtml.includes('"@type":"Organization","name":"Dudu Technology Ltd."'));
  assert.ok(enIndexHtml.includes('"postalCode":"806002"'));
  assert.ok(enIndexHtml.includes('"taxID":"94139082"'));

  for (const privacyFile of ['dist/privacy/index.html', 'dist/en/privacy/index.html']) {
    const privacyHtml = await readFile(privacyFile, 'utf8');
    const mainHtml = privacyHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    assert.ok(mainHtml.includes('<code class="inline-code mono">'), `${privacyFile} must render inline code spans`);
    assert.ok(!mainHtml.includes('`'), `${privacyFile} must not expose raw markdown backticks inside <main>`);
  }

  for (const asset of await readdir('dist/assets')) {
    if (!asset.endsWith('.js')) continue;
    const bundle = await readFile(`dist/assets/${asset}`, 'utf8');
    assert.doesNotMatch(bundle, /futurecorp\.tw/i, `dist/assets/${asset} must not bundle unrelated resellerUrl`);
  }
});

test('launch visual kit assets exist with exact dimensions and clean SVG badge', async () => {
  for (const img of ['public/og-zh.png', 'public/og-en.png', 'public/og.png']) {
    const png = await readFile(img);
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', img);
    assert.equal(png.readUInt32BE(16), 1200, `${img} width`);
    assert.equal(png.readUInt32BE(20), 630, `${img} height`);
  }
  const badge = await readFile('public/badges/toolchain-audited.svg', 'utf8');
  assert.ok(badge.includes('height="20"'));
  assert.ok(badge.includes('#142126'));
  assert.ok(badge.includes('#0C7580'));
  assert.ok(badge.includes('vettalon toolchain'));
  assert.ok(badge.includes('audited · 35 rules'));

  const kitScript = await readFile('scripts/make-launch-kit.mjs', 'utf8');
  assert.doesNotMatch(kitScript, /audited · 33 rules/);
  assert.match(kitScript, /TOOLCHAIN_RULE_COUNT/);

  const demoSource = await readFile('src/data/toolchainDemo.js', 'utf8');
  assert.ok(!demoSource.includes('TODO: replace with verbatim'), 'placeholder TODO must be removed after v0.10.0 live capture');
  assert.equal(TOOLCHAIN_DEMO.isSynthetic, false);
  assert.equal(TOOLCHAIN_DEMO.cliVersion, '0.10.0');
  assert.ok(TOOLCHAIN_DEMO.verbatimStdout.en.includes('vettalon toolchain audit (rules tc-rules-4): 3 items, 9 findings'));
  assert.ok(TOOLCHAIN_DEMO.verbatimStdout.en.includes('By severity: high 5, info 3, low 1'));
  assert.ok(TOOLCHAIN_DEMO.verbatimStdout.zh.includes('嚴重度：high 5, info 3, low 1'));

  const llmsFull = await readFile('dist/llms-full.txt', 'utf8');
  assert.ok(llmsFull.includes('CLI v0.17.0 boundary'));
  assert.ok(llmsFull.includes(`Desktop App ${DESKTOP_VERSION} boundary`));
  assert.ok(llmsFull.includes('Bundles Core 0.19.0 with built-in offline Tree-sitter scanning'));
  assert.ok(llmsFull.includes('搭載 Core 0.19.0，內建離線 Tree-sitter 掃描'));
  assert.ok(!llmsFull.includes('工具鏈稽核介面'));
  assert.ok(!llmsFull.includes('toolchain audit UI'));
});

test('homepage JSON-LD separates Vettalon CLI 0.17.0 and Vettalon Desktop SoftwareApplication nodes', async () => {
  for (const file of ['dist/index.html', 'dist/en/index.html']) {
    const html = await readFile(file, 'utf8');
    const jsonLdRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(jsonLdRaw, `${file} must contain JSON-LD`);
    const doc = JSON.parse(jsonLdRaw);
    const apps = doc['@graph'].filter((node) => node['@type'] === 'SoftwareApplication');
    assert.equal(apps.length, 2, `${file} must emit two distinct SoftwareApplication nodes`);

    const cli = apps.find((node) => node.name === 'Vettalon CLI');
    assert.ok(cli, `${file} missing Vettalon CLI node`);
    assert.equal(cli.softwareVersion, '0.17.0');
    assert.match(cli.license, /LICENSE-2\.0/);
    assert.match(cli.operatingSystem, /macOS.*Linux/);
    assert.match(cli.operatingSystem, /Windows not supported/);
    assert.match(cli.description, /tc-rules-5/);
    assert.match(cli.description, /dc-rules-1/);
    assert.match(cli.description, /vettalon\.policy\.toml/);
    assert.match(cli.description, /vettalon\.gate\/1/);
    assert.match(cli.description, /--online/);
    assert.equal(cli.offers.length, 1);
    assert.equal(cli.offers[0].price, '0');

    const desktop = apps.find((node) => node.name === 'Vettalon Desktop (Pro / Team)');
    assert.ok(desktop, `${file} missing Vettalon Desktop node`);
    assert.equal(desktop.softwareVersion, DESKTOP_VERSION);
    assert.match(desktop.operatingSystem, /Apple Silicon/);
    assert.match(desktop.operatingSystem, /Intel Macs not supported/);
    assert.match(desktop.operatingSystem, /Windows/);
    assert.ok(desktop.downloadUrl);
    assert.equal(desktop.offers.length, 2);
    assert.match(desktop.description, /30/);
    assert.match(desktop.description, /Core 0\.19\.0.*Tree-sitter/);
  }
});

test('v3 overhaul enforces subtractive SVG flow, native semantic tables, zero forbidden claims, and zero transition: all', async () => {
  for (const file of ['dist/index.html', 'dist/en/index.html', 'dist/rules/index.html', 'dist/en/rules/index.html']) {
    const html = await readFile(file, 'utf8');
    const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    assert.doesNotMatch(mainHtml, /10\s*秒|\bin seconds\b/i, `${file} must not contain unverified timing claims`);
    assert.doesNotMatch(mainHtml, /保證零誤報|零漏報|保證無漏洞|EU AI Act Certified|一鍵合規|CLI 支援 Windows|志宏食品|團膳\s*ERP|@dudustudio(?!\.monster)/i, `${file} matched forbidden guardrail`);
  }

  for (const file of ['dist/index.html', 'dist/en/index.html']) {
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes('id="offline-flow"'), `${file} missing offline SVG flow section`);
    assert.ok(html.includes('<svg class="flow-svg"'), `${file} missing inline SVG architecture diagram`);
    assert.ok(html.includes('--rank jev'), `${file} offline flow must disclose opt-in --rank jev metadata upload`);
    assert.ok(html.includes('id="open-core-matrix"'), `${file} missing Open-Core vs Desktop native comparison table`);
    assert.ok(html.includes('<table class="data-table agent-table">'), `${file} must render 7-agent matrix as native HTML table`);
    assert.ok(html.includes('<table class="data-table">'), `${file} must render Open-Core vs Desktop matrix as native HTML table`);
    const comparison = html.match(/<section[^>]+id="open-core-matrix"[\s\S]*?<\/section>/)?.[0] ?? '';
    const caption = comparison.match(/<caption class="sr-only">([^<]+)<\/caption>/)?.[1] ?? '';
    assert.ok(caption.includes(DESKTOP_VERSION), `${file} comparison caption must name the current Desktop version`);
    const policyRow = [...comparison.matchAll(/<tr>(.*?)<\/tr>/g)].find(([, row]) => row.includes('Policy-as-Code'))?.[1] ?? '';
    const desktopPolicy = [...policyRow.matchAll(/<td>([^<]+)<\/td>/g)].at(-1)?.[1] ?? '';
    assert.match(desktopPolicy, /vettalon\.policy\.toml.*vettalon\.gate\/1/, `${file} desktop column must describe supported scan policy and gate`);
    assert.ok(!html.includes('class="hero__facts"'), `${file} must not render decorative hero KPI strip`);
    assert.ok(!html.includes('class="hero__badge"'), `${file} must not render hero eyebrow pill`);
  }

  for (const cssFile of ['src/prism/prism.css', 'src/index.css', 'src/styles/c1-tokens.css']) {
    const css = await readFile(cssFile, 'utf8');
    assert.doesNotMatch(css, /transition\s*:\s*all\b/i, `${cssFile} must not use transition: all`);
  }
});

test('editions and contact wire the 3 new cookieless Plausible conversion events while preserving existing 6 events', async () => {
  const editionsSrc = await readFile('src/components/Editions.jsx', 'utf8');
  assert.match(editionsSrc, /trackEvent\('cta_pro_click', \{ source: 'editions', locale \}\)/);
  assert.match(editionsSrc, /trackEvent\('cta_team_click', \{ source: 'editions', locale \}\)/);
  assert.match(editionsSrc, /trackEvent\('outbound_github', \{ source: 'editions' \}\)/);

  const contactSrc = await readFile('src/components/Contact.jsx', 'utf8');
  assert.match(contactSrc, /trackEvent\('cta_enterprise_contact', \{ source: 'contact', locale \}\)/);

  const heroSrc = await readFile('src/components/Hero.jsx', 'utf8');
  const radarSrc = await readFile('src/components/OpticalRadar.jsx', 'utf8');
  assert.match(radarSrc, /'cli_copy_install'/);
  assert.match(heroSrc, /'cli_copy_audit'/);
  assert.match(heroSrc, /trackEvent\('outbound_releases', \{ source: 'hero' \}\)/);
  assert.match(heroSrc, /trackEvent\('outbound_github', \{ source: 'hero' \}\)/);
  assert.match(heroSrc, /trackEvent\('outbound_action', \{ source: 'hero' \}\)/);

  const rulesSrc = await readFile('src/components/RulesPage.jsx', 'utf8');
  assert.match(rulesSrc, /'cli_copy_audit'/);
  assert.match(rulesSrc, /'badge_copy_markdown'/);
  assert.match(rulesSrc, /trackEvent\('outbound_github', \{ source: 'rules_header' \}\)/);
  assert.match(rulesSrc, /trackEvent\('outbound_action', \{ source: 'rules_badge' \}\)/);
});

test('prerendered homepage and llms indexes never claim the entire CLI binary is unconditionally 100% offline', async () => {
  const overbroadPatterns = [
    /100% Offline Rust Binary/i,
    /100% 離線 Rust 單檔/,
    /is a 100% offline Rust binary/i,
    /Apache-2\.0 · 100% 離線免授權/,
    /Apache-2\.0 · offline, no license check/,
  ];
  for (const file of ['dist/index.html', 'dist/en/index.html', 'dist/llms.txt', 'dist/llms-full.txt']) {
    const content = await readFile(file, 'utf8');
    for (const pattern of overbroadPatterns) {
      assert.doesNotMatch(content, pattern, `${file} must scope 100% offline claims to toolchain audit/pin`);
    }
  }
});
