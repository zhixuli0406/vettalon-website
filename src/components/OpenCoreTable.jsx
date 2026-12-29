import { useLocale } from '../locale.js';
import { DESKTOP_VERSION } from '../downloads.js';

const copy = {
  zh: {
    heading: '開源 CLI 與商業桌面版能力對照',
    lead: '如實對照現行已發布版本之功能與平台邊界，未內嵌項目明示標註。',
    caption: `Vettalon 開源 CLI v0.19.0 與商業桌面版 ${DESKTOP_VERSION} 能力與平台邊界對照表`,
    headers: ['項目', '開源 CLI (v0.19.0)', `商業桌面版 Pro / Team (${DESKTOP_VERSION})`],
    rows: [
      ['授權與費用', 'Apache-2.0 免費開源，可商用', 'Pro 買斷 US$149 / Team 年費 US$890（未稅，14 天內全額退款）'],
      ['支援作業系統', 'macOS (arm64 / x64) 與 Linux (x64 / arm64)；不含 Windows', 'Apple Silicon Mac、Windows x64、Linux amd64；不支援 Intel Mac'],
      ['離線與授權檢核', 'toolchain audit / pin 與 deps-check 預設 100% 離線，無授權檢核', '啟用及每 30 天連網驗證授權（不支援永久氣隙斷網）'],
      ['控制面與依賴規則', '35 條 tc-rules-5 + 5 條 dc-rules-1（40 條規則，含 --online 選配）', `尚未內嵌於 Desktop ${DESKTOP_VERSION}`],
      ['Policy-as-Code 與實證閘門', 'vettalon.policy.toml (schema v1) + vettalon.gate/1 (N = V + U)', '桌面版掃描可讀取專案的 vettalon.policy.toml，並評估實證閘門（vettalon.gate/1）'],
      ['多模型覆核、hunt 與沙箱驗證', '內建多模型覆核與 hunt，支援部分 Python、JavaScript 與 TypeScript 目標的來源綁定重現與修補檢查。先前的 Docker 沙箱驗收結果為零殘留。', '提供桌面介面、本機儀表板與 PDF / Word / HTML 企業報告'],
      ['GitHub Actions CI 整合', 'vettalon-action v1.3.1 (@v1) 四模式，exit 2 嚴禁上傳 SARIF', '桌面工作流；CI 閘門由開源 CLI / Action 執行'],
    ],
  },
  en: {
    heading: 'Open-core CLI vs commercial desktop boundaries',
    lead: 'This matrix reflects shipped releases only. Unbundled or planned features are labeled explicitly.',
    caption: `Comparison of Vettalon open-source CLI v0.19.0 and commercial Desktop ${DESKTOP_VERSION} capabilities and platform boundaries`,
    headers: ['Capability', 'Open-source CLI (v0.19.0)', `Commercial Desktop Pro / Team (${DESKTOP_VERSION})`],
    rows: [
      ['License & pricing', 'Apache-2.0 open source, free for commercial use', 'Pro US$149 one-time / Team US$890/yr (excl. tax, 14-day full refund)'],
      ['Supported platforms', 'macOS (arm64 / x64) & Linux (x64 / arm64); no Windows', 'Apple Silicon Mac, Windows x64, Linux amd64; no Intel Mac'],
      ['Offline & license check', '100% offline default for toolchain audit/pin & deps-check; zero license check', 'Online license check at activation and every 30 days (not air-gapped)'],
      ['Control-plane & deps rules', '35 tc-rules-5 + 5 dc-rules-1 (40 rules, opt-in --online checks)', `Not yet bundled in Desktop ${DESKTOP_VERSION}`],
      ['Policy-as-Code & Verified Gate', 'vettalon.policy.toml (schema v1) + vettalon.gate/1 (N = V + U)', 'Desktop scans can load repository policy from vettalon.policy.toml and evaluate the Verified Gate (vettalon.gate/1)'],
      ['Cross-family review, hunt & sandbox', 'Includes cross-family review and hunt, plus source-bound reproduction and fix checks for supported Python, JavaScript, and TypeScript targets. Earlier Docker sandbox validation found zero residue.', 'Desktop UI, local dashboard, and PDF / Word / HTML enterprise reports'],
      ['GitHub Actions CI gate', 'vettalon-action v1.3.1 (@v1) 4 modes; exit 2 blocks SARIF upload', 'Local desktop workflow; CI gates run through the open-source CLI / Action'],
    ],
  },
};

export default function OpenCoreTable() {
  const locale = useLocale();
  const t = copy[locale] ?? copy.zh;

  return (
    <section className="sect comparison-section" id="open-core-matrix" aria-labelledby="open-core-title">
      <header className="sect__head">
        <h2 className="sect__title" id="open-core-title">{t.heading}</h2>
        <p className="sect__lead">{t.lead}</p>
      </header>

      <div className="table-scroll comparison-table-wrap">
        <table className="data-table">
          <caption className="sr-only">{t.caption}</caption>
          <thead>
            <tr>
              {t.headers.map((header) => (
                <th scope="col" key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map(([label, oss, desktop]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{oss}</td>
                <td>{desktop}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
