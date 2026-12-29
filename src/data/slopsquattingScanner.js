// Bilingual data for the dedicated Gap #2 landing guide:
// /offline-slopsquatting-scanner/ and /en/offline-slopsquatting-scanner/
// Uses pre-structured inline AST arrays via BlogRichText (zero runtime markdown parsing, zero raw HTML).

import { DESKTOP_VERSION } from '../downloads.js';

export const SLOPSQUATTING_PAGE_ID = 'offline-slopsquatting-scanner';
export const SLOPSQUATTING_CLI_VERSION = '0.19.0';
export const SLOPSQUATTING_INSTALL_CMD = 'npm i -g vettalon@0.19.0';
export const SLOPSQUATTING_RELEASE_URL = 'https://github.com/zhixuli0406/vettalon/releases/tag/v0.19.0';
export const SLOPSQUATTING_OG_VERSION = 'v019gap2';

const t = (value) => ({ type: 'text', value });
const c = (value) => ({ type: 'code', value });
const cp = (value) => ({ type: 'code', value, plain: true });
const s = (valueOrChildren) =>
  Array.isArray(valueOrChildren)
    ? { type: 'strong', children: valueOrChildren }
    : { type: 'strong', value: valueOrChildren };

export const SLOPSQUATTING_COPY = {
  zh: {
    meta: {
      title: '離線 Slopsquatting 依賴掃描器（npm / PyPI / Cargo）｜Vettalon CLI',
      description:
        '在執行 npm install、pip install 或 cargo build 前，用開源 Rust CLI 離線解析三生態系清單並對帳 JS/TS 與 Python 字面匯入，標記未宣告匯入、名稱相似與本機索引命中。',
      ogCategory: 'CLI v0.19.0 · OFFLINE BY DEFAULT',
      ogTitle: '離線 Slopsquatting 依賴掃描器\nnpm / PyPI / Cargo\nVettalon CLI',
      ogTags: ['dc-rules-1 (5)', 'Zero LLM', 'macOS & Linux'],
    },
    hero: {
      eyebrow: 'OPEN-SOURCE RUST CLI (APACHE-2.0) · MACOS & LINUX · 安裝後預設 100% 離線',
      h1: '安裝套件前，先離線標記 npm、PyPI 與 Cargo 的未宣告匯入、名稱相似與本機索引命中。',
      lead: [
        t('AI 寫程式偶爾會編出不存在或拼寫近似的套件名稱。'),
        c('vettalon deps-check'),
        t('（'),
        cp('dc-rules-1'),
        t('）在安裝完成後的預設離線模式下，解析 '),
        cp('package.json'),
        t('、'),
        cp('requirements*.txt'),
        t('、'),
        cp('pyproject.toml'),
        t(' 與 '),
        cp('Cargo.toml'),
        t('，並靜態對帳 JS/TS 與 Python 字面 '),
        cp('import'),
        t('，不呼叫 LLM、不上傳原始碼；若需檢查公開登錄處缺席或 14 天內新註冊風險，則由選配 '),
        c('--online'),
        t(' 明示啟用。'),
      ],
      primaryCtaLabel: '複製安裝指令',
      secondaryCta: '查看 GitHub Release（v0.19.0）',
      copyDone: '已複製指令',
      copyFail: '複製失敗，請手動選取',
      copyFailHint: '目前瀏覽器封鎖自動複製；已為你選取安裝指令，請直接手動複製。',
    },
    table: {
      heading: [t('Vettalon '), c('deps-check'), t(' 各模式實際能力對照')],
      lead: [
        t('預設離線模式與選配 '),
        c('--online'),
        t(' 皆使用同一份開源 Rust 執行檔（Apache-2.0，'),
        c('vettalon@0.19.0'),
        t('）。下表沿用 v0.17.0 的實測基準說明各項檢查的能力與限制。'),
      ],
      headers: [
        [t('檢查面向')],
        [t('預設離線模式（'), c('vettalon deps-check'), t('）')],
        [t('選配連網模式（'), c('--online'), t('）與延伸整合')],
      ],
      rows: [
        [
          [s('套件清單解析')],
          [
            t('同時解析 '),
            c('package.json'),
            t('（含 workspaces）、'),
            c('requirements*.txt'),
            t('（含 '),
            c('-r'),
            t('／'),
            c('-c'),
            t('／本機 '),
            c('-e'),
            t('）、'),
            c('pyproject.toml'),
            t('（PEP 621／PEP 735／Poetry）與 '),
            c('Cargo.toml'),
            t('（含 '),
            c('workspace.dependencies'),
            t('）'),
          ],
          [t('與預設模式相同，解析全部候選依賴清單')],
        ],
        [
          [s('原始碼字面匯入對帳')],
          [
            t('靜態對帳 '),
            s('JS/TS 與 Python'),
            t(' 字面 '),
            c('import'),
            t('，標記未宣告卻引用的幽靈依賴（Cargo 採 '),
            c('Cargo.toml'),
            t(' 清單解析）'),
          ],
          [t('與預設模式相同，補上公開登錄處訊號輔助檢核')],
        ],
        [
          [s('離線 vs 連網判定邊界')],
          [
            s('安裝完成後 100% 本機離線、零 LLM、零 API Key'),
            t('：於本機標記未宣告匯入、拼寫／名稱相似與本機索引命中；請先檢視預設 Text 輸出的 '),
            c('Incomplete: …'),
            t(' 或 '),
            c('--format json'),
            t(' 的 '),
            c('incomplete_reasons'),
            t('（例如缺本機 npm 惡意套件索引時，命令可能退出 0 並回報 '),
            c('mal_index_absent:npm'),
            t('）'),
          ],
          [
            t('須明示加上 '),
            c('--online'),
            t(' 才啟用（判定 '),
            c('DC004'),
            t('／'),
            c('DC005'),
            t('）：將候選套件名送往 '),
            s('npm、PyPI、crates.io 公開 API'),
            t(' 查詢缺席與 14 天內新註冊風險；預設沿用 '),
            c('.npmrc'),
            t('／'),
            c('pip.conf'),
            t('（自訂 Python index 會跳過 Python 公開查詢）與 '),
            c('vettalon.policy.toml'),
            t(' 的 '),
            c('registries.private_npm_scopes'),
            t('（若於 CLI 傳 '),
            c('--exclude-scope'),
            t(' 會取代政策清單，須逐一重列），但無法自動辨識未標記的內部私有名稱'),
          ],
        ],
        [
          [s('延伸至 AI 代理控制面')],
          [
            t('同一個 Rust 單一執行檔同步內建 '),
            c('toolchain audit'),
            t('（'),
            c('tc-rules-5'),
            t(' 35 條規則，含 '),
            c('MC002'),
            t('／'),
            c('MC008'),
            t('／'),
            c('TC015'),
            t(' 查 '),
            c('.mcp.json'),
            t(' '),
            c('npx'),
            t('／'),
            c('uvx'),
            t('／'),
            c('pipx run'),
            t(' 與規則檔安裝指令）'),
          ],
          [
            t('可依需要對 '),
            c('toolchain audit'),
            t(' 另行明示開啟 '),
            c('--online'),
          ],
        ],
        [
          [s('CI 與政策輸出')],
          [
            t('輸出 Text／JSON／SARIF 2.1.0，支援單倉 '),
            c('vettalon.policy.toml'),
          ],
          [
            t('支援 '),
            c('vettalon-action v1.3.1'),
            t('（'),
            c('mode: deps-check'),
            t('，不完整回傳 '),
            c('exit 2'),
            t(' 且嚴禁上傳 SARIF）'),
          ],
        ],
      ],
    },
    diagram: {
      heading: [t('CLI 預設離線 vs '), c('--online'), t(' 雙層資料流圖解')],
      lead: [
        t('下圖僅描繪安裝完成後之 '),
        c('vettalon deps-check'),
        t(' CLI 行為：實線區預設 100% 離線判定 '),
        c('DC001–DC003'),
        t('，虛線區為選配 '),
        c('--online'),
        t('（預設關閉）判定 '),
        c('DC004–DC005'),
        t('。'),
      ],
      ariaLabel:
        'Vettalon CLI deps-check 預設離線（DC001–DC003）與選配 --online（DC004–DC005）雙層資料流圖解，僅描繪 CLI 行為',
      svgTitle: 'CLI 預設離線 vs --online 雙層資料流圖解',
      leftCol: {
        badge: '預設離線模式（實線框 · 僅限安裝後之 CLI 本機命令）',
        step1Title: '1. 本機清單與原始碼輸入',
        step1Line1: 'package.json · pyproject.toml · requirements*.txt · Cargo.toml',
        step1Line2: '+ JS/TS & Python 原始碼字面 import',
        step2Title: '2. vettalon deps-check（本機離線引擎）',
        step2Line1: '離線判定 DC001–DC003（未宣告匯入 / 拼寫近似 / 本機索引命中）',
        step2Line2: 'DC004 / DC005 僅於選配 --online 虛線區判定',
        step3Title: '3. 結構化輸出與不完整訊號',
        step3Line1: 'Text（含 Incomplete: …）· JSON（含 incomplete_reasons）· SARIF 2.1.0',
        step3Badge: '零外部連線 · 零 LLM · 零原始碼上傳',
      },
      rightCol: {
        badge: '選配 --online 模式（虛線框 · 預設關閉）',
        step1Title: '1. 使用者核對與私有來源排除',
        step1Line1: '先核對內部命名；沿用 .npmrc / pip.conf（自訂 Python index 跳過查詢）',
        step1Line2: '與 vettalon.policy.toml（registries.private_npm_scopes）',
        step1Line3: '或 CLI --exclude-scope（會取代政策清單，須逐一重列所有私有 npm scope）',
        step2Title: '2. 公開登錄處查詢（僅送公開候選套件名）',
        step2Line1: 'npm / PyPI / crates.io 公開 API',
        step2Line2: '不傳送原始碼；無法自動辨識未標記的內部私有名稱',
        step3Title: '3. 連網風險判定輸出',
        step3Line1: '判定 DC004（公開登錄處缺席）與 DC005（14 天內新註冊訊號）',
        step3Badge: '須明示加上 --online 旗標才啟用',
      },
      mobileNotes: [
        {
          title: '預設離線模式（實線框 · 安裝後本機 CLI）',
          body: [
            c('package.json / pyproject.toml / requirements*.txt / Cargo.toml'),
            t(' ＋ '),
            s('JS/TS & Python 原始碼字面 import'),
            t(' → '),
            c('vettalon deps-check'),
            t('（離線判定 '),
            c('DC001–DC003'),
            t('；'),
            c('DC004'),
            t('／'),
            c('DC005'),
            t(' 僅於選配連網時判定）→ '),
            c('Text（含 Incomplete: …）/ JSON（含 incomplete_reasons）/ SARIF 2.1.0'),
            t('。零外部連線、零 LLM。'),
          ],
        },
        {
          title: '選配 --online 模式（虛線框 · 預設關閉）',
          body: [
            t('先由使用者核對內部命名，預設沿用 '),
            c('.npmrc'),
            t('／'),
            c('pip.conf'),
            t('（自訂 Python index 會跳過 Python 公開查詢）與 '),
            c('vettalon.policy.toml'),
            t(' 的 '),
            c('registries.private_npm_scopes'),
            t('（或以 '),
            c('--exclude-scope'),
            t(' 取代並逐一重列所有私有 npm scope）→ 將其餘公開候選套件名送往 npm／PyPI／crates.io 公開 API 判定 '),
            c('DC004'),
            t('／'),
            c('DC005'),
            t('（公開登錄處缺席與 14 天內新註冊訊號）。'),
          ],
        },
      ],
    },
    quickstart: {
      heading: '本機與 GitHub Actions 快速指令',
      localTitle: '本機 CLI（macOS & Linux）',
      bashCode: `# 1. 安裝（macOS arm64/x64 與 Linux x64/arm64；無原生 Windows CLI；安裝本身需連網）
npm i -g vettalon@0.19.0

# 2. 專案根目錄執行預設離線依賴檢查（安裝完成後 100% 離線）
#    提示：請先檢查預設 Text 輸出的 Incomplete: …（或改跑 --format json 檢查 incomplete_reasons；例如缺本機 npm 惡意套件索引時，可能退出 0 並回報 mal_index_absent:npm）
vettalon deps-check
# 或輸出 JSON 檢視完整 incomplete_reasons 欄位：
vettalon deps-check --format json

# 3. 選配連網查詢公開登錄處缺席與 14 天內新註冊風險（判定 DC004／DC005）
#    注意：--online 會將候選套件名送往 npm、PyPI、crates.io 公開 API，執行前請先核對內部命名（自訂 Python index 會跳過 Python 公開查詢）。
#    預設沿用經確認的 repo 私有 scope 政策（vettalon.policy.toml 的 registries.private_npm_scopes）；使用 --exclude-scope 旗標時會取代政策清單，須逐一重列所有應排除的 npm scope（包含既有政策項目）。
#    以下兩種做法擇一：
#    (A) 沿用 repo 既有私有 scope 政策：
vettalon deps-check --online
#    (B) 改由 CLI 覆寫並逐一重列所有私有 npm scope（含既有政策項目）：
vettalon deps-check --online --exclude-scope @my-internal-org --exclude-scope @other-policy-scope`,
      ciTitle: [
        t('GitHub Actions（'),
        c('vettalon-action v1.3.1'),
        t('，以完整 commit SHA 與 CLI 版本鎖定；Linux / macOS runner）'),
      ],
      ciNote: [
        t('註：CI 步驟取得 CLI 執行檔仍會連網，且預設會嘗試將 SARIF 上傳至 GitHub Code Scanning。下例設定 '),
        c("upload-sarif: 'false'"),
        t(' 讓報表留在 runner；若要啟用上傳，請確認 workflow 具備 '),
        c('security-events: write'),
        t(' 權限且該儲存庫具 Code Scanning 資格（私有倉視 GitHub 方案而定）。當檢查不完整時，Action 依契約回傳退出碼 '),
        c('2'),
        t(' 並禁止上傳 SARIF。'),
      ],
      yamlCode: `- uses: zhixuli0406/vettalon-action@5dc4aa825a1d4953553211797b423ea21f8135f1 # v1.3.1
  with:
    version: v0.19.0
    mode: deps-check
    fail-on: high
    upload-sarif: 'false'`,
      nextLinks: {
        rules: '瀏覽全部 40 條規則百科（含 DC001–DC005）',
        blog: '閱讀離線 AI 代理資安技術文章',
      },
    },
    faq: {
      heading: '常見問題與明確邊界',
      items: [
        {
          q: [c('vettalon deps-check'), t(' 會把我的程式碼或私有套件名單送到網路上嗎？')],
          a: [
            t('安裝完成後的預設離線模式不會。未加 '),
            c('--online'),
            t(' 時，'),
            c('deps-check'),
            t(' 完全在本地離線執行，不呼叫 LLM 也不發出任何網路請求（安裝 CLI 套件本身仍需網路）。若明示啟用 '),
            c('--online'),
            t('，工具會將候選套件名送往 npm、PyPI、crates.io 公開 API；它僅會依可辨識的私有來源設定（'),
            c('.npmrc'),
            t('、'),
            c('pip.conf'),
            t('，其中自訂 Python index 會跳過 Python 公開查詢）與 '),
            c('--exclude-scope'),
            t(' 跳過項目，無法自動知道未標記的名稱是否屬公司內部套件，因此執行 '),
            c('--online'),
            t(' 前請務必先核對內部命名。'),
          ],
        },
        {
          q: [t('支援哪些作業系統？獨立桌面版也有嗎？')],
          a: [
            c('vettalon@0.19.0'),
            t(' CLI 與 npm 套件目前支援 '),
            s('macOS（arm64／x64）與 Linux（x64／arm64）'),
            t('，尚不支援原生 Windows CLI。桌面版 '),
            c(`desktop-v${DESKTOP_VERSION}`),
            t(' 支援 Windows x64、Apple Silicon 和 Linux amd64（.deb），不支援 Intel Mac。線上授權於'),
            s('首次啟用'),
            t('及每 30 天核對一次。本指南的 '),
            c('deps-check'),
            t(' 指令由開源 CLI 執行。'),
          ],
        },
        {
          q: [t('跑過 '), c('deps-check'), t(' 沒有告警，代表套件絕對沒有惡意程式嗎？')],
          a: [
            t('不是。'),
            c('deps-check'),
            t(' 定位為'),
            s('靜態風險提示'),
            t('與'),
            s('可稽核佐證技術證據'),
            t('（另與 Vettalon 的 '),
            c('VerifiedGate'),
            t(' 實證導向過濾屬不同獨立功能），無法保證零誤報、零漏報或無惡意軟體。除了請先核對預設 Text 輸出的 '),
            c('Incomplete: …'),
            t('（或 '),
            c('--format json'),
            t(' 的 '),
            c('incomplete_reasons'),
            t('）外，動態載入或既有老牌套件遭接管仍須搭配鎖定檔審查與完整供應鏈控管。'),
          ],
        },
      ],
    },
  },
  en: {
    meta: {
      title: 'Offline Slopsquatting Scanner (npm, PyPI, Cargo) | Vettalon',
      description:
        'Offline Rust CLI to parse npm, PyPI & Cargo manifests, reconcile JS/TS & Python imports, and flag undeclared or lookalike packages before install.',
      ogCategory: 'CLI v0.19.0 · OFFLINE BY DEFAULT',
      ogTitle: 'Offline Slopsquatting Scanner\nnpm · PyPI · Cargo\nVettalon CLI',
      ogTags: ['dc-rules-1 (5)', 'Zero LLM', 'macOS & Linux'],
    },
    hero: {
      eyebrow: 'OPEN-SOURCE RUST CLI (APACHE-2.0) · MACOS & LINUX · OFFLINE BY DEFAULT AFTER INSTALL',
      h1: 'Flag undeclared imports, lookalike names, and local index hits across npm, PyPI, and Cargo—offline.',
      lead: [
        t('AI coding assistants occasionally invent non-existent or typosquatted package names. Once installed, '),
        c('vettalon deps-check'),
        t(' ('),
        cp('dc-rules-1'),
        t(') runs offline by default to parse '),
        cp('package.json'),
        t(', '),
        cp('requirements*.txt'),
        t(', '),
        cp('pyproject.toml'),
        t(', and '),
        cp('Cargo.toml'),
        t(' and statically reconcile JS/TS and Python literal imports—with zero LLM calls and zero code uploads. Public registry absence and <14-day-old package checks are opt-in via '),
        c('--online'),
        t('.'),
      ],
      primaryCtaLabel: 'Copy install command',
      secondaryCta: 'View v0.19.0 on GitHub',
      copyDone: 'Copied',
      copyFail: 'Copy failed — select manually',
      copyFailHint: 'Automatic copy is blocked by this browser. The install command is selected so you can copy it manually.',
    },
    table: {
      heading: [t('Vettalon '), c('deps-check'), t(' Mode Capabilities')],
      lead: [
        t('Both default offline mode and opt-in '),
        c('--online'),
        t(' run from the same Apache-2.0 Rust binary ('),
        c('vettalon@0.19.0'),
        t('). The table describes each check’s behavior and limits using v0.17.0 as the test baseline.'),
      ],
      headers: [
        [t('Capability')],
        [t('Default Offline Mode ('), c('vettalon deps-check'), t(')')],
        [t('Opt-In '), c('--online'), t(' & CI Integration')],
      ],
      rows: [
        [
          [s('Manifest Parsing')],
          [
            t('Parses '),
            c('package.json'),
            t(' (with workspaces), '),
            c('requirements*.txt'),
            t(' ('),
            c('-r'),
            t('/'),
            c('-c'),
            t('/local '),
            c('-e'),
            t('), '),
            c('pyproject.toml'),
            t(' (PEP 621 / PEP 735 / Poetry), and '),
            c('Cargo.toml'),
            t(' ('),
            c('workspace.dependencies'),
            t(')'),
          ],
          [t('Same manifest coverage across all candidate dependencies')],
        ],
        [
          [s('Static Import Reconciliation')],
          [
            t('Statically reconciles '),
            s('JS/TS and Python'),
            t(' literal '),
            c('import'),
            t(' statements to flag undeclared phantom dependencies (Cargo uses '),
            c('Cargo.toml'),
            t(' manifest parsing)'),
          ],
          [t('Same reconciliation, paired with optional public registry signals')],
        ],
        [
          [s('Offline vs. Online Boundary')],
          [
            s('100% local & offline after installation'),
            t(', zero LLM calls or API keys: flags undeclared imports, lookalike names, and local index hits; inspect '),
            c('Incomplete: …'),
            t(' in default Text output (or '),
            c('incomplete_reasons'),
            t(' in '),
            c('--format json'),
            t('—e.g., if the local npm malware index is absent, the command can exit '),
            c('0'),
            t(' while reporting '),
            c('mal_index_absent:npm'),
            t(')'),
          ],
          [
            t('Opt-in '),
            c('--online'),
            t(' evaluates '),
            c('DC004'),
            t('/'),
            c('DC005'),
            t(' by sending candidate package names to '),
            s('npm, PyPI, and crates.io public APIs'),
            t(' for registry absence and <14-day registration checks; defaults to recognized private sources ('),
            c('.npmrc'),
            t(' / '),
            c('pip.conf'),
            t(', where a custom Python index skips Python public lookups) and '),
            c('registries.private_npm_scopes'),
            t(' in '),
            c('vettalon.policy.toml'),
            t(' (passing '),
            c('--exclude-scope'),
            t(' replaces the policy list, so re-list all excluded scopes), and cannot detect unmarked internal names'),
          ],
        ],
        [
          [s('AI Agent Control Planes')],
          [
            t('Same Rust binary includes '),
            c('toolchain audit'),
            t(' ('),
            c('tc-rules-5'),
            t(', 35 rules including '),
            c('MC002'),
            t('/'),
            c('MC008'),
            t('/'),
            c('TC015'),
            t(' for '),
            c('.mcp.json'),
            t(' '),
            c('npx'),
            t('/'),
            c('uvx'),
            t('/'),
            c('pipx run'),
            t(' and rules/hooks package installs)'),
          ],
          [
            t('Supports separate opt-in '),
            c('--online'),
            t(' checks for '),
            c('toolchain audit'),
          ],
        ],
        [
          [s('CI & Policy Output')],
          [
            t('Outputs Text, JSON, and SARIF 2.1.0; supports single-repo '),
            c('vettalon.policy.toml'),
          ],
          [
            t('Integrates with '),
            c('vettalon-action v1.3.1'),
            t(' ('),
            c('mode: deps-check'),
            t('; incomplete runs exit '),
            c('2'),
            t(' and block SARIF upload)'),
          ],
        ],
      ],
    },
    diagram: {
      heading: [t('CLI Default Offline vs. Opt-In '), c('--online'), t(' Data Flow')],
      lead: [
        t('Depicts '),
        c('vettalon deps-check'),
        t(' CLI behavior after installation only: the solid lane evaluates '),
        c('DC001–DC003'),
        t(' 100% offline; the dashed lane evaluates '),
        c('DC004–DC005'),
        t(' only when opt-in '),
        c('--online'),
        t(' is passed.'),
      ],
      ariaLabel:
        'Vettalon CLI deps-check two-layer data flow diagram: default offline lane (DC001-DC003) vs opt-in --online lane (DC004-DC005), CLI behavior only',
      svgTitle: 'CLI Default Offline vs. Opt-In --online Data Flow',
      leftCol: {
        badge: 'DEFAULT OFFLINE (SOLID · CLI AFTER INSTALL ONLY)',
        step1Title: '1. Local Manifests & Source Inputs',
        step1Line1: 'package.json · pyproject.toml · requirements*.txt · Cargo.toml',
        step1Line2: '+ JS/TS & Python literal import statements',
        step2Title: '2. vettalon deps-check (Offline Engine)',
        step2Line1: 'Evaluates DC001–DC003 offline (undeclared / lookalike / local index)',
        step2Line2: 'DC004 & DC005 are evaluated only in the opt-in --online lane',
        step3Title: '3. Structured Output & Completeness Signals',
        step3Line1: 'Text (Incomplete: …) · JSON (incomplete_reasons) · SARIF 2.1.0',
        step3Badge: 'Zero outbound network · Zero LLM · Zero code upload',
      },
      rightCol: {
        badge: 'OPT-IN --online (DASHED · OFF BY DEFAULT)',
        step1Title: '1. Internal Naming Review & Private Exclusion',
        step1Line1: 'Review internal names; reuses .npmrc / pip.conf (custom Python index skips)',
        step1Line2: '& vettalon.policy.toml (registries.private_npm_scopes)',
        step1Line3: 'Or --exclude-scope (replaces policy list; re-list all excluded npm scopes)',
        step2Title: '2. Public Registry APIs (Public Candidates Only)',
        step2Line1: 'npm / PyPI / crates.io public APIs',
        step2Line2: 'No source uploaded; cannot auto-detect unmarked internal names',
        step3Title: '3. Public Registry Risk Signals',
        step3Line1: 'Evaluates DC004 (registry absence) & DC005 (<14-day registration)',
        step3Badge: 'Enabled only when --online is explicitly passed',
      },
      mobileNotes: [
        {
          title: 'Default Offline Mode (Solid · Local CLI After Install)',
          body: [
            c('package.json / pyproject.toml / requirements*.txt / Cargo.toml'),
            t(' + '),
            s('JS/TS & Python literal imports'),
            t(' -> '),
            c('vettalon deps-check'),
            t(' (evaluates '),
            c('DC001–DC003'),
            t(' offline; '),
            c('DC004'),
            t('/'),
            c('DC005'),
            t(' run only with opt-in '),
            c('--online'),
            t(') -> '),
            c('Text (Incomplete: …) / JSON (incomplete_reasons) / SARIF 2.1.0'),
            t('. Zero network, zero LLM.'),
          ],
        },
        {
          title: 'Opt-In --online Mode (Dashed · Off by Default)',
          body: [
            t('Review internal naming first; defaults to '),
            c('.npmrc'),
            t('/'),
            c('pip.conf'),
            t(' (custom Python indexes skip Python public lookups) and '),
            c('registries.private_npm_scopes'),
            t(' in '),
            c('vettalon.policy.toml'),
            t(' (or '),
            c('--exclude-scope'),
            t(', which replaces the policy list and requires re-listing every excluded npm scope) -> queries npm, PyPI, and crates.io public APIs for '),
            c('DC004'),
            t('/'),
            c('DC005'),
            t(' (registry absence and <14-day registration signals).'),
          ],
        },
      ],
    },
    quickstart: {
      heading: 'Quickstart Commands',
      localTitle: 'Local CLI (macOS & Linux)',
      bashCode: `# 1. Install on macOS (arm64/x64) or Linux (x64/arm64); no native Windows CLI; installation requires network access
npm i -g vettalon@0.19.0

# 2. Run default offline dependency check (100% offline after install)
#    Tip: inspect "Incomplete: ..." in default Text output, or run --format json to inspect incomplete_reasons
#    (e.g., a missing local npm malware index can exit 0 while reporting mal_index_absent:npm)
vettalon deps-check
# Or output JSON for structured incomplete_reasons:
vettalon deps-check --format json

# 3. Opt-in public registry check for registry absence and <14-day-old packages (evaluates DC004/DC005)
#    Note: --online sends candidate package names to npm, PyPI, and crates.io public APIs. Verify internal package naming first (custom Python indexes skip Python public lookups).
#    By default, --online reuses your confirmed repo private-scope policy (registries.private_npm_scopes in vettalon.policy.toml).
#    Passing --exclude-scope on the CLI replaces that policy list, so re-list every excluded npm scope (including existing policy entries) when using the flag.
#    Choose one option below:
#    (A) Reuse confirmed repo policy:
vettalon deps-check --online
#    (B) Override via CLI and re-list all excluded npm scopes (including policy entries):
vettalon deps-check --online --exclude-scope @my-internal-org --exclude-scope @other-policy-scope`,
      ciTitle: [
        t('GitHub Actions ('),
        c('vettalon-action v1.3.1'),
        t(', pinned to full commit SHA and CLI version; Linux / macOS runners)'),
      ],
      ciNote: [
        t('Note: Fetching the CLI in CI requires network access, and the action uploads SARIF to GitHub Code Scanning by default. The example below sets '),
        c("upload-sarif: 'false'"),
        t(' to keep results on the runner. To enable uploads, grant '),
        c('security-events: write'),
        t(' and verify Code Scanning eligibility (private repositories depend on GitHub plan). On incomplete runs, the action exits '),
        c('2'),
        t(' and blocks SARIF upload by contract.'),
      ],
      yamlCode: `- uses: zhixuli0406/vettalon-action@5dc4aa825a1d4953553211797b423ea21f8135f1 # v1.3.1
  with:
    version: v0.19.0
    mode: deps-check
    fail-on: high
    upload-sarif: 'false'`,
      nextLinks: {
        rules: 'Browse all 40 Rules (including DC001–DC005)',
        blog: 'Read Engineering Blog Articles',
      },
    },
    faq: {
      heading: 'FAQ & Explicit Boundaries',
      items: [
        {
          q: [t('Does '), c('vettalon deps-check'), t(' send my code or private package names over the network?')],
          a: [
            t('Not in its default offline mode after installation. Without '),
            c('--online'),
            t(', '),
            c('deps-check'),
            t(' runs 100% locally with zero LLM calls and zero outbound network requests (installing the CLI itself requires network access). When you explicitly enable '),
            c('--online'),
            t(', candidate package names are sent to npm, PyPI, and crates.io public APIs. The tool skips recognized private configurations ('),
            c('.npmrc'),
            t(', '),
            c('pip.conf'),
            t('—where a custom Python index skips Python public lookups) and explicit '),
            c('--exclude-scope'),
            t(' entries, but cannot know whether an unmarked name is internal; review internal naming before enabling '),
            c('--online'),
            t('.'),
          ],
        },
        {
          q: [t('Which platforms are supported? Is this in the Desktop app?')],
          a: [
            c('vettalon@0.19.0'),
            t(' CLI and npm packages support '),
            s('macOS (arm64/x64) and Linux (x64/arm64)'),
            t(' only (no native Windows CLI yet). The separate '),
            c(`desktop-v${DESKTOP_VERSION}`),
            t(' app supports Windows x64, Apple Silicon, and Linux amd64 (.deb), with online license checks at '),
            s('first activation'),
            t(' and every 30 days. This guide runs '),
            c('deps-check'),
            t(' through the open-source CLI.'),
          ],
        },
        {
          q: [t('If '), c('deps-check'), t(' reports zero findings, are my dependencies guaranteed malware-free?')],
          a: [
            t('No. '),
            c('deps-check'),
            t(' provides '),
            s('static risk indicators'),
            t(' and '),
            s('Audit-Supporting Technical Evidence'),
            t(' (separate from Vettalon’s standalone '),
            c('VerifiedGate'),
            t(' Evidence-Backed Filtering feature)—never a guarantee of zero false positives, zero false negatives, or malware-free packages. Always inspect '),
            c('Incomplete: …'),
            t(' in Text output (or '),
            c('incomplete_reasons'),
            t(' in '),
            c('--format json'),
            t('), and pair static checks with lockfile reviews and supply-chain controls for dynamic imports or compromised legacy packages.'),
          ],
        },
      ],
    },
  },
};
