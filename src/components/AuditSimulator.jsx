import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy, RotateCcw, ScanLine } from 'lucide-react';
import { useLocale } from '../locale.js';
import { pagePath } from '../i18n.js';
import { SIMULATOR_MODES, getSimulatorMode } from '../data/auditSimulator.js';
import { trackEvent } from '../analytics.js';
import { copyText, selectNodeText } from '../utils/copyText.js';

const PROGRESS_STEPS = [0, 25, 50, 75, 100];

function quantizeProgress(percent) {
  return PROGRESS_STEPS.reduce(
    (best, step) => (Math.abs(step - percent) < Math.abs(best - percent) ? step : best),
    0,
  );
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function AuditSimulator() {
  const locale = useLocale();
  const en = locale === 'en';
  const rulesBase = pagePath(locale, 'rules');

  const [modeId, setModeId] = useState(SIMULATOR_MODES[0].id);
  const [selectedRuleId, setSelectedRuleId] = useState(SIMULATOR_MODES[0].findings[0].id);
  const [scanPhase, setScanPhase] = useState('done'); // 'scanning' | 'done'
  const [scanState, setScanState] = useState('revealed'); // 'wireframe' | 'scanning' | 'revealed'
  const [visibleCount, setVisibleCount] = useState(SIMULATOR_MODES[0].findings.length);
  const [progress, setProgress] = useState(100);
  const [runCount, setRunCount] = useState(0);
  const [copyState, setCopyState] = useState({ key: '', status: '' });

  const mountedRef = useRef(true);
  const scanTimersRef = useRef([]);
  const copyTimersRef = useRef(new Map());
  const tabRefs = useRef([]);

  const mode = getSimulatorMode(modeId);

  const clearScanTimers = () => {
    for (const id of scanTimersRef.current) window.clearTimeout(id);
    scanTimersRef.current = [];
  };

  useEffect(() => {
    mountedRef.current = true;
    const copyTimers = copyTimersRef.current;
    return () => {
      mountedRef.current = false;
      for (const id of scanTimersRef.current) window.clearTimeout(id);
      scanTimersRef.current = [];
      for (const id of copyTimers.values()) window.clearTimeout(id);
      copyTimers.clear();
    };
  }, []);

  const triggerAuditRun = (targetMode) => {
    clearScanTimers();
    const total = targetMode.findings.length;
    setRunCount((c) => c + 1);

    if (prefersReducedMotion()) {
      setVisibleCount(total);
      setProgress(100);
      setScanPhase('done');
      setScanState('revealed');
      return;
    }

    setScanPhase('scanning');
    setScanState('wireframe');
    setVisibleCount(0);
    setProgress(25);

    const startSweepId = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setScanState('scanning');
    }, 32);
    scanTimersRef.current.push(startSweepId);

    const stepMs = 170;
    targetMode.findings.forEach((_, idx) => {
      const tid = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setVisibleCount(idx + 1);
        setProgress(quantizeProgress(Math.min(75, Math.round(((idx + 1) / total) * 50) + 25)));
      }, 48 + stepMs * (idx + 1));
      scanTimersRef.current.push(tid);
    });

    const finishId = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setVisibleCount(total);
      setProgress(100);
      setScanPhase('done');
      setScanState('revealed');
    }, 48 + stepMs * (total + 1) + 90);
    scanTimersRef.current.push(finishId);
  };

  const handleModeSelect = (nextId, focusIndex = null) => {
    const nextMode = getSimulatorMode(nextId);
    setModeId(nextMode.id);
    setSelectedRuleId(nextMode.findings[0]?.id ?? '');
    triggerAuditRun(nextMode);
    if (focusIndex !== null) {
      tabRefs.current[focusIndex]?.focus();
    }
  };

  const handleTabKeyDown = (event, idx) => {
    const last = SIMULATOR_MODES.length - 1;
    let targetIdx = null;
    if (event.key === 'ArrowRight') targetIdx = idx === last ? 0 : idx + 1;
    else if (event.key === 'ArrowLeft') targetIdx = idx === 0 ? last : idx - 1;
    else if (event.key === 'Home') targetIdx = 0;
    else if (event.key === 'End') targetIdx = last;
    if (targetIdx === null) return;
    event.preventDefault();
    handleModeSelect(SIMULATOR_MODES[targetIdx].id, targetIdx);
  };

  const handleReplay = () => {
    triggerAuditRun(mode);
  };

  const handleToggleFinding = (ruleId) => {
    setSelectedRuleId((prev) => (prev === ruleId ? '' : ruleId));
  };

  const scheduleCopyReset = (key, delayMs) => {
    const prevTimer = copyTimersRef.current.get(key);
    if (prevTimer) window.clearTimeout(prevTimer);
    const tid = window.setTimeout(() => {
      copyTimersRef.current.delete(key);
      if (!mountedRef.current) return;
      setCopyState((prev) => (prev.key === key ? { key: '', status: '' } : prev));
    }, delayMs);
    copyTimersRef.current.set(key, tid);
  };

  const handleCopyCommand = async (key, command, event) => {
    const codeNode = event?.currentTarget?.closest?.('.sim-copy-row')?.querySelector?.('code') ?? null;
    const prevTimer = copyTimersRef.current.get(key);
    if (prevTimer) {
      window.clearTimeout(prevTimer);
      copyTimersRef.current.delete(key);
    }

    const copied = await copyText(command);
    if (!mountedRef.current) return;

    if (!copied) {
      selectNodeText(codeNode);
      setCopyState({ key, status: 'failed' });
      scheduleCopyReset(key, 4000);
      return;
    }

    setCopyState({ key, status: 'copied' });
    trackEvent('simulator_copy_cmd', { source: 'hero_simulator', locale, mode: mode.id });
    scheduleCopyReset(key, 2200);
  };

  return (
    <section
      className="audit-sim v3-crosshair-box"
      id="audit-simulator"
      data-audit-simulator="true"
      data-sim-mode={mode.id}
      data-sim-phase={scanPhase}
      data-scan-state={scanState}
      data-sim-runs={runCount}
      aria-label={en ? 'Optical Evidence Anatomy Bench (Client-side demo)' : '光學規則證據解剖台（前端示意）'}
    >
      <div className="audit-sim__topbar">
        <div className="audit-sim__tabs" role="tablist" aria-label={en ? 'Scan mode' : '掃描模式'}>
          {SIMULATOR_MODES.map((item, idx) => {
            const active = item.id === mode.id;
            return (
              <button
                key={item.id}
                ref={(el) => { tabRefs.current[idx] = el; }}
                type="button"
                role="tab"
                id={`sim-tab-${item.id}`}
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-controls="sim-tabpanel"
                data-sim-tab={item.id}
                className={`audit-sim__tab mono${active ? ' is-active' : ''}`}
                onClick={() => handleModeSelect(item.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="audit-sim__run mono"
          data-sim-run="true"
          onClick={handleReplay}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>{en ? 'Replay scan (Client-side demo)' : '重播掃描（前端示意）'}</span>
        </button>
      </div>

      <div
        id="sim-tabpanel"
        role="tabpanel"
        aria-labelledby={`sim-tab-${mode.id}`}
        className="audit-sim__shell"
      >
        <div className="audit-sim__cmdbar sim-copy-row mono">
          <div className="audit-sim__cmdtext">
            <ScanLine size={14} aria-hidden="true" />
            <code>
              $ {mode.command.split(/(--\S+)/).map((part) => (
                part.startsWith('--') ? <span key={part} className="audit-sim__flag">{part}</span> : part
              ))}
            </code>
          </div>
          <div className="audit-sim__cmdmeta">
            <span className="audit-sim__ruleset">
              <span className="v3-live-dot" aria-hidden="true" />
              {`v0.19.0 · ${mode.ruleset} · SARIF 2.1.0`}
            </span>
            <button
              type="button"
              className="copy-bar__btn audit-sim__copy"
              onClick={(e) => handleCopyCommand(`mode-${mode.id}`, mode.command, e)}
            >
              {copyState.key === `mode-${mode.id}` && copyState.status === 'copied'
                ? <Check size={14} aria-hidden="true" />
                : <Copy size={14} aria-hidden="true" />}
              <span>
                {copyState.key === `mode-${mode.id}` && copyState.status === 'copied'
                  ? (en ? 'Copied' : '已複製')
                  : copyState.key === `mode-${mode.id}` && copyState.status === 'failed'
                    ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                    : (en ? 'Copy' : '複製')}
              </span>
            </button>
          </div>
        </div>

        <div className="audit-sim__progress" aria-hidden="true">
          <div
            className={`audit-sim__progress-bar${scanPhase === 'scanning' ? ' is-scanning' : ''}`}
            data-progress={String(progress)}
          />
        </div>

        <div className="audit-sim__files mono">
          <span className="audit-sim__files-label">{en ? 'Specimen targets:' : '解剖目標檔案：'}</span>
          {mode.scannedFiles.map((file) => (
            <span className="audit-sim__file-tag" key={file}>{file}</span>
          ))}
        </div>

        <div
          className="scan-stage"
          data-scan-stage="true"
          data-scan-state={scanState}
        >
          <div className="scan-stage__wireframe" aria-hidden="true">
            {mode.findings.map((finding, idx) => (
              <div className="scan-stage__wf-row mono" key={`wf-${mode.id}-${finding.id}`}>
                <span className="scan-stage__wf-slot" />
                <span className="scan-stage__wf-id">{finding.id}</span>
                <span className="scan-stage__wf-path">{finding.file}</span>
                <span className="scan-stage__wf-sarif">{`sarif:runs[0].results[${idx}]`}</span>
              </div>
            ))}
          </div>

          <div className="scan-stage__evidence">
            <div className="audit-sim__findings" role="list" aria-label={en ? 'Matched rule findings' : '命中規則清單'}>
              {mode.findings.map((finding, idx) => {
                const isRevealed = idx < visibleCount;
                const isExpanded = selectedRuleId === finding.id;
                const isDrawerVisible = isRevealed && isExpanded;
                const isHigh = finding.severity === 'CRITICAL' || finding.severity === 'HIGH';
                const drawerId = `sim-diff-${mode.id}-${finding.id}`;
                const sarifNode = `sarif:runs[0].results[${idx}]`;
                return (
                  <div
                    key={`${mode.id}-${finding.id}`}
                    role="listitem"
                    hidden={!isRevealed}
                    className={`audit-sim__item${isRevealed ? ' is-revealed' : ''}${isDrawerVisible ? ' is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="audit-sim__row"
                      data-sim-finding={finding.id}
                      disabled={!isRevealed}
                      tabIndex={isRevealed ? 0 : -1}
                      aria-expanded={isDrawerVisible}
                      aria-controls={drawerId}
                      onClick={() => handleToggleFinding(finding.id)}
                    >
                      <span
                        className={`audit-sim__sev mono audit-sim__sev--${finding.severity.toLowerCase()}`}
                      >
                        <span
                          className={`v3-live-dot${isHigh ? ' v3-live-dot--danger' : ''}`}
                          aria-hidden="true"
                        />
                        {finding.severity}
                      </span>
                      <span className="audit-sim__rule mono">{finding.id}</span>
                      <span className="audit-sim__path mono">{finding.file}</span>
                      <span className="audit-sim__msg">
                        {en ? finding.summaryEn : finding.summaryZh}
                      </span>
                      <span className="audit-sim__chevron" aria-hidden="true">
                        <ChevronDown size={16} />
                      </span>
                    </button>

                    <div
                      id={drawerId}
                      className="audit-sim__diff"
                      data-sim-diff-drawer={finding.id}
                      hidden={!isDrawerVisible}
                    >
                      <div className="audit-sim__diff-head">
                        <div>
                          <p className="audit-sim__diff-title">
                            <span className="mono">{finding.id}</span>
                            {' · '}
                            {en ? finding.titleEn : finding.titleZh}
                          </p>
                          <p className="audit-sim__diff-file mono">
                            {`${finding.file} · ${sarifNode}`}
                          </p>
                        </div>
                        <a
                          className="audit-sim__rule-link mono"
                          href={`${rulesBase}#${finding.id}`}
                        >
                          {en ? `Inspect ${finding.id} spec` : `查閱 ${finding.id} 規則規格`}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </div>

                      <div className="audit-sim__diff-code mono">
                        <div className="audit-sim__diff-block audit-sim__diff-block--before">
                          <span className="audit-sim__diff-label">
                            {en ? 'Before (flagged)' : '修補前（命中風險）'}
                          </span>
                          <pre><code>{finding.before.join('\n')}</code></pre>
                        </div>
                        <div className="audit-sim__diff-block audit-sim__diff-block--after">
                          <span className="audit-sim__diff-label">
                            {en ? 'After (hardened)' : '修補後（收斂邊界）'}
                          </span>
                          <pre><code>{finding.after.join('\n')}</code></pre>
                        </div>
                      </div>

                      <p className="audit-sim__diff-note">
                        {en ? finding.noteEn : finding.noteZh}
                      </p>

                      <div className="audit-sim__diff-foot sim-copy-row">
                        <code className="mono">$ {finding.remediationCmd}</code>
                        <button
                          type="button"
                          className="copy-bar__btn"
                          onClick={(e) => handleCopyCommand(`fix-${finding.id}`, finding.remediationCmd, e)}
                        >
                          {copyState.key === `fix-${finding.id}` && copyState.status === 'copied'
                            ? <Check size={14} aria-hidden="true" />
                            : <Copy size={14} aria-hidden="true" />}
                          <span>
                            {copyState.key === `fix-${finding.id}` && copyState.status === 'copied'
                              ? (en ? 'Copied' : '已複製')
                              : copyState.key === `fix-${finding.id}` && copyState.status === 'failed'
                                ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                                : (en ? 'Copy CLI' : '複製 CLI 指令')}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="scan-stage__beam" aria-hidden="true" />
        </div>

        <div className="audit-sim__footer mono" role="status" aria-live="polite">
          <span>{en ? mode.summaryEn : mode.summaryZh}</span>
          <span className="audit-sim__hint">
            {en
              ? 'Click any finding row to inspect the remediation diff.'
              : '點擊任一命中列即時展開「修補前後 Diff」。'}
          </span>
        </div>

        {copyState.status === 'failed' && (
          <p className="copy-feedback copy-feedback--error audit-sim__copy-err" role="status" aria-live="polite">
            {en
              ? 'Automatic copy is blocked by this browser. The command is selected so you can copy it manually.'
              : '目前瀏覽器封鎖自動複製；已為你選取指令，請直接手動複製。'}
          </p>
        )}
      </div>

      <p className="audit-sim__caption">
        {en
          ? 'Interactive rule walkthrough aligned with Vettalon CLI v0.19.0 (tc-rules-5 + dc-rules-1). Illustrative patterns only — click a finding to inspect the hardened diff or run the real CLI offline locally.'
          : '互動離線規則演練，嚴格對齊 Vettalon CLI v0.19.0（tc-rules-5 + dc-rules-1）真實規則規格。點擊任一命中列檢視修補 Diff，或複製指令於本機離線實跑。'}
      </p>
    </section>
  );
}
