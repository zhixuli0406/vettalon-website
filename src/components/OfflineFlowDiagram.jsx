import { useLocale } from '../locale.js';

const copy = {
  zh: {
    heading: '零 LLM 離線稽核資料流',
    lead: 'toolchain audit／pin 與 deps-check 的預設模式 100% 本機離線、零 LLM 呼叫，不需 API Key，也不上傳原始碼或設定檔。三段固定管線在本機產生可驗證的結構化證據。',
    ariaLabel: 'Vettalon v0.13.0 toolchain audit/pin 與 deps-check 預設離線三階段資料流架構圖：本機掃描、Policy-as-Code 規則引擎、確定性 SARIF 與 CI 閘門',
    stage1Title: '1. 本機掃描',
    stage1Sub: 'toolchain audit/pin · deps-check',
    stage1Items: ['7 大 Agent 控制面設定與規則檔', 'package.json · pyproject.toml · Cargo.toml', '0 LLM 呼叫 · 符號連結隔離 · macOS & Linux'],
    stage2Title: '2. Policy-as-Code 規則引擎',
    stage2Sub: '40 條規則 · 固定優先序',
    stage2Items: ['35 條 tc-rules-5 + 5 條 dc-rules-1', 'vettalon.policy.toml (schema v1)', '輸出 canonical policy_digest'],
    stage3Title: '3. 確定性 SARIF 與 CI 閘門',
    stage3Sub: 'vettalon.gate/1 · exit 0 / 1 / 2',
    stage3Items: ['SARIF 2.1.0 分母守恆 N = V + U', 'vettalon-action v1.2.0 (@v1 四模式)', 'exit 2 錯誤嚴禁上傳 SARIF'],
    boundary: '選配連網（預設關閉）：僅於明確啟用 --online（DC004／DC005／MC008）、--profile deep、--rank jev（僅送結構中繼資料至 TypeSafe）或 hunt 時才連網。',
  },
  en: {
    heading: 'Zero-LLM offline audit data flow',
    lead: 'Default toolchain audit, toolchain pin, and deps-check modes run 100% offline locally with zero LLM calls, no API key, and no source upload. Three deterministic stages emit auditable evidence.',
    ariaLabel: 'Vettalon v0.13.0 default offline audit three-stage data flow diagram for toolchain audit, toolchain pin, and deps-check: Local Scan, Policy-as-Code Rules, Deterministic SARIF and CI Gate',
    stage1Title: '1. Local scan',
    stage1Sub: 'toolchain audit/pin · deps-check',
    stage1Items: ['7 AI agent control planes & rules', 'package.json · pyproject.toml · Cargo.toml', '0 LLM calls · symlink containment · macOS & Linux'],
    stage2Title: '2. Policy-as-Code & rules',
    stage2Sub: '40 rules · fixed precedence',
    stage2Items: ['35 tc-rules-5 + 5 dc-rules-1', 'vettalon.policy.toml (schema v1)', 'Emits canonical policy_digest'],
    stage3Title: '3. Deterministic SARIF & CI gate',
    stage3Sub: 'vettalon.gate/1 · exit 0 / 1 / 2',
    stage3Items: ['SARIF 2.1.0 conservation N = V + U', 'vettalon-action v1.2.0 (@v1, 4 modes)', 'exit 2 blocks SARIF upload'],
    boundary: 'Opt-in network (off by default): --online (DC004/DC005/MC008), --profile deep, --rank jev (metadata only to TypeSafe), or hunt.',
  },
};

export default function OfflineFlowDiagram() {
  const locale = useLocale();
  const t = copy[locale] ?? copy.zh;

  return (
    <section className="sect flow-section" id="offline-flow" aria-labelledby="offline-flow-title">
      <header className="sect__head">
        <h2 className="sect__title" id="offline-flow-title">{t.heading}</h2>
        <p className="sect__lead">{t.lead}</p>
      </header>

      <figure className="flow-diagram">
        <svg
          className="flow-svg"
          viewBox="0 0 1080 252"
          role="img"
          aria-label={t.ariaLabel}
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>{t.heading}</title>
          <desc>{t.ariaLabel}</desc>

          {/* Horizontal baseline rail connecting the three local offline stages */}
          <line x1="20" y1="54" x2="1060" y2="54" stroke="var(--rule-strong)" strokeWidth="1" />

          {/* Stage 1 to Stage 2 directional connector */}
          <line x1="340" y1="54" x2="374" y2="54" stroke="var(--accent)" strokeWidth="2" />
          <polyline points="367,48 375,54 367,60" fill="none" stroke="var(--accent)" strokeWidth="2" />

          {/* Stage 2 to Stage 3 directional connector */}
          <line x1="700" y1="54" x2="734" y2="54" stroke="var(--accent)" strokeWidth="2" />
          <polyline points="727,48 735,54 727,60" fill="none" stroke="var(--accent)" strokeWidth="2" />

          {/* Stage 1: Local Scan */}
          <g transform="translate(20, 16)">
            <rect x="0" y="34" width="320" height="4" fill="var(--accent)" />
            <text x="0" y="18" className="flow-svg__title">{t.stage1Title}</text>
            <text x="0" y="64" className="flow-svg__accent flow-svg__mono">{t.stage1Sub}</text>
            <line x1="0" y1="78" x2="312" y2="78" stroke="var(--rule)" strokeWidth="1" />
            <text x="0" y="102" className="flow-svg__item">{t.stage1Items[0]}</text>
            <text x="0" y="128" className="flow-svg__item flow-svg__mono flow-svg__item--compact">{t.stage1Items[1]}</text>
            <text x="0" y="154" className="flow-svg__item flow-svg__item--compact">{t.stage1Items[2]}</text>
          </g>

          {/* Stage 2: Policy-as-Code & Rules */}
          <g transform="translate(380, 16)">
            <rect x="0" y="34" width="320" height="4" fill="var(--accent)" />
            <text x="0" y="18" className="flow-svg__title">{t.stage2Title}</text>
            <text x="0" y="64" className="flow-svg__accent flow-svg__mono">{t.stage2Sub}</text>
            <line x1="0" y1="78" x2="312" y2="78" stroke="var(--rule)" strokeWidth="1" />
            <text x="0" y="102" className="flow-svg__item flow-svg__mono">{t.stage2Items[0]}</text>
            <text x="0" y="128" className="flow-svg__item flow-svg__mono">{t.stage2Items[1]}</text>
            <text x="0" y="154" className="flow-svg__item flow-svg__mono">{t.stage2Items[2]}</text>
          </g>

          {/* Stage 3: Deterministic SARIF / CI Gate */}
          <g transform="translate(740, 16)">
            <rect x="0" y="34" width="320" height="4" fill="var(--accent)" />
            <text x="0" y="18" className="flow-svg__title">{t.stage3Title}</text>
            <text x="0" y="64" className="flow-svg__accent flow-svg__mono">{t.stage3Sub}</text>
            <line x1="0" y1="78" x2="320" y2="78" stroke="var(--rule)" strokeWidth="1" />
            <text x="0" y="102" className="flow-svg__item flow-svg__mono">{t.stage3Items[0]}</text>
            <text x="0" y="128" className="flow-svg__item flow-svg__mono">{t.stage3Items[1]}</text>
            <text x="0" y="154" className="flow-svg__item">{t.stage3Items[2]}</text>
          </g>

          {/* Quiet hairline footer separator for opt-in network boundary */}
          <line x1="20" y1="206" x2="1060" y2="206" stroke="var(--rule)" strokeWidth="1" strokeDasharray="4 4" />
          <text x="20" y="234" className="flow-svg__note">{t.boundary}</text>
        </svg>

        <figcaption className="flow-diagram__mobile-summary">
          <ol className="flow-mobile-list">
            <li>
              <strong>{t.stage1Title}</strong> ({t.stage1Sub}): {t.stage1Items.join('; ')}
            </li>
            <li>
              <strong>{t.stage2Title}</strong> ({t.stage2Sub}): {t.stage2Items.join('; ')}
            </li>
            <li>
              <strong>{t.stage3Title}</strong> ({t.stage3Sub}): {t.stage3Items.join('; ')}
            </li>
          </ol>
          <p className="flow-mobile-boundary">{t.boundary}</p>
        </figcaption>
      </figure>
    </section>
  );
}
