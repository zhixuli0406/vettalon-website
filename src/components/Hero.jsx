import { useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy } from 'lucide-react';
import { useLocale } from '../locale.js';
import { GITHUB, GITHUB_ACTION, GITHUB_RELEASES, pagePath } from '../i18n.js';
import { DESKTOP_VERSION } from '../downloads.js';
import { TOOLCHAIN_DEMO } from '../data/toolchainDemo.js';
import { trackEvent } from '../analytics.js';
import { copyText, selectNodeText } from '../utils/copyText.js';
import AuditSimulator from './AuditSimulator.jsx';
import OfflineFlowDiagram from './OfflineFlowDiagram.jsx';
import AgentMatrix from './AgentMatrix.jsx';
import InlineCodeText from './InlineCodeText.jsx';
import PrismView from './PrismView.jsx';
import ReviewDemo from './ReviewDemo.jsx';

const copy = {
  zh: {
    title: '開啟陌生專案前，先離線稽核 AI Agent 控制面。',
    lead: 'Apache-2.0 開源 Rust CLI `v0.13.0`（macOS & Linux），預設本機離線掃描 7 大 Agent 設定、40 條規則與 `vettalon.policy.toml`，零 LLM 呼叫。',
    installLabel: 'CLI v0.13.0 · Open Source · Apache-2.0 · macOS & Linux（toolchain audit 與 deps-check 預設 100% 離線）',
    releasesLabel: 'GitHub Releases',
    rulesLabel: '40 條規則百科',
    sourceLabel: 'GitHub 原始碼',
    reportLabel: '真實輸出',
    refsTitle: 'CVE 與研究依據',
    review: '多模型交叉覆核，讓候選經得起挑戰。',
    intro: `不同家族模型交叉反證；對符合目前 Python 限定格式的候選，CLI 與桌面 App ${DESKTOP_VERSION} 可綁定原始碼重現或隔離檢查修補，不改你的工作目錄。`,
  },
  en: {
    title: 'Audit AI agent configs offline before opening an untrusted repo.',
    lead: 'Apache-2.0 Rust CLI `v0.13.0` (macOS & Linux). Scan 7 AI agent control planes, 40 rules, and `vettalon.policy.toml` locally with zero LLM calls.',
    installLabel: 'CLI v0.13.0 · Open Source · Apache-2.0 · macOS & Linux (toolchain audit & deps-check run 100% offline by default)',
    releasesLabel: 'GitHub Releases',
    rulesLabel: '40 Rules Encyclopedia',
    sourceLabel: 'GitHub Source',
    reportLabel: 'Real output',
    refsTitle: 'Public CVEs & research',
    review: 'Challenge every candidate with another model family.',
    intro: `Different model families challenge each other first. For supported Python findings, the CLI and desktop app ${DESKTOP_VERSION} can reproduce or verify a fix in an isolated copy without changing your working tree.`,
  },
};

export default function Hero() {
  const locale = useLocale();
  const en = locale === 'en';
  const t = copy[locale] ?? copy.zh;
  const rulesBase = pagePath(locale, 'rules');
  const [copyState, setCopyState] = useState({ key: '', status: '' });

  const handleCopy = async (key, value, eventName, event) => {
    const codeNode = event?.currentTarget?.closest?.('.copy-bar')?.querySelector?.('code') ?? null;
    const copied = await copyText(value);
    if (!copied) {
      selectNodeText(codeNode);
      setCopyState({ key, status: 'failed' });
      window.setTimeout(() => setCopyState((prev) => (prev.key === key ? { key: '', status: '' } : prev)), 4000);
      return;
    }
    setCopyState({ key, status: 'copied' });
    trackEvent(eventName, { source: 'hero', locale });
    window.setTimeout(() => setCopyState((prev) => (prev.key === key ? { key: '', status: '' } : prev)), 2200);
  };

  return (
    <>
      <section
        className="hero hero--architectural hero-stage v3-dot-grid"
        id="prism-hero"
        data-hero-stage="true"
        data-qa-hero="true"
        aria-labelledby="hero-title"
      >
        <div className="hero__in">
          <div className="hero__masthead">
            <h1 id="hero-title">{t.title}</h1>
            <p className="hero__lead">
              <InlineCodeText text={t.lead} />
            </p>
            <div className="hero__actions">
              <a className="btn btn--primary" data-qa-primary-cta="true" href={rulesBase}>
                {t.rulesLabel}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <div className="hero__sublinks">
                <a
                  className="link"
                  href={GITHUB_RELEASES}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('outbound_releases', { source: 'hero' })}
                >
                  {t.releasesLabel}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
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
            </div>
          </div>

          <div className="hero__workbench" id="install">
            <p className="hero__install-label mono">{t.installLabel}</p>
            <div className="hero__commands">
              <div className="copy-bar">
                <code className="mono">$ {TOOLCHAIN_DEMO.installCommand}</code>
                <button
                  type="button"
                  className="copy-bar__btn"
                  onClick={(e) => handleCopy('install', TOOLCHAIN_DEMO.installCommand, 'cli_copy_install', e)}
                >
                  {copyState.key === 'install' && copyState.status === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>
                    {copyState.key === 'install' && copyState.status === 'copied'
                      ? (en ? 'Copied' : '已複製')
                      : copyState.key === 'install' && copyState.status === 'failed'
                        ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                        : (en ? 'Copy' : '複製')}
                  </span>
                </button>
              </div>
              <div className="copy-bar">
                <code className="mono">$ {TOOLCHAIN_DEMO.auditCommand}</code>
                <button
                  type="button"
                  className="copy-bar__btn"
                  onClick={(e) => handleCopy('audit', TOOLCHAIN_DEMO.auditCommand, 'cli_copy_audit', e)}
                >
                  {copyState.key === 'audit' && copyState.status === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>
                    {copyState.key === 'audit' && copyState.status === 'copied'
                      ? (en ? 'Copied' : '已複製')
                      : copyState.key === 'audit' && copyState.status === 'failed'
                        ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                        : (en ? 'Copy' : '複製')}
                  </span>
                </button>
              </div>
              {copyState.status === 'failed' && (
                <p className="copy-feedback copy-feedback--error" role="status" aria-live="polite">
                  {en
                    ? 'Automatic copy is blocked by this browser. The command is selected so you can copy it manually.'
                    : '目前瀏覽器封鎖自動複製；已為你選取指令，請直接手動複製。'}
                </p>
              )}
            </div>

            <p className="hero__note">
              {en ? (
                <>
                  CI:{' '}
                  <a
                    href={GITHUB_ACTION}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('outbound_action', { source: 'hero' })}
                  >
                    vettalon-action@v1
                  </a>{' '}
                  (<code className="inline-code mono">v1.2.0</code>, 4 modes, blocks SARIF upload on{' '}
                  <code className="inline-code mono">exit 2</code>).
                </>
              ) : (
                <>
                  CI 整合：
                  <a
                    href={GITHUB_ACTION}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('outbound_action', { source: 'hero' })}
                  >
                    vettalon-action@v1
                  </a>
                  （<code className="inline-code mono">v1.2.0</code> 四模式，遇{' '}
                  <code className="inline-code mono">exit 2</code> 嚴禁上傳 SARIF）。
                </>
              )}
            </p>
          </div>

          <div className="hero__stage">
            <AuditSimulator />

            <aside className="hero-refs" aria-label={t.refsTitle}>
              <p className="hero-refs__title mono">{t.refsTitle}</p>
              <ul>
                {TOOLCHAIN_DEMO.references.map((ref) => (
                  <li key={ref.id}>
                    <a href={ref.url} target="_blank" rel="noopener noreferrer" className="mono">
                      <span>{ref.id}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                    <span>{en ? ref.noteEn : ref.noteZh}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <OfflineFlowDiagram />

      <AgentMatrix />

      <section className="review-section sect" id="review" aria-labelledby="review-heading">
        <header className="journey-heading">
          <h2 className="sect__title" id="review-heading">{t.review}</h2>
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
