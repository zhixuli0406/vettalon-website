import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Link2, Search } from 'lucide-react';
import { useLocale } from '../locale.js';
import { GITHUB, GITHUB_ACTION, SITE_URL, pagePath } from '../i18n.js';
import { AGENTS } from '../data/agents.js';
import { RULES, RULE_CATEGORIES, RULES_VERSION, SEVERITY_META, SEVERITY_ORDER } from '../data/rules.js';
import { RULES_LEGAL_NOTICE } from '../data/rulesLegal.js';
import { trackEvent } from '../analytics.js';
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
  const [copiedId, setCopiedId] = useState('');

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
  const badgeMarkdown = `[![vettalon toolchain audited · 33 rules](${badgeSvgUrl})](${rulesCanonicalUrl})`;

  const handleCopy = async (key, text, eventName, props) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      if (eventName) trackEvent(eventName, props);
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? '' : prev)), 2200);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const legalNotice = RULES_LEGAL_NOTICE[locale] ?? RULES_LEGAL_NOTICE.zh;
  const hasActiveFilter = category !== 'ALL' || severity !== 'ALL' || agent !== 'ALL' || query.trim() !== '';

  return (
    <article className="rules-page">
      <header className="rules-head">
        <p className="eyebrow mono">
          {en
            ? `Open Source · Apache-2.0 · ${RULES_VERSION} · 33 Deterministic Rules · macOS & Linux`
            : `Open Source · Apache-2.0 · ${RULES_VERSION} · 33 條確定性規則 · macOS & Linux`}
        </p>
        <h1 className="rules-head__title">
          {en
            ? 'AI Coding Agent Control-Plane Rules Encyclopedia'
            : 'AI Coding Agent 控制面 33 條規則百科'}
        </h1>
        <p className="rules-head__lead">
          <InlineCodeText
            text={
              en
                ? 'Every static rule executed offline by `vettalon toolchain audit` across Claude Code, Codex CLI, Cursor, Windsurf, VS Code / Copilot / Cline, Gemini CLI, and shared `AGENTS.md` files. Zero LLM calls, fail-closed limits, and SARIF 2.1.0 output.'
                : '完整收錄 `vettalon toolchain audit`（tc-rules-4）於本機離線執行的全部 33 條確定性規則，涵蓋 Claude Code、Codex CLI、Cursor、Windsurf、VS Code／Copilot／Cline、Gemini CLI 與共享 `AGENTS.md`。零 LLM 呼叫、fail-closed 防護並原生輸出 SARIF 2.1.0。'
            }
          />
        </p>

        <div className="rules-quick">
          <div className="copy-bar">
            <code className="mono">vettalon toolchain audit --scope project</code>
            <button
              type="button"
              className="copy-bar__btn"
              onClick={() => handleCopy('audit-cmd', 'vettalon toolchain audit --scope project', 'cli_copy_audit', { source: 'rules' })}
            >
              {copiedId === 'audit-cmd' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span>{copiedId === 'audit-cmd' ? (en ? 'Copied' : '已複製') : (en ? 'Copy command' : '複製指令')}</span>
            </button>
          </div>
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
        </div>
      </header>

      <section className="rules-filters" aria-label={en ? 'Filter 33 rules' : '篩選 33 條規則'}>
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
                ? 'Search by ID (ST001, TC014, MC007), CVE, CWE, or file name...'
                : '搜尋規則編號（ST001、TC014、MC007）、CVE、CWE 或檔名…'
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
          <div className="rules-severities" role="group" aria-label={en ? 'Severity filter' : '嚴重度篩選'}>
            <span className="rules-subfilters__label">{en ? 'Severity:' : '嚴重度：'}</span>
            <button
              type="button"
              className="sev-chip"
              aria-pressed={severity === 'ALL'}
              onClick={() => updateFilters({ severity: 'ALL' })}
            >
              {en ? 'All' : '全部'}
            </button>
            {SEVERITY_ORDER.map((sev) => (
              <button
                key={sev}
                type="button"
                className={`sev-chip sev-chip--${sev}`}
                aria-pressed={severity === sev}
                onClick={() => updateFilters({ severity: sev })}
              >
                {en ? SEVERITY_META[sev].labelEn : SEVERITY_META[sev].labelZh}
              </button>
            ))}
          </div>

          <label className="rules-agent-select">
            <span>{en ? 'Agent:' : 'Agent：'}</span>
            <select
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
              ? `Showing ${filteredRules.length} of ${RULES.length} rules (${RULES_VERSION})`
              : `顯示 ${filteredRules.length} / ${RULES.length} 條規則（${RULES_VERSION}）`}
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
            {en ? 'Show all 33 rules' : '顯示全部 33 條規則'}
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
                  <span className="rule-card__cat mono">{rule.category}</span>
                </div>
                <button
                  type="button"
                  className="rule-card__copy-link"
                  onClick={() => handleCopy(`anchor-${rule.id}`, `${rulesCanonicalUrl}#${rule.id}`)}
                  title={en ? 'Copy direct link' : '複製規則連結'}
                >
                  {copiedId === `anchor-${rule.id}` ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
                  <span className="mono">
                    {copiedId === `anchor-${rule.id}` ? (en ? 'Copied' : '已複製') : `#${rule.id}`}
                  </span>
                </button>
              </header>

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

      <section className="rules-badge" id="readme-badge" aria-labelledby="readme-badge-title">
        <div className="rules-badge__head">
          <p className="eyebrow">GitHub README</p>
          <h2 id="readme-badge-title">
            {en ? 'Add the Vettalon Toolchain Badge to your README' : '將 Vettalon 工具鏈安全徽章加入專案 README'}
          </h2>
          <p>
            <InlineCodeText
              text={
                en
                  ? 'After running `vettalon toolchain audit --scope project` cleanly on your repository, embed this flat SVG badge to link contributors directly to the 33-rule specification.'
                  : '當你的專案通過 `vettalon toolchain audit --scope project` 稽核後，可在 README 嵌入以下扁平銳角 SVG 徽章，讓協作者一鍵核對 33 條規則規格。'
              }
            />
          </p>
        </div>

        <div className="rules-badge__preview">
          <img
            src="/badges/toolchain-audited.svg"
            alt="vettalon toolchain audited · 33 rules"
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
            onClick={() => handleCopy('readme-badge', badgeMarkdown, 'badge_copy_markdown', { locale })}
          >
            {copiedId === 'readme-badge' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            <span>{copiedId === 'readme-badge' ? (en ? 'Copied Markdown' : '已複製 Markdown') : (en ? 'Copy Markdown' : '複製 Markdown')}</span>
          </button>
        </div>

        <p className="rules-badge__ci-note">
          {en ? (
            <>
              CI status note: <a href={GITHUB_ACTION} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('outbound_action', { source: 'rules_badge' })}>vettalon-action@v1</a> currently runs <code className="mono">vettalon scan</code>. Native <code className="mono">mode: toolchain</code> support is planned for v0.10.1 / <code className="mono">vettalon-action v1.1.0</code>; until then, invoke <code className="mono">vettalon toolchain audit --scope project</code> directly in CI (macOS &amp; Linux runners).
            </>
          ) : (
            <>
              CI 整合說明：現行 <a href={GITHUB_ACTION} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('outbound_action', { source: 'rules_badge' })}>vettalon-action@v1</a> 執行 <code className="mono">vettalon scan</code>；原生 <code className="mono">mode: toolchain</code> 屬 v0.10.1／<code className="mono">vettalon-action v1.1.0</code> 規劃項目。現行 CI 可直接於 macOS／Linux runner 執行 <code className="mono">vettalon toolchain audit --scope project</code>。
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
