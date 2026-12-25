import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Link2, Search } from 'lucide-react';
import { useLocale } from '../locale.js';
import { GITHUB, GITHUB_ACTION, SITE_URL, pagePath } from '../i18n.js';
import { AGENTS } from '../data/agents.js';
import { RULES, RULE_CATEGORIES, RULES_VERSION, DEPS_RULES_VERSION, RULES_CATALOG_VERSION, SEVERITY_META, SEVERITY_ORDER } from '../data/rules.js';
import { RULES_LEGAL_NOTICE } from '../data/rulesLegal.js';
import { trackEvent } from '../analytics.js';
import { copyText, selectNodeText } from '../utils/copyText.js';
import InlineCodeText from './InlineCodeText.jsx';

const CATEGORY_IDS = new Set(RULE_CATEGORIES.map((c) => c.id));
const SEVERITY_IDS = new Set(SEVERITY_ORDER);
const AGENT_IDS = new Set(AGENTS.map((a) => a.id));

function readInitialFilters() {
  if (typeof window === 'undefined') {
    return { category: 'ALL', severity: 'ALL', agent: 'ALL', query: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawCategory = (params.get('category') || '').toUpperCase();
  const rawSeverity = (params.get('severity') || '').toLowerCase();
  const rawAgent = (params.get('agent') || '').toLowerCase();
  const rawQuery = params.get('q') || '';
  return {
    category: CATEGORY_IDS.has(rawCategory) ? rawCategory : 'ALL',
    severity: SEVERITY_IDS.has(rawSeverity) ? rawSeverity : 'ALL',
    agent: AGENT_IDS.has(rawAgent) ? rawAgent : 'ALL',
    query: rawQuery,
  };
}

export default function RulesPage() {
  const locale = useLocale();
  const en = locale === 'en';
  const [category, setCategory] = useState('ALL');
  const [severity, setSeverity] = useState('ALL');
  const [agent, setAgent] = useState('ALL');
  const [query, setQuery] = useState('');
  const [copyState, setCopyState] = useState({ key: '', status: '' });
  const ruleFallbackRef = useRef(null);

  useEffect(() => {
    if (copyState.status === 'failed' && copyState.key.startsWith('anchor-') && ruleFallbackRef.current) {
      selectNodeText(ruleFallbackRef.current);
    }
  }, [copyState]);

  useEffect(() => {
    const initial = readInitialFilters();
    setCategory(initial.category);
    setSeverity(initial.severity);
    setAgent(initial.agent);
    setQuery(initial.query);
  }, []);

  const syncUrl = (next) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (next.category !== 'ALL') params.set('category', next.category);
    if (next.severity !== 'ALL') params.set('severity', next.severity);
    if (next.agent !== 'ALL') params.set('agent', next.agent);
    if (next.query.trim()) params.set('q', next.query.trim());
    const qs = params.toString();
    const target = window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash;
    window.history.replaceState(null, '', target);
    window.dispatchEvent(new Event('vettalon:filters'));
  };

  const updateFilters = (patch) => {
    const next = {
      category: patch.category ?? category,
      severity: patch.severity ?? severity,
      agent: patch.agent ?? agent,
      query: patch.query ?? query,
    };
    setCategory(next.category);
    setSeverity(next.severity);
    setAgent(next.agent);
    setQuery(next.query);
    syncUrl(next);
  };

  const resetFilters = () => updateFilters({ category: 'ALL', severity: 'ALL', agent: 'ALL', query: '' });

  const filteredRules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RULES.filter((rule) => {
      if (category !== 'ALL' && rule.category !== category) return false;
      if (severity !== 'ALL' && !rule.severities.includes(severity)) return false;
      if (agent !== 'ALL' && !rule.agents.includes(agent)) return false;
      if (!q) return true;
      const haystack = [
        rule.id,
        rule.category,
        rule.name.zh,
        rule.name.en,
        rule.trigger.zh,
        rule.trigger.en,
        rule.remediation.zh,
        rule.remediation.en,
        ...rule.references.map((r) => r.label),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, severity, agent, query]);

  const badgeSvgUrl = `${SITE_URL}/badges/toolchain-audited.svg`;
  const rulesCanonicalUrl = `${SITE_URL}${pagePath(locale, 'rules')}`;
  const badgeMarkdown = `[![vettalon toolchain audited · 35 rules](${badgeSvgUrl})](${rulesCanonicalUrl})`;

  const handleCopy = async (key, text, eventName, props, event) => {
    const codeNode = event?.currentTarget?.closest?.('.copy-bar')?.querySelector?.('code') ?? null;
    const copied = await copyText(text);
    if (!copied) {
      selectNodeText(codeNode);
      setCopyState({ key, status: 'failed' });
      window.setTimeout(() => setCopyState((prev) => (prev.key === key ? { key: '', status: '' } : prev)), 4000);
      return;
    }
    setCopyState({ key, status: 'copied' });
    if (eventName) trackEvent(eventName, props);
    window.setTimeout(() => setCopyState((prev) => (prev.key === key ? { key: '', status: '' } : prev)), 2200);
  };

  const legalNotice = RULES_LEGAL_NOTICE[locale] ?? RULES_LEGAL_NOTICE.zh;
  const hasActiveFilter = category !== 'ALL' || severity !== 'ALL' || agent !== 'ALL' || query.trim() !== '';

  return (
    <article className="rules-page">
      <header className="rules-head">
        <h1 className="rules-head__title">
          {en
            ? 'AI Agent Control-Plane & Dependency Rules Encyclopedia'
            : 'AI Agent 控制面與依賴 40 條規則百科'}
        </h1>
        <p className="rules-head__meta mono">
          {en
            ? `Open Source · Apache-2.0 · CLI v0.13.0 · ${RULES_CATALOG_VERSION} (${RULES.length} rules) · macOS & Linux`
            : `Open Source · Apache-2.0 · CLI v0.13.0 · ${RULES_CATALOG_VERSION}（${RULES.length} 條規則）· macOS & Linux`}
        </p>
        <p className="rules-head__lead">
          <InlineCodeText
            text={
              en
                ? 'Complete reference for CLI `v0.13.0`: 35 control-plane rules in `vettalon toolchain audit` (`tc-rules-5`) across 7 AI coding agents and shared `AGENTS.md`, plus 5 Slopsquatting and phantom-dependency rules in `vettalon deps-check .` (`dc-rules-1`). Both run 100% offline with zero LLM calls by default and support `--format sarif` for SARIF 2.1.0 output; `DC004`, `DC005`, and `MC008` are opt-in via `--online` for public registry checks.'
                : '完整收錄 CLI `v0.13.0` 全部 40 條規則：涵蓋 `vettalon toolchain audit`（`tc-rules-5`，35 條）檢查 7 大 AI Coding Agent 控制面與共享 `AGENTS.md`，以及 `vettalon deps-check .`（`dc-rules-1`，5 條）防禦 Slopsquatting 與幽靈依賴。兩者預設皆 100% 本機離線、零 LLM 呼叫，並支援 `--format sarif` 輸出 SARIF 2.1.0；僅於明確加上 `--online` 時才啟用 `DC004`、`DC005` 與 `MC008` 公開登錄處查詢。'
            }
          />
        </p>

        <div className="rules-quick-grid">
          <div className="copy-bar">
            <code className="mono">vettalon toolchain audit --scope project</code>
            <button
              type="button"
              className="copy-bar__btn"
              onClick={(e) => handleCopy('audit-cmd', 'vettalon toolchain audit --scope project', 'cli_copy_audit', { source: 'rules' }, e)}
            >
              {copyState.key === 'audit-cmd' && copyState.status === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span>
                {copyState.key === 'audit-cmd' && copyState.status === 'copied'
                  ? (en ? 'Copied' : '已複製')
                  : copyState.key === 'audit-cmd' && copyState.status === 'failed'
                    ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                    : (en ? 'Copy command' : '複製指令')}
              </span>
            </button>
          </div>

          <div className="copy-bar">
            <code className="mono">vettalon deps-check .</code>
            <button
              type="button"
              className="copy-bar__btn"
              onClick={(e) => handleCopy('deps-cmd', 'vettalon deps-check .', 'cli_copy_deps_check', { source: 'rules_deps_check', locale }, e)}
            >
              {copyState.key === 'deps-cmd' && copyState.status === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span>
                {copyState.key === 'deps-cmd' && copyState.status === 'copied'
                  ? (en ? 'Copied' : '已複製')
                  : copyState.key === 'deps-cmd' && copyState.status === 'failed'
                    ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                    : (en ? 'Copy command' : '複製指令')}
              </span>
            </button>
          </div>
        </div>
        {copyState.status === 'failed' && (copyState.key === 'audit-cmd' || copyState.key === 'deps-cmd') && (
          <p className="copy-feedback copy-feedback--error" role="status" aria-live="polite">
            {en
              ? 'Automatic copy is blocked by this browser. The command is selected so you can copy it manually.'
              : '目前瀏覽器封鎖自動複製；已為你選取指令，請直接手動複製。'}
          </p>
        )}

        <div className="rules-head__links">
          <a
            className="link"
            href={GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('outbound_github', { source: 'rules_header' })}
          >
            {en ? 'Inspect rule source on GitHub' : '到 GitHub 檢視規則原始碼'}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <p className="rules-badge__ci-note">
            <InlineCodeText
              text={
                en
                  ? '100% offline by default; add `--online` to enable `DC004`, `DC005`, and `MC008`.'
                  : '預設 100% 離線；加 `--online` 才啟用 `DC004`、`DC005` 與 `MC008`。'
              }
            />
          </p>
        </div>
      </header>

      <section className="rules-filters" aria-label={en ? `Filter ${RULES.length} rules` : `篩選 ${RULES.length} 條規則`}>
        <div className="rules-search">
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="rules-search-input">
            {en ? 'Search rule ID, CVE, CWE, or trigger' : '搜尋規則編號、CVE、CWE 或觸發條件'}
          </label>
          <input
            id="rules-search-input"
            type="search"
            value={query}
            onChange={(e) => updateFilters({ query: e.target.value })}
            placeholder={
              en
                ? 'Search by ID (ST001, TC015, MC008, DC001), CVE, CWE, or file name...'
                : '搜尋規則編號（ST001、TC015、MC008、DC001）、CVE、CWE 或檔名…'
            }
          />
        </div>

        <div className="rules-tabs" role="group" aria-label={en ? 'Rule categories' : '規則分類'}>
          <button
            type="button"
            className="rules-tab"
            aria-pressed={category === 'ALL'}
            onClick={() => updateFilters({ category: 'ALL' })}
          >
            {en ? `All (${RULES.length})` : `全部（${RULES.length}）`}
          </button>
          {RULE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="rules-tab"
              aria-pressed={category === cat.id}
              onClick={() => updateFilters({ category: cat.id })}
            >
              {en ? `${cat.shortEn} · ${cat.count}` : `${cat.shortZh} · ${cat.count}`}
            </button>
          ))}
        </div>

        <div className="rules-subfilters">
          <label className="rules-agent-select">
            <span>{en ? 'Severity:' : '嚴重度：'}</span>
            <select
              aria-label={en ? 'Severity filter' : '嚴重度篩選'}
              value={severity}
              onChange={(e) => updateFilters({ severity: e.target.value })}
            >
              <option value="ALL">{en ? 'All severities' : '全部嚴重度'}</option>
              {SEVERITY_ORDER.map((sev) => (
                <option key={sev} value={sev}>
                  {en ? SEVERITY_META[sev].labelEn : SEVERITY_META[sev].labelZh}
                </option>
              ))}
            </select>
          </label>

          <label className="rules-agent-select">
            <span>{en ? 'Agent:' : 'Agent：'}</span>
            <select
              aria-label={en ? 'Agent filter' : 'Agent 篩選'}
              value={agent}
              onChange={(e) => updateFilters({ agent: e.target.value })}
            >
              <option value="ALL">{en ? 'All 7 agents' : '全部 7 類 Agent'}</option>
              {AGENTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id} ({en ? item.nameEn : item.nameZh})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="rules-status-bar" aria-live="polite">
          <p className="mono">
            {en
              ? `Showing ${filteredRules.length} of ${RULES.length} rules (${RULES_VERSION} + ${DEPS_RULES_VERSION})`
              : `顯示 ${filteredRules.length} / ${RULES.length} 條規則（${RULES_VERSION} + ${DEPS_RULES_VERSION}）`}
          </p>
          {hasActiveFilter && (
            <button type="button" className="rules-reset" onClick={resetFilters}>
              {en ? 'Clear filters' : '清除篩選'}
            </button>
          )}
        </div>
      </section>

      {filteredRules.length === 0 ? (
        <div className="rules-empty">
          <p>{en ? 'No rules match the current filter criteria.' : '沒有符合目前篩選條件的規則。'}</p>
          <button type="button" className="btn btn--secondary btn--sm" onClick={resetFilters}>
            {en ? `Show all ${RULES.length} rules` : `顯示全部 ${RULES.length} 條規則`}
          </button>
        </div>
      ) : (
        <section className="rules-list" aria-label={en ? 'Rule entries' : '規則列表'}>
          {filteredRules.map((rule) => (
            <article className="rule-card" id={rule.id} key={rule.id}>
              <header className="rule-card__head">
                <div className="rule-card__id-group">
                  <a className="rule-card__anchor mono" href={`#${rule.id}`} aria-label={`${rule.id} anchor`}>
                    <span>{rule.id}</span>
                  </a>
                  <span className={`sev-pill sev-pill--${rule.severity} mono`}>
                    {rule.severity.toUpperCase()}
                  </span>
                  <span className="rule-card__cat mono">
                    {rule.category}
                    {rule.optInOnline ? ' · opt-in --online' : ''}
                  </span>
                </div>
                <button
                  type="button"
                  className="rule-card__copy-link"
                  onClick={(e) => handleCopy(`anchor-${rule.id}`, `${rulesCanonicalUrl}#${rule.id}`, undefined, undefined, e)}
                  title={en ? 'Copy direct link' : '複製規則連結'}
                >
                  {copyState.key === `anchor-${rule.id}` && copyState.status === 'copied' ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
                  <span className="mono">
                    {copyState.key === `anchor-${rule.id}` && copyState.status === 'copied'
                      ? (en ? 'Copied' : '已複製')
                      : copyState.key === `anchor-${rule.id}` && copyState.status === 'failed'
                        ? (en ? 'Copy failed' : '複製失敗')
                        : `#${rule.id}`}
                  </span>
                </button>
              </header>

              {copyState.key === `anchor-${rule.id}` && copyState.status === 'failed' && (
                <div className="copy-feedback copy-feedback--error rule-card__copy-fallback" role="status" aria-live="polite">
                  <span>
                    {en
                      ? 'Automatic copy is blocked by this browser. Select and copy the link manually:'
                      : '目前瀏覽器封鎖自動複製；已為你選取規則連結，請直接手動複製：'}
                  </span>
                  <code className="mono rule-card__copy-fallback-url" ref={ruleFallbackRef}>
                    {`${rulesCanonicalUrl}#${rule.id}`}
                  </code>
                </div>
              )}

              <h2 className="rule-card__title">{en ? rule.name.en : rule.name.zh}</h2>
              <p className="rule-card__sev-note">
                <InlineCodeText text={en ? rule.severityNote.en : rule.severityNote.zh} />
              </p>

              <dl className="rule-card__grid">
                <div>
                  <dt>{en ? 'Trigger files & conditions' : '觸發檔案與條件'}</dt>
                  <dd><InlineCodeText text={en ? rule.trigger.en : rule.trigger.zh} /></dd>
                </div>
                <div>
                  <dt>{en ? 'Remediation guidance' : '修復指引'}</dt>
                  <dd>
                    <p><InlineCodeText text={en ? rule.remediation.en : rule.remediation.zh} /></p>
                    {rule.remediationCode && (
                      <pre className="rule-card__code mono" tabIndex={0}>
                        <code>{rule.remediationCode}</code>
                      </pre>
                    )}
                  </dd>
                </div>
              </dl>

              <footer className="rule-card__meta">
                <div className="rule-card__scope">
                  <span className="rule-card__meta-label">{en ? 'Kinds:' : '項目：'}</span>
                  <span className="mono">{rule.kinds.join(' / ')}</span>
                </div>
                <div className="rule-card__refs">
                  <span className="rule-card__meta-label">{en ? 'References:' : '依據：'}</span>
                  {rule.references.map((ref) => (
                    <a key={ref.label} href={ref.url} target="_blank" rel="noopener noreferrer" className="mono">
                      {ref.label}
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </footer>
            </article>
          ))}
        </section>
      )}

      <section className="rules-governance" id="policy-and-gate" aria-labelledby="policy-gate-title">
        <h2 id="policy-gate-title">
          {en
            ? 'v0.13.0 Policy-as-Code & Verified-Only CI Gate'
            : 'v0.13.0 單倉 Policy-as-Code 與 Verified-Only 實證閘門'}
        </h2>
        <div className="rules-governance__grid">
          <div className="rules-governance__col">
            <h3>{en ? 'Repository Policy-as-Code (vettalon.policy.toml)' : '單倉政策引擎（vettalon.policy.toml）'}</h3>
            <p>
              <InlineCodeText
                text={
                  en
                    ? 'Introduced in `v0.13.0` (`schema_version = 1`, strict unknown-field rejection, 256 KiB cap, canonical workspace root against symlink escape). Precedence is fixed: built-in defaults, then repo policy, then explicit CLI flags. Outputs retain a canonical `policy_digest` across `scan`, `toolchain audit`, `deps-check`, and `verification gate`. Any custom allowlist entries and CI break-glass overrides remain the repository owner’s responsibility.'
                    : '`v0.13.0` 新增單倉 `vettalon.policy.toml`（`schema_version = 1`、嚴格拒絕未知欄位、256 KiB 上限、規範化工作根目錄防 symlink 逃逸）。優先序固定為「內建預設 → 倉庫政策 → 明示 CLI 覆寫」，接軌 `scan`、`toolchain audit`、`deps-check` 與 `verification gate` 並保留 canonical `policy_digest`。自訂 Allowlist 風險歸屬與 CI break-glass 放行邊界由倉庫維護團隊自行控管。'
                }
              />
            </p>
          </div>
          <div className="rules-governance__col">
            <h3>{en ? 'Evidence-Backed Filtering (vettalon.gate/1)' : '實證導向過濾閘門（vettalon.gate/1）'}</h3>
            <p>
              <InlineCodeText
                text={
                  en
                    ? 'Run `vettalon verification gate` or `vettalon scan --gate verified-only` for Evidence-Backed Filtering with strict `exit 0 / 1 / 2` separation and SARIF 2.1.0 denominator conservation (`N = V + U`: out of N candidates, V passed scoped sandbox differential checks and U remain unverified). Real Docker 24.0.7 lifecycle checks verified zero container, process, temp-dir, or port residue across five exit scenarios.'
                    : '透過 `vettalon verification gate` 與 `vettalon scan --gate verified-only` 執行實證導向過濾（Evidence-Backed Filtering），維持 `exit 0 / 1 / 2` 嚴格分離與 SARIF 2.1.0 分母守恆（`N = V + U`：N 項候選中 V 項通過指定沙箱差分驗證、U 項未驗證），產出可稽核佐證技術證據。Linux Docker 24.0.7 實機已通過五情境零殘留驗收。'
                }
              />
            </p>
          </div>
        </div>
      </section>

      <section className="rules-badge" id="readme-badge" aria-labelledby="readme-badge-title">
        <div className="rules-badge__head">
          <h2 id="readme-badge-title">
            {en ? 'Add the Vettalon Toolchain Badge to your README' : '將 Vettalon 工具鏈安全徽章加入專案 README'}
          </h2>
          <p>
            <InlineCodeText
              text={
                en
                  ? 'After running `vettalon toolchain audit --scope project` cleanly on your repository, embed this flat SVG badge to link contributors directly to the `tc-rules-5` (35 rules) specification.'
                  : '當你的專案通過 `vettalon toolchain audit --scope project` 稽核後，可在 README 嵌入以下扁平銳角 SVG 徽章，讓協作者核對 `tc-rules-5`（35 條）規則規格。'
              }
            />
          </p>
        </div>

        <div className="rules-badge__preview">
          <img
            src="/badges/toolchain-audited.svg"
            alt="vettalon toolchain audited · 35 rules"
            width="264"
            height="20"
          />
          <span className="mono">/badges/toolchain-audited.svg · 20px flat</span>
        </div>

        <div className="copy-bar copy-bar--full">
          <code className="mono">{badgeMarkdown}</code>
          <button
            type="button"
            className="copy-bar__btn"
            onClick={(e) => handleCopy('readme-badge', badgeMarkdown, 'badge_copy_markdown', { locale }, e)}
          >
            {copyState.key === 'readme-badge' && copyState.status === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            <span>
              {copyState.key === 'readme-badge' && copyState.status === 'copied'
                ? (en ? 'Copied Markdown' : '已複製 Markdown')
                : copyState.key === 'readme-badge' && copyState.status === 'failed'
                  ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                  : (en ? 'Copy Markdown' : '複製 Markdown')}
            </span>
          </button>
        </div>
        {copyState.key === 'readme-badge' && copyState.status === 'failed' && (
          <p className="copy-feedback copy-feedback--error" role="status" aria-live="polite">
            {en
              ? 'Automatic copy is blocked by this browser. The badge Markdown is selected so you can copy it manually.'
              : '目前瀏覽器封鎖自動複製；已為你選取 Markdown 語法，請直接手動複製。'}
          </p>
        )}

        <p className="rules-badge__ci-note">
          {en ? (
            <>
              CI status: <a href={GITHUB_ACTION} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('outbound_action', { source: 'rules_badge' })}>vettalon-action@v1</a> (<code className="mono">v1.2.0</code>) supports four modes (<code className="mono">scan</code>, <code className="mono">toolchain</code>, <code className="mono">deps-check</code>, <code className="mono">verification-gate</code>), <code className="mono">policy</code> input, 40-char commit SHA pinning, and blocks SARIF upload on <code className="mono">exit 2</code> (macOS &amp; Linux runners; Windows runners exit with an explicit refusal).
            </>
          ) : (
            <>
              CI 整合狀態：<a href={GITHUB_ACTION} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('outbound_action', { source: 'rules_badge' })}>vettalon-action@v1</a>（<code className="mono">v1.2.0</code>）正式支援四模式（<code className="mono">scan</code>、<code className="mono">toolchain</code>、<code className="mono">deps-check</code>、<code className="mono">verification-gate</code>）、<code className="mono">policy</code> 輸入與 40 碼 SHA 釘選；遇 <code className="mono">exit 2</code> 錯誤嚴禁上傳 SARIF（macOS／Linux runner，Windows runner 明確拒跑）。
            </>
          )}
        </p>
      </section>

      <section className="rules-legal" aria-labelledby="rules-legal-title">
        <h2 id="rules-legal-title">{legalNotice.heading}</h2>
        <p>{legalNotice.body}</p>
      </section>
    </article>
  );
}
