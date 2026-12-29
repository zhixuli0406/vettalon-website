import { useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy } from 'lucide-react';
import { useLocale } from '../locale.js';
import { GITHUB, GITHUB_ACTION, GITHUB_RELEASES } from '../i18n.js';
import { DESKTOP_VERSION } from '../downloads.js';
import { TOOLCHAIN_DEMO } from '../data/toolchainDemo.js';
import { trackEvent } from '../analytics.js';
import { copyText, selectNodeText } from '../utils/copyText.js';
import OpticalRadar from './OpticalRadar.jsx';
import AuditSimulator from './AuditSimulator.jsx';
import OfflineFlowDiagram from './OfflineFlowDiagram.jsx';
import AgentMatrix from './AgentMatrix.jsx';
import PrismView from './PrismView.jsx';
import ReviewDemo from './ReviewDemo.jsx';

const copy = {
  zh: {
    lead: 'Apache-2.0 開源 Rust CLI v0.19.0（macOS & Linux），預設本機離線掃描 7 大 Agent 設定、40 條規則與 vettalon.policy.toml，零 LLM 呼叫。',
    desktop: `桌面版 ${DESKTOP_VERSION} 搭載 Core 0.19.0，內建離線 Tree-sitter 掃描，可找出 JavaScript、TypeScript 與 Python 的命令執行及路徑風險候選。`,
    releasesLabel: 'GitHub Releases',
    sourceLabel: 'GitHub 原始碼',
    reportLabel: '真實輸出',
    refsTitle: 'CVE 與研究依據',
    review: '多模型交叉覆核，讓候選經得起挑戰。',
    intro: `不同家族模型交叉反證；對符合目前 Python 限定格式的候選，CLI 與桌面 App ${DESKTOP_VERSION} 可綁定原始碼重現或隔離檢查修補，不改你的工作目錄。`,
  },
  en: {
    lead: 'Apache-2.0 Rust CLI v0.19.0 (macOS & Linux). Scan 7 AI agent control planes, 40 rules, and vettalon.policy.toml locally with zero LLM calls.',
    desktop: `Desktop ${DESKTOP_VERSION} bundles Core 0.19.0 with built-in offline Tree-sitter scanning for potential command execution and path risks in JavaScript, TypeScript, and Python.`,
    releasesLabel: 'GitHub Releases',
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
  const [copyStatus, setCopyStatus] = useState('');

  const handleCopy = async (event) => {
    const codeNode = event?.currentTarget?.closest?.('.copy-bar')?.querySelector?.('code') ?? null;
    const copied = await copyText(TOOLCHAIN_DEMO.auditCommand);
    if (!copied) {
      selectNodeText(codeNode);
      setCopyStatus('failed');
      return;
    }
    setCopyStatus('copied');
    trackEvent('cli_copy_audit', { source: 'hero', locale });
  };

  return (
    <>
      <OpticalRadar />

      <section className="hero-stage hero-workbench" aria-label={en ? 'Offline CLI walkthrough' : '離線 CLI 演練'}>
        <div className="hero__in">
          <p className="hero__lead">{t.lead}</p>
          <p className="hero__lead">{t.desktop}</p>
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
          <div className="hero__workbench">
            <div className="hero__commands">
              <div className="copy-bar">
                <code className="mono">$ {TOOLCHAIN_DEMO.auditCommand}</code>
                <button
                  type="button"
                  className="copy-bar__btn"
                  onClick={handleCopy}
                >
                  {copyStatus === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>
                    {copyStatus === 'copied'
                      ? (en ? 'Copied' : '已複製')
                      : copyStatus === 'failed'
                        ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                        : (en ? 'Copy' : '複製')}
                  </span>
                </button>
              </div>
              {copyStatus === 'failed' && (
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
                    vettalon-action@v1.3.1
                  </a>{' '}
                  <span className="mono">(4 modes, blocks SARIF upload on exit 2)</span>.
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
                    vettalon-action@v1.3.1
                  </a>{' '}
                  <span className="mono">（四模式，遇 exit 2 嚴禁上傳 SARIF）</span>。
                </>
              )}
            </p>
          </div>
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
