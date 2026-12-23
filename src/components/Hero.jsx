import { useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy, ShieldCheck } from 'lucide-react';
import { useLocale } from '../locale.js';
import { GITHUB, GITHUB_ACTION, GITHUB_RELEASES, pagePath } from '../i18n.js';
import { DESKTOP_VERSION } from '../downloads.js';
import { TOOLCHAIN_DEMO } from '../data/toolchainDemo.js';
import { trackEvent } from '../analytics.js';
import AgentMatrix from './AgentMatrix.jsx';
import InlineCodeText from './InlineCodeText.jsx';
import PrismView from './PrismView.jsx';
import ReviewDemo from './ReviewDemo.jsx';

const copy = {
  zh: {
    badge: 'Offline Toolchain Audit · Rust CLI · Apache-2.0 · Zero LLM Calls',
    title: '在開啟陌生專案前，',
    line: '10 秒離線稽核 AI Agent 控制面後門。',
    lead: '一條本機離線命令，檢查 7 大 AI Coding Agent 的 hooks、MCP 伺服器、API 端點覆寫、規則檔後門與 `permissions.deny` 缺口，並以 `deps-check` 離線防禦 Slopsquatting 與幽靈依賴；需要深度程式碼審查時，再交由多模型交叉覆核。',
    facts: [
      { value: '7', label: 'AI Agents' },
      { value: '40', label: '規則 (tc-rules-5 35 + dc-rules-1 5)' },
      { value: 'macOS & Linux', label: 'CLI 支援平台（不含 Windows）' },
    ],
    installLabel: '安裝與執行開源 CLI v0.11.0（Apache-2.0 · 免授權檢核；toolchain audit 與 deps-check 預設 100% 離線）',
    releasesLabel: 'GitHub Releases（.sha256 / Cosign）',
    rulesLabel: '瀏覽 40 條規則百科',
    sourceLabel: 'GitHub 原始碼',
    reportLabel: '看真實輸出',
    terminalTitle: 'vettalon 0.10.0 實機輸出（tc-rules-4）',
    rawToggle: '展開完整 vettalon 0.10.0 逐字 stdout',
    refsTitle: '公開 CVE 與研究依據',
    step: '02 / 多模型程式碼交叉覆核',
    review: '如果模型說有問題，',
    reviewLine: '誰來挑戰它？',
    intro: `不同家族的模型先互相挑戰。對符合目前 Python 限定格式的候選，CLI 與桌面 App ${DESKTOP_VERSION} 還能綁定實際原始碼重現效果，或在隔離副本中檢查修補，不改你的工作目錄。選一段程式碼，看看同一個候選如何被提出、駁回或交給人工。`,
  },
  en: {
    badge: 'Offline Toolchain Audit · Rust CLI · Apache-2.0 · Zero LLM Calls',
    title: 'Audit AI coding agent configs',
    line: 'before you open an untrusted repo.',
    lead: 'One local offline pass audits hooks, MCP servers, API endpoint overrides, rules-file backdoors, and missing `permissions.deny` controls across seven AI coding agent ecosystems—plus offline `deps-check` Slopsquatting defense and cross-family code review when you need deep audits.',
    facts: [
      { value: '7', label: 'AI Agents' },
      { value: '40', label: 'Rules (tc-rules-5 35 + dc-rules-1 5)' },
      { value: 'macOS & Linux', label: 'CLI Platforms (no Windows)' },
    ],
    installLabel: 'Install & run open-source CLI v0.11.0 (Apache-2.0 · no license check; toolchain audit & deps-check 100% offline by default)',
    releasesLabel: 'GitHub Releases (.sha256 / Cosign)',
    rulesLabel: 'Browse 40 Rules Encyclopedia',
    sourceLabel: 'GitHub Source',
    reportLabel: 'Read real output',
    terminalTitle: 'vettalon 0.10.0 live output (tc-rules-4)',
    rawToggle: 'Inspect full verbatim vettalon 0.10.0 stdout',
    refsTitle: 'Public CVEs & Research Basis',
    step: '02 / Cross-family code review',
    review: 'A model finds a risk.',
    reviewLine: 'Who challenges it?',
    intro: `Different model families challenge each other first. For supported Python findings, the CLI and desktop app ${DESKTOP_VERSION} can reproduce the effect against the exact source or check a candidate fix in an isolated copy—without changing your working tree. Choose a code example below.`,
  },
};

export default function Hero() {
  const locale = useLocale();
  const en = locale === 'en';
  const t = copy[locale] ?? copy.zh;
  const rulesBase = pagePath(locale, 'rules');
  const [copiedKey, setCopiedKey] = useState('');

  const handleCopy = async (key, value, eventName) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      trackEvent(eventName, { source: 'hero', locale });
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2200);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  return (
    <>
      <section className="hero hero--evidence" id="prism-hero" aria-labelledby="hero-title">
        <div className="hero__in hero__grid">
          <div className="hero__left">
            <p className="hero__badge mono">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>{t.badge}</span>
            </p>
            <h1 id="hero-title">
              {t.title}
              <span>{t.line}</span>
            </h1>
            <p className="hero__lead">
              <InlineCodeText text={t.lead} />
            </p>

            <ul className="hero__facts" aria-label={en ? 'Verified facts' : '核心事實'}>
              {t.facts.map((fact) => (
                <li key={fact.label}>
                  <strong className="mono">{fact.value}</strong>
                  <span>{fact.label}</span>
                </li>
              ))}
            </ul>

            <div className="hero__install" id="install">
              <p className="hero__install-label mono">{t.installLabel}</p>
              <div className="copy-bar">
                <code className="mono">$ {TOOLCHAIN_DEMO.installCommand}</code>
                <button
                  type="button"
                  className="copy-bar__btn"
                  onClick={() => handleCopy('install', TOOLCHAIN_DEMO.installCommand, 'cli_copy_install')}
                >
                  {copiedKey === 'install' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedKey === 'install' ? (en ? 'Copied' : '已複製') : (en ? 'Copy' : '複製')}</span>
                </button>
              </div>
              <div className="copy-bar">
                <code className="mono">$ {TOOLCHAIN_DEMO.auditCommand}</code>
                <button
                  type="button"
                  className="copy-bar__btn"
                  onClick={() => handleCopy('audit', TOOLCHAIN_DEMO.auditCommand, 'cli_copy_audit')}
                >
                  {copiedKey === 'audit' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedKey === 'audit' ? (en ? 'Copied' : '已複製') : (en ? 'Copy' : '複製')}</span>
                </button>
              </div>

              <div className="hero__cta">
                <a className="btn btn--primary" href={rulesBase}>
                  {t.rulesLabel}
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                <a
                  className="btn btn--secondary"
                  href={GITHUB_RELEASES}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('outbound_releases', { source: 'hero' })}
                >
                  {t.releasesLabel}
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>

              <div className="hero__sublinks">
                <a
                  className="link"
                  href={GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('outbound_github', { source: 'hero' })}
                >
                  {t.sourceLabel}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a className="link" href="#report">
                  {t.reportLabel}
                  <ArrowDown size={15} aria-hidden="true" />
                </a>
              </div>

              <p className="hero__note">
                {en ? (
                  <>
                    CI note:{' '}
                    <a
                      href={GITHUB_ACTION}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('outbound_action', { source: 'hero' })}
                    >
                      vettalon-action@v1
                    </a>{' '}
                    (<code className="inline-code mono">v1.1.0</code>) supports native{' '}
                    <code className="inline-code mono">mode: toolchain</code>; native{' '}
                    <code className="inline-code mono">deps-check</code> Action mode is not yet added—install the CLI in CI and run{' '}
                    <code className="inline-code mono">vettalon deps-check . --format sarif</code> (macOS &amp; Linux runners).
                  </>
                ) : (
                  <>
                    GitHub Actions 說明：
                    <a
                      href={GITHUB_ACTION}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('outbound_action', { source: 'hero' })}
                    >
                      vettalon-action@v1
                    </a>
                    （<code className="inline-code mono">v1.1.0</code>）已正式上線支援原生{' '}
                    <code className="inline-code mono">mode: toolchain</code>；
                    <code className="inline-code mono">deps-check</code> 原生 Action mode 尚未加入，CI 請安裝 CLI 後執行{' '}
                    <code className="inline-code mono">vettalon deps-check . --format sarif</code>（macOS／Linux runner）。
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="hero__right">
            <figure className="hero-term" aria-label={t.terminalTitle}>
              <div className="hero-term__bar mono">
                <span>$ {TOOLCHAIN_DEMO.auditCommand}</span>
                <span className="hero-term__tag">{TOOLCHAIN_DEMO.rulesVersion}</span>
              </div>
              <div className="hero-term__body mono" tabIndex={0}>
                {TOOLCHAIN_DEMO.items.map((item) => (
                  <div className="hero-term__group" key={item.path}>
                    <div className="hero-term__file">
                      <span>{item.path}</span>
                      <span className="hero-term__kind">{item.agent}:{item.kind}</span>
                    </div>
                    {item.findings.map((finding) => (
                      <div className="hero-term__line" key={`${item.path}-${finding.rule}`}>
                        <span className={`hero-term__sev hero-term__sev--${finding.severity.toLowerCase()}`}>
                          {finding.severity}
                        </span>
                        <a className="hero-term__rule" href={`${rulesBase}#${finding.rule}`}>
                          {finding.rule}
                        </a>
                        <span className="hero-term__msg">{finding.summary}</span>
                      </div>
                    ))}
                  </div>
                ))}
                <div className="hero-term__summary">{TOOLCHAIN_DEMO.summaryLine}</div>
              </div>
              <details className="hero-term__raw">
                <summary className="mono">{t.rawToggle}</summary>
                <pre className="mono" tabIndex={0}><code>{en ? TOOLCHAIN_DEMO.verbatimStdout.en : TOOLCHAIN_DEMO.verbatimStdout.zh}</code></pre>
              </details>
              <figcaption className="hero-term__caption">
                {en ? TOOLCHAIN_DEMO.caption.en : TOOLCHAIN_DEMO.caption.zh}
              </figcaption>
            </figure>

            <aside className="hero-refs" aria-label={t.refsTitle}>
              <p className="hero-refs__title mono">{t.refsTitle}</p>
              <ul>
                {TOOLCHAIN_DEMO.references.map((ref) => (
                  <li key={ref.id}>
                    <a href={ref.url} target="_blank" rel="noopener noreferrer" className="mono">
                      <span>{ref.id}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                    <span>{en ? ref.noteEn : ref.noteZh}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <AgentMatrix />

      <section className="review-section sect" id="review" aria-labelledby="review-heading">
        <header className="journey-heading">
          <p className="eyebrow">{t.step}</p>
          <h2 className="sect__title" id="review-heading">
            {t.review}
            <br />
            <span>{t.reviewLine}</span>
          </h2>
          <p className="sect__lead">{t.intro}</p>
        </header>
        <div className="journey-layout">
          <div className="prism-stage-wrap"><PrismView /></div>
          <ReviewDemo />
        </div>
      </section>
    </>
  );
}
