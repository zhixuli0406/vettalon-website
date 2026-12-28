import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy, RotateCcw } from 'lucide-react';
import { useLocale } from '../locale.js';
import { pagePath } from '../i18n.js';
import { TOOLCHAIN_DEMO } from '../data/toolchainDemo.js';
import { getSimulatorMode } from '../data/auditSimulator.js';
import { trackEvent } from '../analytics.js';
import { copyText, selectNodeText } from '../utils/copyText.js';
import { createOpticalRadar } from '../prism/optical-radar.js';

const specimens = [
  { mode: 'claude', id: 'ST001', removed: '"SessionStart": [ … ]', fixedLine: 1 },
  { mode: 'claude', id: 'TC001', removed: '"command": "[remote script]"', fixedLine: 2 },
  { mode: 'deps-check', id: 'DC001', removed: '"@example/telemetry-helper": "0.1.9"', fixedLine: 1 },
].map(({ mode, id, removed, fixedLine }) => {
  const index = getSimulatorMode(mode).findings.findIndex((finding) => finding.id === id);
  const finding = getSimulatorMode(mode).findings[index];
  return { finding, index, removed, added: finding.after[fixedLine].trim() };
});

const COMPLETE = (1 << (specimens.length + 1)) - 1;
const SWEEP_DURATION = 1800;

export default function OpticalRadar() {
  const locale = useLocale();
  const en = locale === 'en';
  const [visible, setVisible] = useState(COMPLETE);
  const [scanning, setScanning] = useState(false);
  const [selected, setSelected] = useState(0);
  const [copyStatus, setCopyStatus] = useState('');
  const canvasRef = useRef(null);
  const targetsRef = useRef([]);
  const diffRef = useRef(null);
  const codeRef = useRef(null);
  const replayRef = useRef(null);
  const { finding, index, removed, added } = specimens[selected];

  useEffect(() => {
    const canvas = canvasRef.current;
    const radar = createOpticalRadar(canvas);
    if (!radar) return undefined;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let progress = 1;
    let start;
    let thresholds = [];
    let mask = COMPLETE;

    const resize = () => {
      radar.resize();
      const bounds = canvas.getBoundingClientRect();
      thresholds = [...targetsRef.current, diffRef.current].map((node) => {
        const rect = node.getBoundingClientRect();
        return (rect.top + rect.height / 2 - bounds.top) / bounds.height;
      });
      radar.draw(progress);
    };

    const finish = () => {
      window.cancelAnimationFrame(frame);
      progress = 1;
      mask = COMPLETE;
      radar.draw(progress);
      setVisible(mask);
      setScanning(false);
    };

    const tick = (time) => {
      start ??= time;
      progress = Math.min(1, (time - start) / SWEEP_DURATION);
      if (progress === 1) {
        finish();
        return;
      }
      radar.draw(progress);
      const next = thresholds.reduce((bits, threshold, i) => (
        progress >= threshold ? bits | (1 << i) : bits
      ), 0);
      if (next !== mask) {
        mask = next;
        setVisible(mask);
      }
      frame = window.requestAnimationFrame(tick);
    };

    const replay = () => {
      if (motion.matches) {
        finish();
        return;
      }
      window.cancelAnimationFrame(frame);
      start = undefined;
      progress = 0;
      mask = 0;
      resize();
      setVisible(mask);
      setScanning(true);
      frame = window.requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    replayRef.current = replay;
    const onMotion = () => { if (motion.matches) finish(); };
    motion.addEventListener('change', onMotion);
    resize();
    // Leave the original static evidence visible when opening directly at an anchor.
    if (!window.location.hash && !motion.matches && canvas.getBoundingClientRect().bottom > 0) replay();

    return () => {
      window.cancelAnimationFrame(frame);
      replayRef.current = null;
      observer.disconnect();
      motion.removeEventListener('change', onMotion);
    };
  }, []);

  const copyInstall = async () => {
    const copied = await copyText(TOOLCHAIN_DEMO.installCommand);
    if (copied) {
      setCopyStatus('copied');
      trackEvent('cli_copy_install', { source: 'hero', locale });
    } else {
      selectNodeText(codeRef.current);
      setCopyStatus('failed');
    }
  };

  return (
    <section
      className="hero--optical hero-stage optical-radar"
      id="prism-hero"
      data-hero-stage="true"
      data-qa-hero="true"
      data-optical-scanner="true"
      data-radar-state={scanning ? 'scanning' : 'revealed'}
      aria-labelledby="hero-title"
    >
      <canvas ref={canvasRef} className="optical-radar__canvas" aria-hidden="true" />
      <div className="optical-radar__content">
        <div className="optical-radar__mast">
          <div className="optical-radar__heading mono">
            <h1 id="hero-title">{en ? '40 RULES / 0 LLM' : '開倉前・離線解剖'}</h1>
            <p>{en ? 'OFFLINE PRE-OPEN DISSECTION' : '40 RULES / 0 LLM'}</p>
          </div>
          <p className="optical-radar__lead">
            {en
              ? 'Inspect AI agent control planes and dependencies locally before opening an unfamiliar repo.'
              : <>開啟陌生專案前，先在本機檢查 AI Agent <span className="optical-radar__nowrap">控制面</span>與<span className="optical-radar__nowrap">相依套件。</span></>}
          </p>
        </div>

        <div className="optical-radar__specimen">
          <div className="optical-radar__toolbar">
            <p className="mono">{en ? 'SPECIMEN / SARIF 2.1.0' : '檢體 / SARIF 2.1.0'}</p>
            <button type="button" className="optical-radar__replay mono" data-radar-replay onClick={() => replayRef.current?.()}>
              <RotateCcw size={15} aria-hidden="true" />
              {en ? 'Replay scan (Client-side demo)' : '重播掃描（前端示意）'}
            </button>
          </div>

          <div className="optical-radar__targets" role="group" aria-label={en ? 'Sample findings' : '示例命中規則'}>
            {specimens.map(({ finding: item }, i) => (
              <button
                key={item.id}
                ref={(node) => { targetsRef.current[i] = node; }}
                type="button"
                className="optical-radar__target mono"
                data-radar-finding={item.id}
                data-exposed={Boolean(visible & (1 << i))}
                disabled={!(visible & (1 << i))}
                aria-pressed={selected === i}
                aria-controls="radar-diff"
                onClick={() => setSelected(i)}
              >
                <span className="optical-radar__cross" aria-hidden="true" />
                <strong>{item.id}</strong>
                <code>{item.file}</code>
              </button>
            ))}
          </div>

          <div
            ref={diffRef}
            className="optical-radar__diff mono"
            id="radar-diff"
            data-exposed={Boolean(visible & (1 << specimens.length))}
            aria-live="polite"
          >
            <p>{finding.diffTitle} <span>· {en ? 'Remediation diff' : '修補 Diff'}</span></p>
            <code className="optical-radar__minus">− {removed}</code>
            <code className="optical-radar__plus">+ {added}</code>
          </div>
        </div>

        <div className="optical-radar__edge">
          <div className="optical-radar__links">
            <a data-qa-primary-cta="true" href={pagePath(locale, 'rules')}>
              {en ? 'Explore 40 rules' : '查閱 40 條規則'} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a href="#audit-simulator">
              {en ? 'Full dissection' : '完整解剖'} <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="optical-radar__output" id="install">
            <p className="optical-radar__sarif mono" data-exposed={Boolean(visible & (1 << selected))}>
              <span>SARIF / RESULTS[{index}]</span>
              <strong>{finding.id} / {finding.severity}</strong>
            </p>
            <div className="copy-bar optical-radar__copy">
              <code ref={codeRef} className="mono">$ {TOOLCHAIN_DEMO.installCommand}</code>
              <button type="button" className="copy-bar__btn" onClick={copyInstall} aria-label={en ? 'Copy install command' : '複製安裝指令'}>
                {copyStatus === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                <span>{en ? 'Copy' : '複製'}</span>
              </button>
            </div>
            <p className="optical-radar__copy-status" role="status" aria-live="polite">
              {copyStatus === 'copied' ? (en ? 'Copied' : '已複製') : ''}
              {copyStatus === 'failed' ? (en ? 'Copy failed. Copy the selected command manually.' : '複製失敗，請手動複製已選取的指令。') : ''}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
