import { useState } from 'react';
import { useLocale } from '../locale.js';

const copy = {
  zh: {
    heading: '零 LLM 離線稽核訊號架構',
    lead: '點擊節點檢視資料流脈衝與網路邊界：toolchain audit/pin 與 deps-check 預設 100% 本機離線，選配連網明確隔離。',
    ariaLabel: 'Vettalon v0.13.0 toolchain audit/pin 與 deps-check 預設離線與選配連網資料流架構圖：Local Rules、Zero LLM、Policy Gate 與 Opt-in Network',
    controlsLabel: '選擇架構節點以檢視資料流與邊界',
    offlineTag: '預設 100% 離線主幹（toolchain audit/pin · deps-check）',
    optinTag: '選配連網分支（預設關閉）',
    nodes: [
      {
        id: 'local-rules',
        label: 'Local Rules (40)',
        sub: '35 tc-rules-5 + 5 dc-rules-1',
        items: ['7 大 Agent 控制面與規則檔', 'package.json · pyproject.toml · Cargo.toml'],
        detail: '本機讀取 7 大 Agent 設定、技能與依賴檔，套用 35 條控制面規則與 5 條依賴規則，內建符號連結隔離。',
        flags: 'vettalon toolchain audit --scope project | vettalon deps-check .',
      },
      {
        id: 'zero-llm',
        label: 'Zero LLM',
        sub: '預設 100% 本機離線',
        items: ['toolchain audit/pin · deps-check', '0 LLM 呼叫 · 免 API Key · 不上傳原始碼'],
        detail: '預設離線範圍嚴格限定 toolchain audit/pin 與 deps-check 預設模式：零 LLM 呼叫、零雲端上傳、無授權檢核。',
        flags: 'macOS & Linux · ~/.vettalon/mal-index · zero network',
      },
      {
        id: 'policy-gate',
        label: 'Policy Gate',
        sub: 'vettalon.gate/1 · exit 0/1/2',
        items: ['vettalon.policy.toml (schema v1)', 'SARIF 2.1.0 N = V + U · exit 2 禁傳'],
        detail: '依固定優先序套用單倉政策並輸出 canonical policy_digest；vettalon-action v1.2.0 遇 exit 2 嚴禁上傳 SARIF。',
        flags: 'vettalon verification gate | --format sarif',
      },
      {
        id: 'opt-in-network',
        label: 'Opt-in Network',
        sub: '--rank jev / --online / deep / hunt',
        items: ['--rank jev 僅傳結構中繼資料至 TypeSafe', '--online · --profile deep · hunt 選配啟用'],
        detail: '選配連網（預設關閉）：僅於明確啟用 --online（DC004/DC005/MC008）、--rank jev（僅送結構中繼資料至 TypeSafe）、--profile deep 或 hunt 時才連網。',
        flags: '--online | --rank jev | --profile deep | hunt',
      },
    ],
    boundary: '選配連網（預設關閉）：僅於明確啟用 --online（DC004／DC005／MC008）、--profile deep、--rank jev（僅送結構中繼資料至 TypeSafe）或 hunt 時才連網。',
  },
  en: {
    heading: 'Zero-LLM offline audit signal flow',
    lead: 'Click any node to pulse the data path and inspect boundaries: toolchain audit/pin and deps-check run 100% offline by default.',
    ariaLabel: 'Vettalon v0.13.0 interactive data flow diagram: Local Rules, Zero LLM, Policy Gate, and Opt-in Network (--rank jev / --online / --profile deep / hunt)',
    controlsLabel: 'Select an architecture node to inspect its data flow and boundary',
    offlineTag: 'Default 100% offline path (toolchain audit/pin · deps-check)',
    optinTag: 'Opt-in network branch (off by default)',
    nodes: [
      {
        id: 'local-rules',
        label: 'Local Rules (40)',
        sub: '35 tc-rules-5 + 5 dc-rules-1',
        items: ['7 AI agent control planes & rules', 'package.json · pyproject.toml · Cargo.toml'],
        detail: 'Reads 7 AI coding agent control planes and dependency manifests locally under symlink containment across 40 deterministic rules.',
        flags: 'vettalon toolchain audit --scope project | vettalon deps-check .',
      },
      {
        id: 'zero-llm',
        label: 'Zero LLM',
        sub: '100% offline default',
        items: ['toolchain audit/pin · deps-check', '0 LLM calls · no API key · no source upload'],
        detail: 'Default offline scope applies to toolchain audit/pin and default deps-check: zero LLM calls, no source upload, and no license check.',
        flags: 'macOS & Linux · ~/.vettalon/mal-index · zero network',
      },
      {
        id: 'policy-gate',
        label: 'Policy Gate',
        sub: 'vettalon.gate/1 · exit 0/1/2',
        items: ['vettalon.policy.toml (schema v1)', 'SARIF 2.1.0 N = V + U · exit 2 blocks upload'],
        detail: 'Applies repo Policy-as-Code with canonical policy_digest; vettalon-action v1.2.0 blocks SARIF upload on exit 2.',
        flags: 'vettalon verification gate | --format sarif',
      },
      {
        id: 'opt-in-network',
        label: 'Opt-in Network',
        sub: '--rank jev / --online / deep / hunt',
        items: ['--rank jev sends metadata only to TypeSafe', '--online · --profile deep · hunt opt-in'],
        detail: 'Opt-in network (off by default): only contacts external endpoints when explicitly passing --online (DC004/DC005/MC008), --rank jev (metadata only to TypeSafe), --profile deep, or hunt.',
        flags: '--online | --rank jev | --profile deep | hunt',
      },
    ],
    boundary: 'Opt-in network (off by default): --online (DC004/DC005/MC008), --profile deep, --rank jev (metadata only to TypeSafe), or hunt.',
  },
};

export default function OfflineFlowDiagram() {
  const locale = useLocale();
  const t = copy[locale] ?? copy.zh;
  const [activeId, setActiveId] = useState('local-rules');
  const activeNode = t.nodes.find((n) => n.id === activeId) ?? t.nodes[0];
  const isOptIn = activeId === 'opt-in-network';

  const nodeCoords = [
    { id: 'local-rules', x: 20, y: 44, w: 320 },
    { id: 'zero-llm', x: 380, y: 44, w: 320 },
    { id: 'policy-gate', x: 740, y: 44, w: 320 },
  ];

  return (
    <section
      className="sect flow-section"
      id="offline-flow"
      data-flow-active={activeId}
      aria-labelledby="offline-flow-title"
    >
      <header className="sect__head">
        <h2 className="sect__title" id="offline-flow-title">{t.heading}</h2>
        <p className="sect__lead">{t.lead}</p>
      </header>

      <div className="flow-controls" role="group" aria-label={t.controlsLabel}>
        {t.nodes.map((node, idx) => {
          const isActive = node.id === activeId;
          const optIn = node.id === 'opt-in-network';
          return (
            <button
              key={node.id}
              type="button"
              className={`flow-node-btn mono${isActive ? ' is-active' : ''}${optIn ? ' is-optin' : ''}`}
              data-flow-node={node.id}
              aria-pressed={isActive}
              onClick={() => setActiveId(node.id)}
            >
              <span className="flow-node-btn__idx">{`0${idx + 1}`}</span>
              <span>{node.label}</span>
            </button>
          );
        })}
      </div>

      <figure className="flow-diagram">
        <svg
          className="flow-svg"
          viewBox="0 0 1080 318"
          role="img"
          aria-label={t.ariaLabel}
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>{t.heading}</title>
          <desc>{t.ariaLabel}</desc>

          {/* Top offline trunk label */}
          <text x="20" y="24" className="flow-svg__accent flow-svg__mono">{t.offlineTag}</text>

          {/* Base horizontal connectors between offline stages */}
          <line x1="340" y1="98" x2="380" y2="98" stroke="var(--rule-strong)" strokeWidth="1.5" />
          <line x1="700" y1="98" x2="740" y2="98" stroke="var(--rule-strong)" strokeWidth="1.5" />

          {/* Active signal-flow pulse along offline trunk */}
          {!isOptIn && (
            <>
              <line
                x1="340"
                y1="98"
                x2="376"
                y2="98"
                stroke="var(--accent)"
                strokeWidth="2.5"
                className="v3-signal-path"
              />
              <line
                x1="700"
                y1="98"
                x2="736"
                y2="98"
                stroke="var(--accent)"
                strokeWidth="2.5"
                className="v3-signal-path"
              />
            </>
          )}
          <polyline points="371,92 379,98 371,104" fill="none" stroke={!isOptIn ? 'var(--accent)' : 'var(--rule-strong)'} strokeWidth="2" />
          <polyline points="731,92 739,98 731,104" fill="none" stroke={!isOptIn ? 'var(--accent)' : 'var(--rule-strong)'} strokeWidth="2" />

          {/* Three default offline stage nodes */}
          {nodeCoords.map((box, index) => {
            const node = t.nodes[index];
            const active = activeId === node.id;
            return (
              <g
                key={node.id}
                transform={`translate(${box.x}, ${box.y})`}
                className={`flow-svg__node${active ? ' is-active' : ''}`}
                onClick={() => setActiveId(node.id)}
              >
                <rect
                  x="0"
                  y="0"
                  width={box.w}
                  height="136"
                  fill={active ? 'var(--surface)' : 'var(--bg)'}
                  stroke={active ? 'var(--accent)' : 'var(--rule-strong)'}
                  strokeWidth={active ? '2' : '1'}
                />
                <rect
                  x="0"
                  y="0"
                  width={box.w}
                  height="4"
                  fill={active ? 'var(--accent)' : 'var(--rule)'}
                />
                <text x="16" y="32" className="flow-svg__title">{node.label}</text>
                <text x="16" y="54" className="flow-svg__accent flow-svg__mono">{node.sub}</text>
                <line x1="16" y1="68" x2={box.w - 16} y2="68" stroke="var(--rule)" strokeWidth="1" />
                <text x="16" y="92" className="flow-svg__item flow-svg__item--compact">{node.items[0]}</text>
                <text x="16" y="116" className="flow-svg__item flow-svg__mono flow-svg__item--compact">{node.items[1]}</text>
              </g>
            );
          })}

          {/* Explicit dashed opt-in network branch below the offline trunk */}
          <path
            d="M 540 180 L 540 218 L 620 218"
            fill="none"
            stroke={isOptIn ? 'var(--crimson)' : 'var(--rule-strong)'}
            strokeWidth={isOptIn ? '2.5' : '1.5'}
            strokeDasharray={isOptIn ? undefined : '5 5'}
            className={isOptIn ? 'v3-signal-path' : undefined}
          />
          <polyline
            points="612,212 620,218 612,224"
            fill="none"
            stroke={isOptIn ? 'var(--crimson)' : 'var(--rule-strong)'}
            strokeWidth="2"
          />

          <g
            transform="translate(20, 206)"
            className={`flow-svg__node${isOptIn ? ' is-active' : ''}`}
            onClick={() => setActiveId('opt-in-network')}
          >
            <rect
              x="0"
              y="0"
              width="1040"
              height="94"
              fill={isOptIn ? 'var(--surface)' : 'var(--bg)'}
              stroke={isOptIn ? 'var(--crimson)' : 'var(--rule-strong)'}
              strokeWidth={isOptIn ? '2' : '1'}
              strokeDasharray={isOptIn ? undefined : '6 4'}
            />
            <rect
              x="0"
              y="0"
              width="4"
              height="94"
              fill={isOptIn ? 'var(--crimson)' : 'var(--rule-strong)'}
            />
            <text x="20" y="28" className="flow-svg__optin-label flow-svg__mono">
              {`${t.nodes[3].label} · ${t.optinTag}`}
            </text>
            <text x="20" y="54" className="flow-svg__item flow-svg__mono flow-svg__item--compact">
              {t.nodes[3].items.join('  |  ')}
            </text>
            <text x="20" y="78" className="flow-svg__note">{t.boundary}</text>
          </g>
        </svg>

        <div className={`flow-detail${isOptIn ? ' is-optin' : ''}`} role="status" aria-live="polite" data-flow-detail={activeNode.id}>
          <div className="flow-detail__head">
            <span className="flow-detail__badge mono">
              <span className={`v3-live-dot${isOptIn ? ' v3-live-dot--danger' : ''}`} aria-hidden="true" />
              {activeNode.label}
            </span>
            <code className="flow-detail__flags mono">{activeNode.flags}</code>
          </div>
          <p className="flow-detail__text">{activeNode.detail}</p>
        </div>

        <figcaption className="flow-diagram__mobile-summary">
          <ol className="flow-mobile-list">
            {t.nodes.map((node) => (
              <li key={node.id} className={activeId === node.id ? 'is-active' : undefined}>
                <strong>{node.label}</strong> ({node.sub}): {node.items.join('; ')}
              </li>
            ))}
          </ol>
          <p className="flow-mobile-boundary">{t.boundary}</p>
        </figcaption>
      </figure>
    </section>
  );
}
