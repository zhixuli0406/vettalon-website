import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { RULES, RULES_VERSION, DEPS_RULES_VERSION } from '../src/data/rules.js';
import { SIMULATOR_MODES, getSimulatorMode } from '../src/data/auditSimulator.js';
import { render } from '../dist-server/entry-server.js';
import { content, BUY_PRO, BUY_TEAM, GITHUB } from '../src/i18n.js';

test('interactive offline audit simulator aligns strictly with src/data/rules.js, uses valid JSON diffs, and stays 100% offline', () => {
  assert.deepEqual(
    SIMULATOR_MODES.map((m) => m.id),
    ['claude', 'cursor', 'codex', 'deps-check'],
  );
  const catalogIds = new Set(RULES.map((r) => r.id));

  for (const mode of SIMULATOR_MODES) {
    assert.equal(getSimulatorMode(mode.id), mode);
    assert.equal(mode.copyEvent, 'simulator_copy_cmd', `${mode.id} must use isolated simulator_copy_cmd event`);
    assert.ok(mode.command.startsWith('vettalon '), `${mode.id} must use a real vettalon CLI command`);
    assert.doesNotMatch(mode.command, /--online\b/, `${mode.id} mode command must remain strictly offline`);
    assert.ok(mode.findings.length >= 3, `${mode.id} must define at least 3 findings`);

    for (const finding of mode.findings) {
      assert.ok(catalogIds.has(finding.id), `simulator rule ${finding.id} must exist in src/data/rules.js`);
      assert.ok(Array.isArray(finding.before) && finding.before.length > 0, `${finding.id} missing diff before`);
      assert.ok(Array.isArray(finding.after) && finding.after.length > 0, `${finding.id} missing diff after`);
      assert.ok(finding.noteZh && finding.noteEn, `${finding.id} missing externalized remediation note`);
      assert.ok(finding.remediationCmd.startsWith('vettalon '), `${finding.id} missing CLI remediation command`);
      assert.doesNotMatch(finding.remediationCmd, /--online\b/, `${finding.id} remediation command must stay offline`);

      if (finding.isJson) {
        const beforeRaw = finding.before.join('\n');
        const afterRaw = finding.after.join('\n');
        assert.doesNotThrow(() => JSON.parse(beforeRaw), `${mode.id}/${finding.id} before must be strictly valid JSON`);
        assert.doesNotThrow(() => JSON.parse(afterRaw), `${mode.id}/${finding.id} after must be strictly valid JSON`);
      }
    }
  }

  // Verify Cursor MC007 uses --scope both and Claude CF001 shows two distinct items.
  const cursor = getSimulatorMode('cursor');
  assert.match(cursor.command, /--scope both\b/);
  const cf001 = getSimulatorMode('claude').findings.find((f) => f.id === 'CF001');
  const cf001Before = JSON.parse(cf001.before.join('\n'));
  assert.ok(cf001Before['.claude/settings.json'] && cf001Before['.mcp.json'], 'CF001 must show two distinct capability sources');
  assert.equal(getSimulatorMode('unknown-mode'), SIMULATOR_MODES[0]);
});

test('AuditSimulator enforces isolated analytics event, WAI-ARIA keyboard tablist, hidden focus guards, and timer cleanup', async () => {
  const simSrc = await readFile('src/components/AuditSimulator.jsx', 'utf8');
  assert.match(simSrc, /trackEvent\('simulator_copy_cmd'/);
  assert.doesNotMatch(simSrc, /'cli_copy_audit'|'cli_copy_deps_check'/);
  for (const token of ['ArrowRight', 'ArrowLeft', 'Home', 'End', 'tabIndex={active ? 0 : -1}', 'hidden={!isRevealed}', 'hidden={!isDrawerVisible}', 'mountedRef', 'copyTimersRef']) {
    assert.ok(simSrc.includes(token), `AuditSimulator.jsx missing ${token}`);
  }
});

test('Design System v3 hybrid stage, audit simulator, signal flow, and zero legacy strings render across homepages and blog indexes', async () => {
  for (const [locale, file] of [['zh', 'dist/index.html'], ['en', 'dist/en/index.html']]) {
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes('class="theme-vettalon" data-site="vettalon"'), `${file} missing .theme-vettalon root scope`);
    assert.ok(html.includes('content="#FFFFFF"'), `${file} missing light v3 theme-color`);
    assert.ok(html.includes('content="#111113"'), `${file} missing Radix slateDark theme-color`);
    assert.ok(html.includes('hero--optical hero-stage'), `${file} missing optical radar hero stage`);
    assert.match(html, /<canvas class="optical-radar__canvas" aria-hidden="true"><\/canvas>/);
    assert.ok(html.includes('data-radar-state="revealed"'), 'SSR must show the complete radar');
    assert.ok(html.includes('data-nav-dock="true"'), 'missing bottom instrument dock');
    assert.ok(html.includes(locale === 'en' ? 'OFFLINE BY DEFAULT' : '預設離線'));
    assert.doesNotMatch(html, /OFFLINE 100%/);
    assert.ok(html.indexOf('data-nav-archetype') < html.indexOf('id="main-content"'));
    assert.ok(html.indexOf('</main>') < html.indexOf('data-nav-dock'), 'the dock follows page content in tab order');
    assert.ok(html.includes('data-optical-scanner="true"'), `${file} missing data-optical-scanner`);
    assert.ok(html.includes('data-nav-archetype="instrument-ruler"'), `${file} missing instrument coordinate ruler`);
    assert.ok(html.includes('data-scan-state="revealed"'), `${file} missing wireframe-scan-reveal static SSR state`);
    assert.ok(!html.includes('v3-dot-grid'), `${file} must not emit retired dot-grid class`);
    assert.ok(html.includes('data-audit-simulator="true"'), `${file} missing interactive audit simulator`);
    for (const mode of SIMULATOR_MODES) {
      assert.ok(html.includes(`data-sim-tab="${mode.id}"`), `${file} missing simulator tab ${mode.id}`);
    }
    assert.ok(html.includes('data-sim-run="true"'), `${file} missing run offline audit button`);
    assert.ok(html.includes('data-sim-diff-drawer="ST001"'), `${file} missing expanded remediation diff drawer`);

    // Interactive offline flow diagram nodes & honest opt-in network boundary
    for (const nodeId of ['local-rules', 'zero-llm', 'policy-gate', 'opt-in-network']) {
      assert.ok(html.includes(`data-flow-node="${nodeId}"`), `${file} missing flow node ${nodeId}`);
    }
    assert.ok(html.includes('v3-signal-path'), `${file} missing SVG signal pulse path`);
    assert.ok(html.includes('--rank jev'), `${file} missing --rank jev disclosure`);
    assert.ok(html.includes('--online'), `${file} missing --online disclosure`);

    const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    assert.doesNotMatch(mainHtml, /\btc-rules-4\b|33\s*Rules|33\s*條規則/i, `${file} must not expose legacy tc-rules-4 / 33 Rules text`);
  }

  // Blog index listings must not display retired tc-rules-4 tags.
  for (const blogIndexFile of ['dist/blog/index.html', 'dist/en/blog/index.html']) {
    const html = await readFile(blogIndexFile, 'utf8');
    const mainHtml = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    assert.doesNotMatch(mainHtml, /\btc-rules-4\b|33\s*Rules|33\s*條規則/i, `${blogIndexFile} must not surface retired tc-rules-4 tag`);
  }

  // Verify v3 tokens retired legacy warm beige & navy, and .edition__license--oss uses pure CSS variables.
  for (const cssFile of ['src/styles/c1-tokens.css', 'src/index.css', 'src/prism/prism.css']) {
    const css = await readFile(cssFile, 'utf8');
    assert.doesNotMatch(css, /#f5f4f0|#f1f3ee|#102b48/i, `${cssFile} must retire legacy beige and navy palette`);
  }
  const prismCss = await readFile('src/prism/prism.css', 'utf8');
  assert.doesNotMatch(prismCss, /:root\[data-theme="dark"\]\s+\.edition__license--oss/, '.edition__license--oss must skin strictly via CSS variables');
  assert.match(prismCss, /\.edition__license--oss\s*\{[^}]*var\(--edition-oss-bg\)[^}]*var\(--edition-oss-fg\)/);
  assert.match(prismCss, /\.audit-sim__tab\s*\{[^}]*transition:\s*none;/);
  assert.match(prismCss, /\.audit-sim__run\s*\{[^}]*transition:\s*none;/);
  assert.match(prismCss, /\.copy-bar__btn\s*\{[^}]*transition:\s*none;/);
  assert.match(prismCss, /\.audit-sim__cmdtext code,\s*\.audit-sim__diff-foot code\s*\{[^}]*white-space:\s*pre-wrap;[^}]*overflow-wrap:\s*anywhere;/);
});

test('all bilingual subpages render compact .subpage-stage header, clean Evidence heading, and WAI-ARIA interactive controls', async () => {
  for (const file of [
    'dist/rules/index.html',
    'dist/en/rules/index.html',
    'dist/evidence/index.html',
    'dist/en/evidence/index.html',
    'dist/download/index.html',
    'dist/en/download/index.html',
    'dist/blog/index.html',
    'dist/en/blog/index.html',
  ]) {
    const html = await readFile(file, 'utf8');
    assert.ok(html.includes('class="subpage-stage"'), `${file} missing compact slateDark .subpage-stage`);
    assert.ok(!html.includes('v3-dot-grid'), `${file} must not emit retired dot-grid class`);
  }

  for (const locale of ['zh', 'en']) {
    const rulesHtml = render(locale, 'rules');
    assert.ok(rulesHtml.includes(`data-ruleset-tab="${RULES_VERSION}"`));
    assert.ok(rulesHtml.includes(`data-ruleset-tab="${DEPS_RULES_VERSION}"`));
    assert.ok(rulesHtml.includes('data-severity-tab="critical"'));
    assert.ok(rulesHtml.includes('data-rule-toggle="ST001"'));

    const evidenceHtml = render(locale, 'evidence');
    assert.ok(evidenceHtml.includes('evidence-switcher'));
    assert.ok(evidenceHtml.includes('id="evidence-spotlight-panel"'));
    assert.ok(evidenceHtml.includes('aria-labelledby="evidence-tab-ammonia-ghsa-x43w-36pp-96g3"'));
    assert.ok(!evidenceHtml.includes('<h1>證據牆<span'), 'Evidence heading must omit trailing slash');
    assert.ok(!evidenceHtml.includes('<h1>Evidence wall<span'), 'English Evidence heading must omit trailing slash');
  }
});

test("#editions rendered DOM preserves the frozen bytes, copy, and buttons", async () => {
  const frozen = {
    zh: [12212, "e1ca56b9906faccca36f3646144f115d4c92e2703661bf16ba1368798c115f1f"],
    en: [12634, "4e1911f42ccdc50b509b3d419216c491b635c2fc10da63734c49fe84c466d219"],
  };
  for (const locale of ["zh", "en"]) {
    const html = await readFile(locale === "zh" ? "dist/index.html" : "dist/en/index.html", "utf8");
    const editionsHtml = html.match(/<section class="sect editions" id="editions"[\s\S]*?<\/section>/)?.[0] ?? "";
    assert.ok(editionsHtml, `${locale} missing #editions section`);
    const [bytes, sha256] = frozen[locale];
    assert.equal(Buffer.byteLength(editionsHtml), bytes, `${locale} #editions byte length changed`);
    assert.equal(createHash("sha256").update(editionsHtml).digest("hex"), sha256, `${locale} #editions content changed`);
    const ed = content[locale].editions;
    assert.ok(editionsHtml.includes(ed.lead), `${locale} #editions lead altered`);
    assert.ok(editionsHtml.includes(ed.note), `${locale} #editions note altered`);
    assert.equal((editionsHtml.match(/<article class="edition">/g) || []).length, 3, `${locale} #editions must retain exactly 3 cards`);
    assert.equal((editionsHtml.match(/class="btn btn--(primary|secondary)"/g) || []).length, 3, `${locale} #editions must retain exactly 3 CTA buttons`);
    const decodedEditions = editionsHtml.replaceAll('&amp;', '&');
    for (const card of ed.cards) {
      assert.ok(decodedEditions.includes(`<h3>${card.name}</h3>`), `${locale} missing card ${card.name}`);
      assert.ok(decodedEditions.includes(`<p class="edition__price">${card.price}</p>`), `${locale} missing price ${card.price}`);
      assert.ok(decodedEditions.includes(card.cta), `${locale} missing CTA ${card.cta}`);
      for (const pt of card.points) {
        assert.ok(decodedEditions.includes(pt), `${locale} missing point ${pt}`);
      }
    }
    assert.ok(editionsHtml.includes(`href="${GITHUB}"`));
    assert.ok(editionsHtml.includes(`href="${BUY_PRO}"`));
    assert.ok(editionsHtml.includes(`href="${BUY_TEAM}"`));
  }
});
