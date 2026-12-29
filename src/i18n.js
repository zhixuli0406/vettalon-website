// Bilingual copy for the Vettalon website (zh-TW primary, en secondary).
// Copy discipline: candid and bounded; present figures directly with limits.

import { PLAN, LEGAL_NAME_EN, LEGAL_NAME_ZH, TAX_ID, ADDRESS_EN, ADDRESS_ZH } from './plan.js';
import { DESKTOP_VERSION } from './downloads.js';
import ecosystem from './data/ecosystem.json' with { type: 'json' };

export const GITHUB = 'https://github.com/zhixuli0406/vettalon';
export const GITHUB_RELEASES = 'https://github.com/zhixuli0406/vettalon/releases';
export const GITHUB_ACTION = 'https://github.com/zhixuli0406/vettalon-action';
export const SITE_URL = 'https://vettalon.dudustudio.monster';
export const EMAIL = ecosystem.legalEntity.legalEmail;

const DEVSEC_SITES = ecosystem.tracks.devsec.sites.filter((site) => site.id !== 'vettalon');
const VENDOR_LINKS = [
  { t: ecosystem.legalEntity.nameEn, href: ecosystem.legalEntity.companyUrl },
  ...DEVSEC_SITES.map((site) => ({ t: site.name, href: site.url })),
];
// Commercial / enterprise inquiries go to the vendor directly.
export const CONTACT = 'mailto:' + EMAIL;
// Hosted checkout (Polar, merchant of record). The license key is emailed by
// Polar; installers are offered on the site's own download page.
export const BUY_PRO = 'https://buy.polar.sh/polar_cl_Ho83TonhMJOzLP6RoHLuT5tu84UZlilt7qkKw393Lvt';
export const BUY_TEAM = 'https://buy.polar.sh/polar_cl_EJBhntqvKHajZm2HspEXqIx8ChPPKwirmH4Z33b57co';
// Locale-aware path for a site page ('' = home).
export const pagePath = (locale, page = '') =>
  (locale === 'en' ? '/en/' : '/') + (page ? page + '/' : '');

export const downloadPath = (locale) => pagePath(locale, 'download');

export const countLabel = (label, count) =>
  typeof label === 'string' ? label : (count === 1 ? label.one : label.other);

// Keep the reviewed plans and footer copy on their frozen version.
const FROZEN_DESKTOP_VERSION = '0.7.0';
const P = PLAN;

export const LOCALES = ['zh', 'en'];
export const DEFAULT_LOCALE = 'zh';

// og:locale / html lang per locale
export const LOCALE_META = {
  zh: { lang: 'zh-Hant', ogLocale: 'zh_TW', path: '/' },
  en: { lang: 'en', ogLocale: 'en_US', path: '/en/' },
};

export const content = {
  zh: {
    meta: {
      title: 'Vettalon｜離線稽核 AI Agent 控制面後門與多模型安全覆核',
      description:
        'Vettalon 是開源 Rust 單檔資安稽核 CLI v0.19.0（Apache-2.0，macOS & Linux）：toolchain audit/pin（35 條 tc-rules-5 規則，7 大 AI Agent）、deps-check（5 條 dc-rules-1 Slopsquatting／幽靈依賴規則）、單倉 Policy-as-Code（vettalon.policy.toml）與 Verified-Only 實證閘門（vettalon.gate/1，N = V + U）。toolchain audit/pin 與 deps-check 預設離線、零 LLM 呼叫。DC004、DC005 與 MC008 僅在指定 --online 時查詢公開登錄處。另可搭配 vettalon-action v1.3.1 四模式 CI 閘門。',
      keywords:
        'Vettalon, AI Agent 資安, Claude Code 安全, Cursor rules 後門, MCP 安全稽核, toolchain audit, deps-check, Slopsquatting, Policy-as-Code, Verified-Only Gate, SAST, 供應鏈安全, Dudu Technology Ltd., 嘟嘟數位科技有限公司',
    },
    nav: {
      offlineMode: '預設離線',
      links: [
        { href: '#product', label: '功能' },
        { href: '#how', label: '怎麼運作' },
        { href: '#benchmarks', label: '案例證據' },
        { href: '#editions', label: '價格' },
        { href: '#faq', label: '常見問題' },
      ],
      cta: '購買',
      github: 'GitHub',
      menu: '選單',
    },
    hero: {
      kicker: 'Dudu Technology Ltd. · 安全 finding 的第二意見',
      h1a: '別讓一個模型',
      h1em: '說了算',
      h1b: '，讓另一家模型來拆台',
      lead: 'AI 工具與掃描器丟出的安全 finding 越來越多。Vettalon 用不同家族的模型逐筆反駁，留下證據等級、還缺的證明與最強反證，沒做完的標成沒做完，最後由人判定。掃描由你的機器編排；深掃時，選取的程式碼與上下文會送到你設定的模型。',
      terminalCaption: '範例輸出，取自 GitHub README（fixtures/demo-app，deep 模式）。',
      ctaPrimary: '看 GitHub 原始碼',
      ctaSecondary: '快速開始',
      ctaTertiary: '看版本',
      note: '開源核心採 Apache 2.0，可自行取用。企業版與商業授權由 Dudu Technology Ltd. 直接提供。',
    },
    product: {
      tag: '核心能力',
      lead: '一條管線串起靜態掃描、多模型覆核、來源綁定重現與修補檢查；每一步都留下可回查的證據。',
      cards: [
        {
          name: '多模型對抗覆核',
          desc: '一個模型找洞，另一個不同家族的模型試著駁倒它。覆核理由會留下來，最後仍需人工判定。',
          points: ['跨家族 finder／verifier 分工', '每個候選都記錄覆核投票', '誤報在報告裡看得到被誰、用什麼理由駁回'],
        },
        {
          name: '程式碼去向由你決定',
          desc: '掃描在本機編排。AI 審查會把選取的程式碼與上下文交給你設定的模型；雲端 API／CLI 會接收這些內容。只有工具、模型與規則資料都已備妥，才可安排離線流程。',
          points: ['依模式確認資料去向', '模型後端你自己挑', '報告與 SARIF 寫出前自動遮蔽秘密'],
        },
        {
          name: '供應鏈獵捕與依賴防禦',
          desc: 'deps-check（dc-rules-1，5 條規則）預設 100% 離線攔截 Slopsquatting、惡意套件索引與幽靈依賴（DC004／DC005 為 opt-in --online）。hunt 則下載公開套件並向 OSV 查詢 name@version 稽核相依原始碼；揭露由人決定。',
          points: ['deps-check 預設離線防禦 MAL-*／仿冒／幽靈匯入', 'Cargo／npm／pip／Go lockfile 供應鏈獵捕與 OSV 比對', '只產揭露草稿，永不自動送出'],
        },
        {
          name: '來源綁定重現與實證導向過濾閘門',
          desc: '從報告選定 finding，在隔離副本中重現效果或檢查候選 diff 是否擋住攻擊並通過指定測試。CLI v0.19.0 內建 Verified-Only 實證閘門（vettalon.gate/1，N = V + U）與單倉 Policy-as-Code（vettalon.policy.toml）。先前的 Docker 沙箱驗收涵蓋五種情境，結果均為零殘留。',
          points: ['每個階段使用斷網的新容器，輸出獨立收據與 policy_digest', '不修改工作目錄或 finding 狀態，exit 0／1／2 嚴格分離', '來源綁定重現支援部分 Python、JavaScript 與 TypeScript 的 command／path／SQL 目標'],
        },
      ],
    },
    how: {
      tag: '怎麼運作',
      lead: '深掃的每個階段都留痕，報告寫出前先跑驗證器。報告分列發生可能性與影響程度，只有另一個家族的模型也評了影響，嚴重程度才會往下調；沒有發現也沒列出檢查項目的模組不算審過。',
      steps: [
        { n: '01', t: 'Intake', d: '統計語言、找進入點、讀 git 歷史把常出安全修補的檔案標為熱點，再依風險排序模組。' },
        { n: '02', t: '多模型找洞', d: '前 N 個高風險模組分配給各 finder；高風險模組自動再交一家不同家族覆審。' },
        { n: '03', t: '對抗式覆核', d: '每個候選交給不同家族的 verifier 試圖駁倒。覆核模型組成只算有給出判定的覆核。換一家廠商不代表判斷獨立，能實際執行的就以執行結果為準。' },
        { n: '04', t: '來源綁定驗證', d: '以符合條件的 Python finding 為例，使用綁定來源的結構化目標分別執行攻擊、良性控制與全新重跑；未知結果或控制組失敗都不算驗證成功。' },
        { n: '05', t: '報告與可核對收據', d: '輸出 JSON／SARIF，並為重現或修補檢查另寫收據，綁定來源、目標、容器映像與候選 diff。檢查不會修改工作目錄，也不會自動改變 finding 狀態。' },
      ],
    },
    benchmarks: {
      tag: '案例證據',
      lead: '從公開公告、測試結果與限制，逐案核對我們做了什麼。',
      collection: { public: '筆公開案例', historical: '筆歷史識別測試', discovery: '筆原創發現', reported: '筆上游通報', boundary: '這只是已公開案例的集合，不是召回率或誤報率的分母。' },
      items: [
        { k: 'Ammonia：通報與回歸', d: 'Vettalon 找到 needs_human 候選並產生揭露草稿；公開的是人工逐欄選編的節錄，完整原始 hunt.json／JSONL 未公開。Louis Li 人工重現與送件，上游修補後的固定五項政策測試於 4.2.3 有兩項失敗，官方 4.2.4 全數通過。', id: 'ammonia-ghsa-x43w-36pp-96g3', link: '查看候選、回歸與限制' },
        { k: 'aiohttp：歷史識別與版本對照', d: '已公開漏洞的聚焦候選仍是 needs_human；後續另以官方 3.9.1／3.9.2 完成固定輸入的本地 HTTP 四格對照，保留原始讀回與離線驗證器。', id: 'aiohttp-cve-2024-23334', link: '查看候選、版本對照與限制' },
        { k: 'PHPUnit：歷史聚焦識別', d: '已公開漏洞的候選位置；覆核模型呼叫失敗，沒有有效判定，執行狀態為 incomplete。', id: 'phpunit-cve-2017-9841', link: '查看識別紀錄' },
        { k: 'minimist：封存版本掃描', d: '1.2.5 發布檔整樹掃描，在 setKey 提出原型污染候選（needs_human）；1.2.6 同參數掃描沒有標記。比對標準在掃描前登錄。', id: 'minimist-cve-2021-44906', link: '查看掃描與對照' },
        { k: 'PyJWT：封存版本掃描', d: '2.3.0 發布檔整樹掃描，在 HMAC 金鑰檢查提出演算法混淆候選（needs_human）；2.4.0 沒有標記。', id: 'pyjwt-cve-2022-29217', link: '查看掃描與對照' },
        { k: 'guzzlehttp/psr7：封存版本掃描', d: '2.1.0 發布檔整樹掃描，在標頭值處理提出 CR／LF 注入候選（needs_human）；2.1.1 沒有標記。', id: 'guzzle-psr7-cve-2022-24775', link: '查看掃描與對照' },
        { k: 'gorilla/websocket：封存版本掃描', d: 'v1.4.0 發布檔整樹掃描，在訊框長度處理提出整數溢位候選；覆核逾時，停在 candidate。v1.4.1 沒有標記。', id: 'gorilla-websocket-cve-2020-27813', link: '查看掃描與對照' },
        { k: 'smallvec：封存版本掃描', d: '1.6.0 發布檔整樹掃描，在 insert_many 提出緩衝區溢位候選（needs_human）；1.6.1 沒有標記。', id: 'smallvec-cve-2021-25900', link: '查看掃描與對照' },
      ],
      note: '逐案材料不能推估整庫召回、誤報率或自動發現能力。',
    },
    editions: {
      tag: '版本與授權',
      lead: `CLI v0.11.0（scan、hunt、toolchain audit/pin、deps-check）全屬 Apache-2.0 開源核心且無授權檢核，其中 toolchain audit/pin（35 條 tc-rules-5）與 deps-check（5 條 dc-rules-1）預設 100% 離線（DC004／DC005／MC008 為 opt-in --online）；Pro 與 Team 提供現行桌面 App ${FROZEN_DESKTOP_VERSION}、本機儀表板與企業報告。`,
      cards: [
        {
          name: 'vettalon（開源核心 CLI v0.11.0）',
          type: 'Open Source · Apache-2.0 · macOS & Linux（不含 Windows）',
          price: '免費',
          priceNote: '開源授權，可商用，無授權連網檢核（含 scan / hunt / toolchain audit & pin / deps-check）',
          desc: 'Rust 單檔命令列稽核器（v0.11.0）：toolchain audit/pin（7 大 AI Agent、35 條 tc-rules-5 規則）、deps-check（5 條 dc-rules-1 Slopsquatting 與幽靈依賴規則）與預設本機靜態掃描預設 100% 離線零 LLM 呼叫；僅於明確傳入 --online 時才執行 DC004、DC005 與 MC008 公開登錄處查詢；選用 --profile deep 會將選取程式碼送至你設定的雲端模型（或本機 Ollama），hunt 則會查詢公開套件登錄處與 OSV，另含限定 Python 目標的來源綁定重現與修補檢查。',
          points: ['toolchain audit / pin：預設 100% 離線（7 大 Agent · 35 條 tc-rules-5 · 零 LLM 呼叫；MC008 為 opt-in --online）', 'deps-check：預設 100% 離線（5 條 dc-rules-1 · Slopsquatting 與幽靈依賴防禦；DC004／DC005 為 opt-in --online）', 'scan（預設本機靜態離線；--profile deep 依設定連雲端模型或本機 Ollama）與 hunt（公開登錄處與 OSV）', '僅支援 macOS 與 Linux（不含 Windows），JSON / SARIF 2.1.0 與獨立驗證收據，無授權檢核', '深掃時 AI 引擎全部不可用會標記 incomplete 並回傳 exit 4'],
          cta: '看 GitHub',
          href: GITHUB,
        },
        {
          name: 'Vettalon Pro',
          type: `個人 · 桌面 App ${FROZEN_DESKTOP_VERSION}`,
          price: P.proPrice,
          priceNote: `一次買斷，永久使用。含 ${P.updateMonths} 個月的功能更新與新版本，之後 Update Plan ${P.proRenewal}／年，不續也能繼續用。安全更新至少免費 ${P.supportYears} 年，不需要 Update Plan。`,
          desc: `桌面 App（現行版本 ${FROZEN_DESKTOP_VERSION}）、dashboard 與企業報告聚焦程式碼掃描與覆核交付；現行 ${FROZEN_DESKTOP_VERSION} 尚未內嵌 CLI v0.10.0（toolchain audit 控制面擴充）與 v0.11.0（tc-rules-5 與 deps-check／dc-rules-1）核心，且啟用及每 30 天須連線驗證授權。你可以從 finding 畫面執行來源綁定重現或檢查候選修補，再把更新後的報告帶回介面審查。`,
          points: [`桌面 App ${FROZEN_DESKTOP_VERSION}＋本機 dashboard（尚未內嵌 CLI v0.10.0 工具鏈控制面擴充與 v0.11.0 tc-rules-5／deps-check 核心）`, '來源綁定 PoC／修補檢查，目前限支援的 Python 目標', '企業報告 PDF／Word／HTML', `單人授權，最多 ${P.proDevices} 台裝置（啟用與每 30 天授權檢核）`, `安全更新至少免費到購買日起第 ${P.supportYears} 年同月月底`, '桌面 App 支援 Apple Silicon Mac、Windows、Linux，不支援 Intel Mac'],
          cta: '購買 Pro',
          href: BUY_PRO,
        },
        {
          name: 'Vettalon Team',
          type: `團隊 · 桌面 App ${FROZEN_DESKTOP_VERSION}`,
          price: P.teamPrice,
          priceNote: `年費，含 ${P.teamSeats} 席。`,
          desc: `給資安或開發團隊。Pro 的全部功能（桌面 App 現行版本 ${FROZEN_DESKTOP_VERSION}，尚未內嵌 CLI v0.10.0（toolchain audit 控制面擴充）與 v0.11.0（tc-rules-5 與 deps-check／dc-rules-1）核心），同一組織最多 ${P.teamSeats} 人使用，訂閱期間持續更新並有優先 email 支援。`,
          points: ['Pro 全部功能（含每 30 天授權檢核）', `最多 ${P.teamSeats} 位具名使用者`, '訂閱期間所有更新', '優先 email 支援', '桌面 App 不支援 Intel Mac'],
          cta: '購買 Team',
          href: BUY_TEAM,
        },
      ],
      note: `版本邊界說明：開源 CLI v0.11.0 支援 macOS 與 Linux（不含 Windows，無授權檢核；toolchain audit/pin 與 deps-check 及預設本機靜態掃描預設 100% 離線，DC004／DC005／MC008 為 opt-in --online，--profile deep 依設定連雲端模型或本機 Ollama，hunt 查詢公開套件登錄處與 OSV）；付費桌面 App 目前為 ${FROZEN_DESKTOP_VERSION}（支援 Apple Silicon Mac、Windows、Linux，不支援 Intel Mac；啟用與每 30 天授權檢核，尚未內嵌 CLI v0.10.0（toolchain audit 控制面擴充）與 v0.11.0（tc-rules-5 與 deps-check／dc-rules-1）核心）。價格以美元計，未含稅，結帳時依所在地計算。付款完成後，授權金鑰會寄到你的 email，桌面 App 從下載頁安裝。首次購買與續訂 ${P.refundDays} 天內可全額退款。台灣企業與政府採購可來信索取新台幣報價。`,
      support: {
        rule: `每筆購買的安全更新至少免費到購買日起第 ${P.supportYears} 年同一個月的月底，不需要 Update Plan。Update Plan 只涵蓋新功能與新的主要版本。`,
        today: (end) => `今天購買，安全更新至少到 ${end}。`,
        link: { label: '支援期與安全更新', href: pagePath('zh', 'support') },
      },
      download: { label: `下載桌面 App ${FROZEN_DESKTOP_VERSION}`, href: downloadPath('zh') },
    },
    faq: {
      tag: '常見問題',
      items: [
        { q: '程式碼會被送到哪裡？', a: 'toolchain audit（35 條 tc-rules-5）與 deps-check（5 條 dc-rules-1）預設 100% 本機離線、零 LLM 呼叫；僅於明確傳入 --online 時，DC004、DC005 與 MC008 才會查詢公開套件登錄處。程式碼深掃（--profile deep）會把選取的程式碼與上下文送到你設定的模型；使用雲端 API／CLI 時，請先確認供應商的資料政策。' },
        { q: '為什麼要多個模型？', a: '不同家族模型可用不同角度挑戰候選，留下可供人工判斷的理由。實際偵測成效仍須用有公開輸入、對照與逐案結果的測試衡量。' },
        { q: '選配的 Jev 排序會外洩程式碼嗎？', a: '不會。Jev（由 TypeSafe AI, Inc. 營運，預設端點 api.typesafe.ai）只排序模組審查順序，送出的只有結構中繼資料（路徑、大小、git 熱點數），送出前逐檔比對原始碼 fail-closed。預設關閉，要明確開啟才連網。' },
        { q: '供應鏈獵捕會送出我的私有碼嗎？', a: '獵捕處理公開相依套件，會連套件登錄處並向 OSV 查詢 name@version；AI 審查可能把選取的套件原始碼送到你設定的模型。它不會自動送出漏洞通報，揭露草稿由人決定。' },
        { q: '開源版和企業版差在哪？', a: `開源核心 CLI v0.19.0（macOS 與 Linux，不含 Windows）提供 toolchain audit/pin（35 條）、deps-check（5 條）、單倉 Policy-as-Code（vettalon.policy.toml）、Verified-Only 實證閘門（vettalon.gate/1）、scan、供應鏈獵捕，以及部分 Python、JavaScript 與 TypeScript 目標的來源綁定重現與修補檢查，且免授權檢核。Pro／Team 現行桌面 App 為 ${DESKTOP_VERSION}，搭載 Core 0.19.0，內建離線 Tree-sitter 掃描，並提供桌面介面、本機儀表板、企業報告與授權管理。` },
        { q: 'Vettalon 會直接套用修補嗎？', a: '不會。Fix check 只在隔離副本套用候選 diff，檢查攻擊效果是否消失、指定測試是否仍通過，並另寫驗證收據。你的工作目錄與原本的 finding 狀態都不會被更動。' },
        { q: 'Pro 的授權驗證會連網嗎？', a: '只有啟用時，以及之後每 30 天一次。送出的是授權金鑰、一組裝置 ID（本機識別碼的雜湊值，無法還原）和版本號，不含程式碼或報告；其餘時間可以完全離線使用。開源核心 vettalon 不做授權檢查。' },
        { q: 'Intel Mac 可以用嗎？', a: '桌面 App 不行，只支援 Apple Silicon（M1 以上）的 Mac，Windows 與 Linux 不受影響。購買前請點左上角蘋果選單 →「關於這台 Mac」確認：顯示「晶片 Apple M…」可以使用，顯示「處理器 … Intel」則無法使用。免費的開源 CLI 仍可在 Intel Mac 上執行。' },
        { q: 'Update Plan 到期後還有安全更新嗎？', a: `有。每筆購買的安全更新至少免費提供到購買日起第 ${P.supportYears} 年同一個月的月底，例如 2026 年 10 月購買，至少到 2031 年 10 月底。安全更新和 Update Plan 分開計算，Update Plan 只涵蓋新功能與新的主要版本；如果新版本要付費，我們會替你能免費使用的版本另外出安全修補。桌面 App 0.4.0 起，「設定 → 關於 Vettalon」會顯示你的結束年月。` },
        { q: '買了不合用可以退款嗎？', a: `可以。Pro 與 Team 首次購買和每次續訂，付款後 ${P.refundDays} 天內來信就能全額退款，不用說明原因。` },
      ],
    },
    contact: {
      tag: '開始使用',
      lead: '',
      options: [
        { t: '自助試用', d: '從 GitHub 取得開源核心，在你的 repo 上跑一次深掃。', cta: '看 GitHub', href: GITHUB },
        { t: '企業版', d: '商業桌面 App、本機儀表板、PDF／Word／HTML 企業報告、多席次授權與導入支援，由 Dudu Technology Ltd. 直接提供（來源綁定重現與修補檢查已內建於 Apache-2.0 開源 CLI）。', cta: '聯絡 Dudu Technology Ltd.', href: CONTACT },
        { t: '原廠回饋', d: '找到 bug 或有功能需求，直接到 GitHub 開 issue。', cta: '回報問題', href: GITHUB + '/issues' },
      ],
    },
    footer: {
      tagline: '離線稽核 AI Coding Agent 控制面與多模型程式碼安全覆核。',
      groups: [
        { title: '產品', links: [{ t: '規則百科（40 條）', href: pagePath('zh', 'rules') }, { t: '離線 Slopsquatting 掃描器', href: pagePath('zh', 'offline-slopsquatting-scanner') }, { t: '證據牆', href: pagePath('zh', 'evidence') }, { t: '技術文章', href: pagePath('zh', 'blog') }, { t: 'GitHub 原始碼', href: GITHUB }, { t: '版本授權', href: pagePath('zh') + '#editions' }, { t: `下載桌面 App ${FROZEN_DESKTOP_VERSION}`, href: downloadPath('zh') }] },
        { title: '原廠生態', links: VENDOR_LINKS },
        { title: '聯絡', links: [{ t: EMAIL, href: 'mailto:' + EMAIL }] },
        { title: '法律', links: [{ t: '服務條款', href: pagePath('zh', 'terms') }, { t: '隱私權政策', href: pagePath('zh', 'privacy') }, { t: '退款政策', href: pagePath('zh', 'refund') }, { t: '支援期與安全更新', href: pagePath('zh', 'support') }] },
      ],
      company: `${LEGAL_NAME_EN} · ${LEGAL_NAME_ZH} · 統編 ${TAX_ID} · ${ADDRESS_ZH}`,
    },
  },

  en: {
    meta: {
      title: 'Vettalon | Offline AI Agent Control-Plane Audit & Security Review',
      description:
        'Vettalon is an open-source Rust security audit CLI v0.19.0 (Apache-2.0, macOS & Linux): toolchain audit/pin (35 tc-rules-5 rules across 7 AI coding agents), deps-check (5 dc-rules-1 Slopsquatting & phantom-dependency rules), single-repo Policy-as-Code (vettalon.policy.toml), and Verified-Only Gate (vettalon.gate/1, N = V + U) are available. Toolchain audit/pin and deps-check run offline by default with zero LLM calls. DC004, DC005, and MC008 query public registries only with --online. CI integration uses four-mode vettalon-action v1.3.1.',
      keywords:
        'Vettalon, AI coding agent security, Claude Code security, Cursor rules backdoor, MCP security audit, toolchain audit, deps-check, Slopsquatting, Policy-as-Code, Verified-Only Gate, SAST, supply chain security, Dudu Technology Ltd.',
    },
    nav: {
      offlineMode: 'OFFLINE BY DEFAULT',
      links: [
        { href: '#product', label: 'Features' },
        { href: '#how', label: 'How it works' },
        { href: '#benchmarks', label: 'Case evidence' },
        { href: '#editions', label: 'Pricing' },
        { href: '#faq', label: 'FAQ' },
      ],
      cta: 'Buy',
      github: 'GitHub',
      menu: 'Menu',
    },
    hero: {
      kicker: 'Dudu Technology Ltd. · A second opinion on security findings',
      h1a: "Don't let one model ",
      h1em: 'have the last word',
      h1b: ' on a security finding',
      lead: "AI tools and scanners raise more security findings than anyone can check. Vettalon has a model from a different vendor try to refute each one, keeps the evidence level, the missing proof and the strongest counterevidence, marks unfinished work as unfinished, and leaves the decision to a human. Scans are orchestrated on your machine; deep review sends selected code and context to the models you configure.",
      terminalCaption: 'Sample output from the GitHub README (fixtures/demo-app, deep mode). The terminal summary prints in Traditional Chinese.',
      ctaPrimary: 'View source on GitHub',
      ctaSecondary: 'Quick start',
      ctaTertiary: 'See editions',
      note: 'Open-source core under Apache 2.0, free to use. The enterprise edition and commercial licensing come directly from Dudu Technology Ltd.',
    },
    product: {
      tag: 'Capabilities',
      lead: 'One pipeline connects static scanning, multi-model review, source-bound reproduction, and fix checking with traceable evidence at every step.',
      cards: [
        {
          name: 'Multi-model adversarial review',
          desc: 'One model raises an issue; a model from a different family tries to refute it. The reasons remain visible, and a human makes the final determination.',
          points: ['Cross-family finder / verifier split', 'Every candidate records its review votes', 'The report shows which model refuted a false positive and why'],
        },
        {
          name: 'You decide where code goes',
          desc: 'Scans are orchestrated locally. AI review sends selected code and context to the models you configure; cloud APIs and CLIs receive that material. An offline flow requires tools, models, and rule data to be available locally.',
          points: ['Check data flow for each mode', 'You choose the model backend', 'Secrets are redacted before any report or SARIF is written'],
        },
        {
          name: 'Supply-chain hunting & dependency defense',
          desc: 'deps-check (dc-rules-1, 5 rules) runs 100% offline by default to catch Slopsquatting, malicious package matches, and phantom imports (DC004 and DC005 are opt-in --online). hunt audits public dependency source against OSV with name@version; humans decide on disclosure.',
          points: ['Offline deps-check defense for MAL-*, typosquats, and undeclared imports', 'Cargo / npm / pip / Go lockfile hunting with OSV comparison', 'Drafts only; nothing is ever auto-sent'],
        },
        {
          name: 'Source-bound reproduction, Policy-as-Code & Evidence-Backed Gate',
          desc: 'Select a finding from a report, reproduce its effect in an isolated copy, or run fix checks against a candidate diff. CLI v0.19.0 includes Verified-Only Gate (vettalon.gate/1, N = V + U) and single-repo Policy-as-Code (vettalon.policy.toml). Earlier validation in Docker containers found zero residue across five scenarios.',
          points: ['Fresh network-disabled container for each phase with separate receipts and policy_digest', 'No working-tree or finding-status changes; strict exit 0/1/2 contract', 'Source-bound reproduction supports selected command, path, and SQL targets in Python, JavaScript, and TypeScript'],
        },
      ],
    },
    how: {
      tag: 'How it works',
      lead: 'Every stage of a deep audit is recorded, and a validator runs before any report is written. Reports separate likelihood and impact, and severity only goes down when a model from another family also rates the impact. A module with no findings and no listed checks does not count as reviewed.',
      steps: [
        { n: '01', t: 'Intake', d: 'Census languages, find entry points, read git history to flag files that keep getting security fixes, then rank modules by risk.' },
        { n: '02', t: 'Multi-model finding', d: 'The top-ranked modules are dealt to finders; high-risk modules get a second read from a different family.' },
        { n: '03', t: 'Adversarial review', d: 'Each candidate goes to a verifier from another family that tries to refute it. The verifier mix counts only reviews that gave a verdict. Another vendor does not make the judgement independent; where a finding can be run, the run decides.' },
        { n: '04', t: 'Source-bound verification', d: 'For example, with a supported Python finding, run the attack, benign control, and a fresh rerun against a source-bound structured target. Unknown results and failed controls never count as verified.' },
        { n: '05', t: 'Reports and reviewable receipts', d: 'Export JSON or SARIF and write a separate receipt for reproduction or fix checks, bound to the source, target, container image, and candidate diff. Checks do not modify the working tree or automatically change finding status.' },
      ],
    },
    benchmarks: {
      tag: 'Case evidence',
      lead: 'Review public advisories, test results, and limits case by case.',
      collection: { public: { one: 'public case', other: 'public cases' }, historical: { one: 'historical detection test', other: 'historical detection tests' }, discovery: { one: 'original discovery', other: 'original discoveries' }, reported: { one: 'upstream report', other: 'upstream reports' }, boundary: 'This is the published case collection, not a denominator for recall or false-positive rates.' },
      items: [
        { k: 'Ammonia: report and regression', d: 'Vettalon surfaced a needs_human candidate and generated a disclosure draft. The public attachment is a human-curated excerpt; the full original hunt.json and JSONL are not public. Louis Li reproduced and submitted the report. In five scoped policy checks after the upstream fix, two failed on 4.2.3 and all passed on official 4.2.4.', id: 'ammonia-ghsa-x43w-36pp-96g3', link: 'Review candidate, regression and limits' },
        { k: 'aiohttp: historical detection and local pair', d: 'The known-issue focused candidate remains needs_human. A separate fixed-input local HTTP four-cell pair on official 3.9.1/3.9.2 preserves raw readback and an offline verifier.', id: 'aiohttp-cve-2024-23334', link: 'Review candidate, pair and limits' },
        { k: 'PHPUnit: historical focused detection', d: 'A candidate location for a known vulnerability; the reviewer model failed, leaving no valid verdict and an incomplete run.', id: 'phpunit-cve-2017-9841', link: 'Review detection record' },
        { k: 'minimist: release-archive scan', d: 'A whole-tree scan of the 1.2.5 release raised a prototype-pollution candidate in setKey (needs_human); 1.2.6 with the same parameters was not flagged. Criteria were registered before scanning.', id: 'minimist-cve-2021-44906', link: 'Review scan and control' },
        { k: 'PyJWT: release-archive scan', d: 'A whole-tree scan of the 2.3.0 release raised an algorithm-confusion candidate in the HMAC key check (needs_human); 2.4.0 was not flagged.', id: 'pyjwt-cve-2022-29217', link: 'Review scan and control' },
        { k: 'guzzlehttp/psr7: release-archive scan', d: 'A whole-tree scan of the 2.1.0 release raised a CR/LF injection candidate in header-value handling (needs_human); 2.1.1 was not flagged.', id: 'guzzle-psr7-cve-2022-24775', link: 'Review scan and control' },
        { k: 'gorilla/websocket: release-archive scan', d: 'A whole-tree scan of the v1.4.0 release raised an integer-overflow candidate in frame-length handling; the verifier timed out, so it stays a candidate. v1.4.1 was not flagged.', id: 'gorilla-websocket-cve-2020-27813', link: 'Review scan and control' },
        { k: 'smallvec: release-archive scan', d: 'A whole-tree scan of the 1.6.0 release raised a buffer-overflow candidate in insert_many (needs_human); 1.6.1 was not flagged.', id: 'smallvec-cve-2021-25900', link: 'Review scan and control' },
      ],
      note: 'These case records do not establish whole-repository recall, false-positive rates, or automated discovery.',
    },
    editions: {
      tag: 'Editions & licensing',
      lead: `CLI v0.11.0 (scan, hunt, toolchain audit/pin, and deps-check) is Apache-2.0 open source with no license check—toolchain audit/pin (35 tc-rules-5 rules) and deps-check (5 dc-rules-1 rules) run 100% offline by default (DC004, DC005, and MC008 are opt-in --online). Pro and Team provide the current desktop app (${FROZEN_DESKTOP_VERSION}), local dashboard, and enterprise reports.`,
      cards: [
        {
          name: 'vettalon core (CLI v0.11.0)',
          type: 'Open Source · Apache-2.0 · macOS & Linux (no Windows)',
          price: 'Free',
          priceNote: 'Open-source license, commercial use allowed, no license check (scan / hunt / toolchain audit & pin / deps-check)',
          desc: 'Single-binary Rust CLI auditor (v0.11.0): toolchain audit/pin (7 AI coding agents, 35 tc-rules-5 rules), deps-check (5 dc-rules-1 Slopsquatting & phantom-dependency rules), and default local static scanning run 100% offline with zero LLM calls by default; DC004, DC005, and MC008 run only when opt-in --online is passed; optional --profile deep sends selected code to user-configured cloud models (or local Ollama), and hunt queries public package registries and OSV. Also includes source-bound reproduction and fix checks for supported Python targets.',
          points: ['toolchain audit / pin: 100% offline by default (7 AI agents · 35 tc-rules-5 rules · zero LLM calls; MC008 is opt-in --online)', 'deps-check: 100% offline by default (5 dc-rules-1 rules · Slopsquatting & phantom-dependency defense; DC004/DC005 are opt-in --online)', 'scan (default local static offline; --profile deep contacts configured cloud models or local Ollama) and hunt (public registries & OSV)', 'macOS & Linux only (no Windows), JSON / SARIF 2.1.0, verification receipts, zero license check', 'Deep scans return exit 4 and incomplete when every AI engine is unavailable'],
          cta: 'View on GitHub',
          href: GITHUB,
        },
        {
          name: 'Vettalon Pro',
          type: `Individual · Desktop ${FROZEN_DESKTOP_VERSION}`,
          price: P.proPrice,
          priceNote: `One-time purchase, yours to keep. Includes ${P.updateMonths} months of feature updates and new versions; after that the Update Plan is ${P.proRenewal}/year, or keep using your version. Security updates stay free for at least ${P.supportYears} years, no Update Plan needed.`,
          desc: `The desktop app (current release ${FROZEN_DESKTOP_VERSION}), local dashboard, and enterprise reports focus on code audit and review delivery; Desktop ${FROZEN_DESKTOP_VERSION} does not yet embed the CLI v0.10.0 (toolchain audit control-plane expansion) or v0.11.0 (tc-rules-5 and deps-check / dc-rules-1) core, and checks its license online at activation and every 30 days. Run source-bound reproduction or check a candidate fix from a finding, then bring the updated report back into the interface for review.`,
          points: [`Desktop app ${FROZEN_DESKTOP_VERSION} + local dashboard (CLI v0.10.0 toolchain control-plane expansion and v0.11.0 tc-rules-5 / deps-check core not yet bundled)`, 'Source-bound PoC and fix checks for supported Python targets', 'Enterprise reports: PDF / Word / HTML', `One user, up to ${P.proDevices} devices (online license check at activation and every 30 days)`, `Free security updates until at least the end of the same month ${P.supportYears} years after purchase`, 'Desktop app runs on Apple Silicon Macs, Windows and Linux; Intel Macs are not supported'],
          cta: 'Get Pro',
          href: BUY_PRO,
        },
        {
          name: 'Vettalon Team',
          type: `Team · Desktop ${FROZEN_DESKTOP_VERSION}`,
          price: P.teamPrice,
          priceNote: `Per year, ${P.teamSeats} seats included.`,
          desc: `For security and engineering teams. Everything in Pro (current desktop release ${FROZEN_DESKTOP_VERSION}; does not yet embed the CLI v0.10.0 (toolchain audit control-plane expansion) or v0.11.0 (tc-rules-5 and deps-check / dc-rules-1) core) for up to ${P.teamSeats} people in one organisation, with updates and priority email support for the whole term.`,
          points: ['Everything in Pro (includes 30-day online license check)', `Up to ${P.teamSeats} named users`, 'All updates during the term', 'Priority email support', 'Desktop app does not support Intel Macs'],
          cta: 'Get Team',
          href: BUY_TEAM,
        },
      ],
      note: `Version boundary: open-source CLI v0.11.0 runs on macOS and Linux only (no Windows, no license check; toolchain audit/pin, deps-check, and default local static scans run 100% offline by default, DC004/DC005/MC008 are opt-in --online, --profile deep contacts user-configured cloud models or local Ollama, and hunt queries public package registries and OSV); the commercial desktop app is currently ${FROZEN_DESKTOP_VERSION} (Apple Silicon Macs, Windows, Linux; Intel Macs are not supported; online license check at activation and every 30 days; does not yet embed the CLI v0.10.0 (toolchain audit control-plane expansion) or v0.11.0 (tc-rules-5 and deps-check / dc-rules-1) core). Prices in USD, excluding tax, which is calculated at checkout for your location. Your license key is emailed once payment completes; install the desktop app from the download page. Full refund within ${P.refundDays} days of a first purchase or renewal. Businesses and government agencies in Taiwan can request a TWD quote.`,
      support: {
        rule: `Security updates are free for every purchase until at least the end of the same calendar month ${P.supportYears} years after the purchase date, with no Update Plan needed. The Update Plan covers new features and new major versions only.`,
        today: (end) => `Buy today and security updates are free until at least ${end}.`,
        link: { label: 'Support and security updates', href: pagePath('en', 'support') },
      },
      download: { label: `Download desktop app ${FROZEN_DESKTOP_VERSION}`, href: downloadPath('en') },
    },
    faq: {
      tag: 'FAQ',
      items: [
        { q: 'Where does my code go?', a: 'toolchain audit (35 tc-rules-5 rules) and deps-check (5 dc-rules-1 rules) run 100% offline with zero LLM calls by default; DC004, DC005, and MC008 query public registries only when you explicitly pass --online. Deep code review (--profile deep) sends selected code and context to the models you configure; check your provider data policy when using a cloud API or CLI.' },
        { q: 'Why multiple models?', a: 'Different model families can challenge a candidate from different angles and preserve their reasons for human review. Detection performance still needs public inputs, controls, and per-case results to measure it.' },
        { q: 'Does the optional Jev ranker leak code?', a: 'No. Jev (operated by TypeSafe AI, Inc., default endpoint api.typesafe.ai) only reorders which modules are audited first, and sends structural metadata only (paths, sizes, git hotspot counts), checked against the source file-by-file and failing closed before each request. It is off by default and only reaches the network when you explicitly enable it.' },
        { q: 'Does supply-chain hunting send my private code?', a: "Hunting works on public dependency packages, reaches package registries, and queries OSV with name@version. AI review may send selected package code to your configured model. It does not submit vulnerability reports automatically; a human decides what to do with each draft." },
        { q: 'Open-source vs enterprise?', a: `The open-source CLI v0.19.0 (macOS & Linux, no Windows) provides toolchain audit/pin (35 rules), deps-check (5 rules), single-repo Policy-as-Code (vettalon.policy.toml), Verified-Only Gate (vettalon.gate/1), scan, supply-chain hunting, and source-bound reproduction and fix checks for supported Python, JavaScript, and TypeScript targets with no license check. Commercial Desktop Pro/Team is currently ${DESKTOP_VERSION}, with Core 0.19.0 and built-in offline Tree-sitter scanning. It provides a desktop UI, local dashboard, enterprise reports, and license management.` },
        { q: 'Does Vettalon apply the fix to my code?', a: 'No. Fix check applies the candidate diff only to an isolated copy, verifies that the attack is blocked and the requested tests still pass, then writes a separate receipt. Your working tree and original finding status remain unchanged.' },
        { q: 'Does the Pro license check go online?', a: 'Only when you activate, and then once every 30 days. It sends the license key, a device ID (a one-way hash of the system identifier of this computer) and the app version, never code or reports; the rest of the time Pro works fully offline. The open-source vettalon core never checks a license.' },
        { q: 'Does it run on Intel Macs?', a: 'The desktop app does not. It needs a Mac with Apple Silicon (M1 or later); Windows and Linux are unaffected. Before buying, open the Apple menu > About This Mac: "Chip Apple M…" is supported, "Processor … Intel" is not. The free open-source CLI still runs on Intel Macs.' },
        { q: 'Do security updates continue after the Update Plan ends?', a: `Yes. Every purchase gets free security updates until at least the end of the same calendar month ${P.supportYears} years after the purchase date; a purchase in October 2026 is covered until at least the end of October 2031. Security updates are separate from the Update Plan, which covers new features and new major versions only. If a newer version requires payment, we release security fixes for the version you can use for free. From desktop app 0.4.0, Settings > About Vettalon shows your end month.` },
        { q: "Can I get a refund if it doesn't fit?", a: `Yes. Email us within ${P.refundDays} days of a first purchase or any renewal of Pro or Team for a full refund, no reason needed.` },
      ],
    },
    contact: {
      tag: 'Get started',
      lead: '',
      options: [
        { t: 'Self-serve', d: 'Get the open-source core from GitHub and run a deep audit on your repo.', cta: 'View on GitHub', href: GITHUB },
        { t: 'Enterprise', d: 'Commercial desktop app, local dashboards, PDF / Word / HTML enterprise reports, multi-seat licensing, and onboarding support come directly from Dudu Technology Ltd. (source-bound reproduction and fix checks are already included in the Apache-2.0 open-source CLI).', cta: 'Contact Dudu Technology Ltd.', href: CONTACT },
        { t: 'Feedback', d: 'Found a bug or want a feature? Open an issue on GitHub.', cta: 'Report an issue', href: GITHUB + '/issues' },
      ],
    },
    footer: {
      tagline: 'Offline AI coding agent control-plane auditing and cross-family security review.',
      groups: [
        { title: 'Product', links: [{ t: 'Rules (40)', href: pagePath('en', 'rules') }, { t: 'Offline Slopsquatting Scanner', href: pagePath('en', 'offline-slopsquatting-scanner') }, { t: 'Evidence wall', href: pagePath('en', 'evidence') }, { t: 'Blog', href: pagePath('en', 'blog') }, { t: 'Source on GitHub', href: GITHUB }, { t: 'Editions', href: pagePath('en') + '#editions' }, { t: `Download desktop app ${FROZEN_DESKTOP_VERSION}`, href: downloadPath('en') }] },
        { title: 'Ecosystem', links: VENDOR_LINKS },
        { title: 'Contact', links: [{ t: EMAIL, href: 'mailto:' + EMAIL }] },
        { title: 'Legal', links: [{ t: 'Terms of Service', href: pagePath('en', 'terms') }, { t: 'Privacy Policy', href: pagePath('en', 'privacy') }, { t: 'Refund Policy', href: pagePath('en', 'refund') }, { t: 'Support and security updates', href: pagePath('en', 'support') }] },
      ],
      company: `${LEGAL_NAME_EN} · ${LEGAL_NAME_ZH} · Tax ID ${TAX_ID} · ${ADDRESS_EN}`,
    },
  },
};
