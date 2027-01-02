// Legal pages (Terms / Privacy / Refund), bilingual.
// Payment-provider review (Paddle / Polar / Dodo) requires these to be public,
// reachable from site navigation, and to name the seller's legal entity.

import { EMAIL, SITE_URL } from './i18n.js';
import { ADDRESS_EN, ADDRESS_ZH, LEGAL_NAME_EN, LEGAL_NAME_ZH, PLAN, TAX_ID } from './plan.js';

export { LEGAL_NAME_EN, LEGAL_NAME_ZH, EFFECTIVE_DATE } from './plan.js';

export const LEGAL_PAGES = ['terms', 'privacy', 'refund', 'support'];

const SECURITY_TXT = `${SITE_URL}/.well-known/security.txt`;
const CVD_POLICY = 'https://github.com/zhixuli0406/vettalon/security/policy';

const P = PLAN;

export const legal = {
  zh: {
    effective: '生效日期',
    back: '回首頁',
    terms: {
      title: '服務條款',
      metaDescription: `Vettalon 付費產品的服務條款。提供者：${LEGAL_NAME_EN}（${LEGAL_NAME_ZH}）。`,
      sections: [
        {
          h: '1. 適用範圍與提供者',
          p: [
            `本條款規範你對 Vettalon 官網，以及 Vettalon Pro、Vettalon Team（以下合稱「付費產品」）的購買與使用。付費產品由 ${LEGAL_NAME_EN}（${LEGAL_NAME_ZH}，統一編號：${TAX_ID}，以下稱「我們」）提供，公司設立於台灣。`,
            `地址：${ADDRESS_ZH}。聯絡方式：${EMAIL}。購買或使用付費產品，即表示你同意本條款。代表公司或組織購買時，你須有權代表該組織同意本條款。`,
          ],
        },
        {
          h: '2. 開源核心',
          p: [
            'vettalon 開源核心（命令列稽核器）依 Apache License 2.0 授權，使用規則以該授權條款為準。本條款關於付款、授權金鑰與退款的部分，只適用於付費產品。',
          ],
        },
        {
          h: '3. 訂購與付款',
          p: [
            '付費產品的線上訂單由我們的授權線上經銷商 Polar Software, Inc.（Polar）處理。Polar Software, Inc. 是交易的 Merchant of Record（記錄商家），負責收款、開立收據，以及依你所在地計算並代繳銷售稅或加值稅（VAT）。結帳頁面與收據均會標示 Polar Software, Inc.，你的付款同時受 Polar 買家條款（`https://polar.sh/legal/buyer-terms`）規範。',
            '官網標示的價格以美元計，未含稅。台灣企業與政府機關可來信索取新台幣報價，以個別報價單為準。',
          ],
        },
        {
          h: '4. 授權內容',
          p: [
            `Vettalon Pro：一次付費，取得單一使用者的永久使用授權，可安裝在該使用者自己的最多 ${P.proDevices} 台裝置上。購買後 ${P.updateMonths} 個月內釋出的功能更新與新的主要版本都包含在內；之後要繼續取得功能更新與新的主要版本，可續訂 Update Plan（更新方案，每年 ${P.proRenewal}）。不續訂也能永久使用已取得的版本，安全更新也照常免費，見第 5 條。`,
            `Vettalon Team：年費訂閱，同一組織內最多 ${P.teamSeats} 位具名使用者可使用。訂閱期間包含所有版本與更新（含安全更新），以及優先 email 支援。訂閱到期且未續約時，Team 授權隨之終止。`,
            '授權金鑰與下載連結會在付款完成後寄到你購買時填寫的 email。',
            '你不得轉售、出租或散布授權金鑰，不得讓超過授權人數或裝置數的人使用，也不得規避授權檢查機制。付費產品的著作權與其他智慧財產權屬於我們，本條款沒有明示授予的權利，均予保留。',
          ],
        },
        {
          h: '5. 支援期與安全更新',
          p: [
            `每一筆付費產品的購買都有自己的支援期：從購買日起，至少到第 ${P.supportYears} 年同一個月的月底。例如 2026 年 10 月 20 日購買，支援期至少到 2031 年 10 月 31 日。購買日以訂單付款日（UTC）為準。桌面 App 0.4.0 起，「設定 → 關於 Vettalon」會顯示你的支援期結束年月；它依授權金鑰的發放日計算，如果顯示的年月比這裡算出的晚，以較晚者為準。`,
            '支援期內，我們會處理付費產品的漏洞，並免費提供安全更新。安全更新不屬於 Update Plan，不需要續訂，也不會因為 Update Plan 到期而停止。技術上可行時，安全更新會和功能更新分開發布。',
            `每個版本自第一次發布起，也至少支援 ${P.supportYears} 年。你使用的版本若因此支援到更晚的日期，以較晚的日期為準。`,
            '如果你能免費升級到最新版本，我們可以只在最新版本修補漏洞，你升級後就能取得修補。如果較新的版本要有 Update Plan 或另外付費才能取得，我們會在你的支援期內，為你不必付費就能使用的最新版本另外發布免費的安全修補，不會要求你付費升級。',
            '安全更新透過 App 內建的自動更新（安裝前驗證簽章，並先徵求你同意）與官網下載頁提供。支援期結束後，App 仍可繼續使用，但我們不再保證提供安全更新。支援期不會延長 Team 訂閱的授權期間。',
          ],
          link: { page: 'support', label: '查看支援期與安全更新說明' },
        },
        {
          h: '6. 合法使用',
          p: [
            '你只能用 Vettalon 稽核你擁有，或已取得明確授權可測試的程式碼與系統。',
            '供應鏈獵捕模式審查的是公開發佈的第三方套件原始碼。Vettalon 只產生漏洞揭露草稿，不會自動送出；是否送出、送給誰，由你決定，並由你負責遵守各專案的揭露政策與相關法律。',
            '禁止將 Vettalon 用於未經授權存取他人系統或資料，或用於任何違法用途。沙箱 PoC 只在你本機的隔離容器內執行，不得改用來攻擊第三方系統。',
            '組織與個人透過 Policy-as-Code（`vettalon.policy.toml`）與 Verified-Only 實證閘門（`vettalon.gate/1`）設定之自訂 allowlist、CI 阻斷門檻調整或緊急覆寫（CI break-glass）均由使用者或客戶自行核准、設定並承擔風險與責任。',
          ],
        },
        {
          h: '7. 第三方 AI 模型',
          p: [
            'AI 審查使用你自行設定的模型供應商帳號或 API 金鑰（例如 Anthropic、OpenAI、Google），或你本機執行的模型。你與模型供應商之間的關係與費用，受該供應商的條款規範。程式碼片段由你的機器直接送到你選的供應商，我們不會收到。',
          ],
        },
        {
          h: '8. 結果的性質與免責',
          p: [
            'AI 與靜態分析都可能漏報或誤報。Vettalon 的報告是協助人工判斷的參考資料，不保證程式碼沒有漏洞，也不能取代專業資安人員的判斷。',
            'Vettalon 軟體、產出之報告、SARIF、Verified-Only 實證閘門（`vettalon.gate/1`）輸出、佐證技術證據與控制項對照標籤（含 ISO/IEC 27001、SOC 2、EU AI Act 對照）僅供內部治理與稽核準備參考，不等同於任何法規認證、CE 符合性評鑑、第三方確信（Attestation）或法律意見，亦不構成零誤報或零漏報之保證（未驗證候選亦不等同於安全）。',
            '在法律允許的範圍內，付費產品依「現狀」提供，我們不提供適售性、特定用途適用性等任何明示或默示的保證。',
          ],
        },
        {
          h: '9. 責任限制',
          p: [
            '在法律允許的最大範圍內，我們對你的全部賠償責任，以你在損害發生前 12 個月內為該付費產品實際支付的金額為上限；對於間接、附帶或衍生性損害（包括利潤損失、資料遺失），我們不負賠償責任。',
            '本條款不排除依適用法律不得排除的消費者權利。',
          ],
        },
        {
          h: '10. 退款',
          p: [`退款依《退款政策》辦理：首次購買與每次續訂，自付款日起 ${P.refundDays} 天內可申請全額退款。`],
          link: { page: 'refund', label: '查看退款政策' },
        },
        {
          h: '11. 條款變更',
          p: [
            '我們可能修改本條款，修改後的版本會公布在本頁並更新生效日期。重大變更會在生效前至少 14 天公告。你已購買的授權範圍與購買時告知的支援期，都不會因為日後的條款修改而縮減。',
          ],
        },
        {
          h: '12. 準據法與管轄',
          p: [
            '本條款以中華民國（台灣）法律為準據法。因本條款產生的爭議，雙方同意以臺灣高雄地方法院為第一審管轄法院；但適用法律賦予消費者向其住所地法院起訴的權利，不受影響。',
          ],
        },
      ],
    },
    privacy: {
      title: '隱私權政策',
      metaDescription: `Vettalon 如何處理你的資料：產品在本機執行、不回傳程式碼；購買資料由經銷商處理。提供者：${LEGAL_NAME_EN}。`,
      sections: [
        {
          h: '1. 負責單位',
          p: [`${LEGAL_NAME_EN}（${LEGAL_NAME_ZH}，統一編號：${TAX_ID}）負責本政策所述個人資料的處理。地址：${ADDRESS_ZH}。聯絡方式：${EMAIL}。`],
        },
        {
          h: '2. Vettalon 產品本身',
          p: [
            'Vettalon 在你的電腦上執行，預設不回傳使用統計或遙測資料；你的程式碼與掃描報告存在你自己的機器上，不會傳給我們。預設確定 100% 本機離線、零 LLM 呼叫且不傳送原始碼之命令包含 `toolchain audit`、`toolchain pin`、預設離線模式之 `deps-check`、單倉 `vettalon.policy.toml` 本地規則檢查與 `VerifiedGate`（Verified-Only 實證閘門，`vettalon.gate/1`）；Docker 隔離沙箱之「容器執行階段」本身亦採斷網執行，但須先於本機備妥容器映像與相依資產（例外：Node 目標於相依準備階段可能連線 npm，且結合掃描之選配驗證流程可能先將選取程式碼與上下文傳送至使用者設定之模型）。',
            '自 CLI `v0.11+` 起，僅於使用者主動加上選配參數 `--online` 時，`deps-check --online` 與 `toolchain audit --online`（規則 `DC004`、`DC005` 與 `MC008`）才會自本機連線至公開套件登錄處（`registry.npmjs.org`、`pypi.org`、`crates.io`）與弱點資料庫（`api.osv.dev`），僅傳送公開套件名稱與版本號（不傳送原始碼正文），並依設定排除可辨識之私有登錄處與排除 scope。',
            '你啟用選配之自備金鑰（BYOK）AI 審查時，程式碼片段會從你的機器直接送到你自行設定的 HTTPS LLM 端點（例如 Anthropic、OpenAI、Google），這部分受該供應商的隱私權政策與條款規範。若你設定的模型全部在本機執行（例如 Ollama），程式碼就不會離開你的機器。',
            '若您主動啟用選配之 `--rank jev` 模組排序功能（預設關閉），CLI 僅會將模組路徑、檔案大小、進入點與 git 熱度等結構中繼資料（metadata，不含原始碼正文）傳送至由 TypeSafe AI, Inc. 營運之 Jev API 端點（預設為 `https://api.typesafe.ai`）。該傳輸與處理適用 TypeSafe AI, Inc. 之隱私權政策與條款（請見 `https://typesafe.ai` 網站法務頁）。若未主動指定該選項，工具不會連線至該端點。',
            '顯式執行 `mal-index update` 時，CLI 預設會連線下載公開 OSV 惡意套件資料壓縮檔（`osv-vulnerabilities.storage.googleapis.com/<ecosystem>/all.zip`）以更新本機索引，不上傳原始碼或私有專案資訊；若搭配 `--from-file` 指定本機檔案匯入，則可完全離線完成更新。',
            '顯式執行 `hunt`（供應鏈獵捕模式）時，CLI 會自本機連線至公開套件登錄處（`crates.io`、`registry.npmjs.org`、`pypi.org`、`proxy.golang.org`）與 OSV 漏洞資料庫（`api.osv.dev`）查詢並取得目標公開相依套件原始碼；進行深度審查時，亦會將該第三方套件之原始碼與上下文傳送至使用者選用之 AI 模型（與 `--online` 不同，`hunt` 不提供私有 scope 排除保證）。',
            '桌面 App（Desktop 0.8.1）的自動更新檢查預設關閉。於支援內建更新的平台，只有在使用者明確啟用自動檢查或主動要求手動檢查時，App 才會透過 HTTPS 連線至 GitHub Releases 釘選端點（`https://github.com/zhixuli0406/vettalon-releases/releases/latest/download/latest.json`）檢查更新。離線／氣隙模式不會發出任何對外更新檢查請求。需要更新時，App 自 `release-assets.githubusercontent.com` 下載更新套件後，再以 Minisign 驗證該更新套件及其簽署版本。此過程不傳送遙測或崩潰紀錄，安裝前一律徵求使用者確認。',
          ],
        },
        {
          h: '3. 購買與授權',
          p: [
            'Vettalon 付費方案（如 Pro／Team 商業授權）之線上結帳、收款、收據開立與各國稅務申報（含加值稅／銷售稅），係委由第三方登錄商兼授權線上經銷商 Polar Software, Inc.（Polar）擔任 Merchant of Record 辦理。結帳過程之付款憑證與帳單資訊由 Polar 直接蒐集與處理，並同時適用 Polar 買家條款（`https://polar.sh/legal/buyer-terms`）與隱私權政策（`https://polar.sh/legal/privacy`）。嘟嘟數位科技有限公司（Dudu Technology Ltd.）不會接觸或儲存您的完整信用卡號，僅自 Polar 接收核發授權、技術支援與帳務對帳所需之必要資訊（如購買人姓名、電子郵件、訂單編號與授權狀態）。',
            '啟用授權時，App 會向 Polar 授權啟用端點（`https://api.polar.sh/v1/customer-portal/license-keys/activate`）傳送授權金鑰、組織 ID、裝置識別值、含作業系統資訊的 `label` 欄位與 App 版本號，用來核對授權是否有效與已啟用的裝置數。之後每 30 天定期驗證（`validate`）及使用者主動解除啟用（`deactivate`）時，則傳送授權金鑰、組織 ID 與啟用 ID（activation ID）。裝置識別值是把作業系統的電腦識別碼加上本產品專用前綴後做單向雜湊（SHA-256）得到的值，無法還原成原本的識別碼或硬體資訊，也不包含你的程式碼或檔案內容；讀不到電腦識別碼時，改用安裝時隨機產生的值。',
            '授權快取（例如 `~/.vettalon/license.json`）、裝置識別值與本機設定儲存於使用者目錄下的 `~/.vettalon`（Windows 為 `%USERPROFILE%\\.vettalon`）；這些本機檔案絕不上傳至我們的伺服器，刪除 `~/.vettalon` 目錄即可清除。',
          ],
        },
        {
          h: '4. 官網',
          p: [
            '本網站不使用 Cookie，亦不載入跨站廣告追蹤程式，字體全數自託管（零外部字體 CDN）。為了解頁面瀏覽狀況與改善內容品質，我們使用注重隱私的無 Cookie 流量統計服務（Plausible Analytics，歐盟處理者，端點 `plausible.io`），僅統計去識別化之彙總指標（如造訪頁面、來源網域、裝置類型與國家／地區），不建立個人訪客檔案，亦不跨站追蹤您的瀏覽行為。',
            '於技術文章頁（`/blog/` 與 `/en/blog/`），同源靜態腳本 `/assets/js/blog-metrics.js` 僅於瀏覽器記憶體內運作（零 Cookie、零 `localStorage`、零 `sessionStorage`），經由 Plausible Analytics 收集無 Cookie 之匿名閱讀深度與停留時間彙總事件（`blog_read_50`、`blog_read_90`、`blog_engaged_2m`）與文章 CTA 點擊（`blog_cta_click`），不跨站追蹤、不使用廣告 Cookie；全站亦記錄去識別化之匿名互動事件（例如複製 CLI 指令或規則徽章、點擊購買／GitHub 外部連結）。網站主機（Google Cloud）另依資安防護與維運需求留存標準伺服器存取紀錄，通常保存不超過 30 天。',
          ],
        },
        {
          h: '5. 來信聯絡',
          p: ['你寄 email 給我們時，我們會保存來信內容與你的 email 地址，用於回覆與後續服務。'],
        },
        {
          h: '6. 保存期間',
          p: [
            '訂單與帳務紀錄依台灣《商業會計法》等法規規定的期間保存（會計憑證至少 5 年）。客服往來信件在問題處理完畢後最多保存 2 年。網站存取紀錄依主機服務的設定保存，通常不超過 30 天。',
          ],
        },
        {
          h: '7. 資料分享與境外傳輸',
          p: [
            '我們不販售個人資料。只有在提供服務所需的範圍內，才會由授權線上經銷商 Polar Software, Inc.（Polar）、網站主機與 email 服務等受託廠商處理你的資料；依法令要求時，也可能提供給主管機關。',
            '這些廠商可能在台灣以外的地區處理資料，我們會選擇有適當資料保護措施的廠商。',
          ],
        },
        {
          h: '8. 你的權利',
          p: [
            '依台灣《個人資料保護法》第 3 條，你可以向我們請求查詢、閱覽、製給複製本、補充或更正、停止蒐集處理或利用，以及刪除你的個人資料。',
            '若你位於歐盟或英國，你也享有 GDPR 規定的資料可攜權與反對權等權利，並可向你所在地的資料保護主管機關申訴。',
            `行使上述權利，請寄信到 ${EMAIL}，我們會在 30 天內回覆。法定保存期間內的帳務資料無法刪除。`,
          ],
        },
        {
          h: '9. 政策變更',
          p: ['本政策修改時，會公布在本頁並更新生效日期；涉及資料用途的重大變更，會另外以 email 通知已購買的客戶。'],
        },
      ],
    },
    refund: {
      title: '退款政策',
      metaDescription: `Vettalon Pro 與 Team 首次購買及續訂，${P.refundDays} 天內可申請全額退款。`,
      sections: [
        {
          h: `${P.refundDays} 天全額退款`,
          p: [
            `Vettalon Pro 與 Vettalon Team 的首次購買，自付款日起 ${P.refundDays} 天內都可以申請全額退款，不需要說明原因。`,
            `Pro 的 Update Plan 續訂與 Team 的年費續約，同樣在每次扣款後 ${P.refundDays} 天內可申請全額退款。`,
          ],
        },
        {
          h: '怎麼申請',
          p: [
            `寄信到 ${EMAIL}，附上訂單編號或購買時使用的 email。我們通常在 2 個工作天內處理。`,
            '退款由交易的 Merchant of Record（記錄商家）Polar Software, Inc.（Polar）退回原付款方式，入帳時間依發卡銀行或付款方式而定，一般為 5 到 10 個工作天。',
          ],
        },
        {
          h: '退款後',
          p: ['退款完成後，對應的授權金鑰會失效，請移除已安裝的付費版本。開源核心不受影響，仍可依 Apache 2.0 繼續使用。'],
        },
        {
          h: `超過 ${P.refundDays} 天`,
          p: [
            `超過 ${P.refundDays} 天原則上不退款。但如果付費產品有重大缺陷，讓你無法正常使用，而我們在合理期間內沒有修好，你仍可來信，我們會個別處理退款。`,
          ],
        },
        {
          h: '取消自動續約',
          p: ['Team 年費與 Pro 的 Update Plan 都可以隨時取消自動續約。取消後，當期結束前仍可正常使用。取消 Update Plan 不影響安全更新。'],
        },
        {
          h: '法定權利',
          p: ['本政策不影響你依所在地消費者保護法規享有的權利。'],
        },
      ],
    },
    support: {
      title: '支援期與安全更新',
      metaDescription: `Vettalon Pro 與 Team 的支援期、安全更新方式與漏洞回報窗口。每筆購買至少有 ${P.supportYears} 年免費安全更新，不需要 Update Plan。`,
      sections: [
        {
          h: '製造商與聯絡方式',
          p: [
            `Vettalon Pro 與 Vettalon Team 由 ${LEGAL_NAME_EN}（${LEGAL_NAME_ZH}）開發與提供，公司設立於台灣，統一編號 ${TAX_ID}；線上付費訂單由授權線上經銷商 Polar Software, Inc.（Polar）擔任 Merchant of Record（記錄商家）處理收款、收據、稅務與授權金鑰核發。`,
            `地址：${ADDRESS_ZH}（英文：${ADDRESS_EN}）。`,
            `Email：${EMAIL}。網站：${SITE_URL}。`,
          ],
        },
        {
          h: '回報漏洞',
          p: [
            `付費產品、官網或其他問題，請寄信到 ${EMAIL}，由專人閱讀與回覆。開源核心的漏洞也可以在 GitHub 上私下回報。`,
            `聯絡方式列在 ${SECURITY_TXT}，協調揭露政策在 ${CVD_POLICY}。`,
          ],
        },
        {
          h: '產品與版本',
          p: [
            '付費產品是 Vettalon 桌面 App（Apple Silicon Mac、Windows、Linux），用 Pro 或 Team 授權金鑰啟用。目前版本號顯示在 App 側欄底部；各平台安裝檔與 SHA-256 列在下載頁。',
          ],
          link: { page: 'download', label: '前往下載頁' },
        },
        {
          h: '支援期',
          p: [
            `每一筆購買都有自己的支援期：從購買日起，至少到第 ${P.supportYears} 年同一個月的月底。2026 年 10 月 20 日購買，至少到 2031 年 10 月底；2027 年 3 月 1 日購買，至少到 2032 年 3 月底。每個版本自第一次發布起也至少支援 ${P.supportYears} 年，兩者以較晚的日期為準。`,
            '支援期內安全更新一律免費，不需要 Update Plan。Update Plan 只涵蓋新功能與新的主要版本。如果較新的版本要付費才能取得，我們會為你不必付費就能使用的最新版本另外發布免費安全修補。',
            '桌面 App 0.4.0 起，「設定 → 關於 Vettalon」會依授權金鑰的發放日顯示你的支援期結束年月，結束後也會在同一處標示。完整條款見服務條款第 5 條。',
          ],
          link: { page: 'terms', label: '查看服務條款' },
        },
        {
          h: '安全更新怎麼送到',
          p: [
            'Desktop 0.8.1 的自動更新檢查預設關閉，只有在你明確啟用自動檢查或主動要求手動檢查時，App 才會檢查更新。離線／氣隙模式不會發出任何對外更新檢查請求。更新包通過 Minisign 簽章驗證後，安裝前會先問你。選「稍後」可以延後安裝。macOS 與 Windows 支援 App 內更新。',
            'Desktop 0.8.1 起停止發行 AppImage。原本使用 AppImage 或 Debian／Ubuntu .deb 版的使用者，請從下載頁取得新版 .deb，再透過系統套件管理員安裝。技術上可行時，安全更新會和功能更新分開發布。',
            '安裝一律要你確認，延後安裝期間已修補的漏洞仍會留在你的電腦上，請盡快安裝安全更新。',
          ],
        },
        {
          h: '用途與資料去向',
          p: [
            'Vettalon 用來審查你擁有或已取得授權測試的原始碼，找出可能的安全弱點，產生給人判斷的報告。AI 與靜態分析都可能漏報或誤報，結果需要人工確認。',
            'App 在你的電腦上執行，不回傳遙測。會連網的情況有：向 Polar Software, Inc.（Polar）進行啟用授權與之後每 30 天一次的授權驗證、你設定的雲端模型供應商（深掃會送出選取的程式碼與上下文）、更新檢查與下載，以及供應鏈獵捕查詢套件登錄處與 OSV。',
            '使用雲端模型前，請先確認供應商的資料政策；機密專案可以改用本機模型。報告與 SARIF 寫出前會遮蔽偵測到的秘密。',
          ],
        },
        {
          h: '停用與移除資料',
          p: [
            '換電腦或不再使用時，先到「設定 → 授權」按「停用本機授權」釋出裝置名額，再移除 App。',
            '授權快取、裝置 ID、模型設定與儲存的掃描報告放在使用者目錄下的 .vettalon 資料夾（macOS 與 Linux 是 ~/.vettalon，Windows 是 %USERPROFILE%\\.vettalon），刪除這個資料夾就會清除。匯出的報告存在你選的位置，請另外刪除。',
          ],
        },
      ],
    },
  },

  en: {
    effective: 'Effective date',
    back: 'Back to home',
    terms: {
      title: 'Terms of Service',
      metaDescription: `Terms of Service for Vettalon paid products, provided by ${LEGAL_NAME_EN}.`,
      sections: [
        {
          h: '1. Scope and provider',
          p: [
            `These terms govern your purchase and use of the Vettalon website, Vettalon Pro and Vettalon Team (together, the "Paid Products"). The Paid Products are provided by ${LEGAL_NAME_EN} (${LEGAL_NAME_ZH}, Taiwan Business Tax ID: ${TAX_ID}, "we", "us"), a company incorporated in Taiwan.`,
            `Address: ${ADDRESS_EN}. Contact: ${EMAIL}. By buying or using a Paid Product you agree to these terms. If you buy on behalf of a company or organisation, you confirm you are authorised to accept these terms for it.`,
          ],
        },
        {
          h: '2. Open-source core',
          p: [
            'The vettalon open-source core (the command-line auditor) is licensed under the Apache License 2.0, and that license governs its use. The payment, license-key and refund sections of these terms apply only to the Paid Products.',
          ],
        },
        {
          h: '3. Orders and payment',
          p: [
            'Online orders for the Paid Products are processed by our authorised online reseller, Polar Software, Inc. (Polar), which acts as the Merchant of Record for the transaction. Polar Software, Inc. collects payment, issues your receipt, and calculates and remits sales tax or VAT for your location. Polar Software, Inc. is named on the checkout page and on your receipt, and Polar’s Checkout Buyer Terms (`https://polar.sh/legal/buyer-terms`) also apply to your payment.',
            'Prices on this site are in US dollars and exclude tax. Businesses and government agencies in Taiwan can request a quote in New Taiwan dollars; the individual quote then applies.',
          ],
        },
        {
          h: '4. License',
          p: [
            `Vettalon Pro: a one-time payment gives one named user a perpetual license to install the product on up to ${P.proDevices} of their own devices. Feature updates and new major versions released within ${P.updateMonths} months of purchase are included. After that, you can renew the Update Plan for ${P.proRenewal} per year to keep receiving feature updates and new major versions. If you don't renew, you can keep using the versions you already have, forever, and security updates stay free as described in section 5.`,
            `Vettalon Team: an annual subscription for up to ${P.teamSeats} named users within one organisation, including all versions and updates (security updates included) and priority email support during the term. If the subscription expires without renewal, the Team license ends.`,
            'Your license key and download link are emailed to the address you used at checkout once payment completes.',
            'You may not resell, rent or distribute license keys, let more users or devices use the product than your license allows, or circumvent license checks. We retain all copyright and other intellectual property in the Paid Products; any right not expressly granted here is reserved.',
          ],
        },
        {
          h: '5. Support period and security updates',
          p: [
            `Every purchase of a Paid Product has its own support period: from the purchase date until at least the end of the same calendar month ${P.supportYears} years later. For example, a purchase on 20 October 2026 is supported until at least 31 October 2031. The purchase date is the date your order was paid (UTC). From desktop app 0.4.0, Settings > About Vettalon shows the month and year your support period ends; it counts from the date your license key was issued, and if it shows a later month than this rule, the later month applies.`,
            'During the support period we handle vulnerabilities in the Paid Products and provide security updates free of charge. Security updates are not part of the Update Plan: they never require a renewal and do not stop when an Update Plan lapses. Where technically feasible, security updates are released separately from feature updates.',
            `Each version is also supported for at least ${P.supportYears} years from its first release. If that gives the version you use a later end date, the later date applies.`,
            'If you can upgrade to the latest version free of charge, we may fix vulnerabilities in the latest version only, and you get the fix by upgrading. If a newer version requires an Update Plan or another payment, we release free security fixes for the latest version you can use without paying, for as long as your support period runs. We never require a paid upgrade to receive a security fix.',
            "Security updates are delivered through the app's built-in updater, which checks the update signature and asks before installing, and through the download page on this website. After the support period ends the app keeps working, but security updates are no longer guaranteed. The support period does not extend a Team subscription.",
          ],
          link: { page: 'support', label: 'Read about support and security updates' },
        },
        {
          h: '6. Lawful use',
          p: [
            'Use Vettalon only on code and systems you own or are explicitly authorised to test.',
            "Supply-chain hunting reviews the public source of published third-party packages. Vettalon only produces disclosure drafts and never sends them automatically. Whether and where to send a disclosure is your decision, and you are responsible for following each project's disclosure policy and applicable law.",
            "You may not use Vettalon to gain unauthorised access to anyone's systems or data, or for any unlawful purpose. Sandbox PoCs run in an isolated container on your own machine and must not be repurposed against third-party systems.",
            'Custom Policy-as-Code allowlists (`vettalon.policy.toml`), Verified-Only Gate (`vettalon.gate/1`) policies, CI gate threshold adjustments, and CI break-glass overrides are approved and configured solely by you or your organisation at your own risk and responsibility.',
          ],
        },
        {
          h: '7. Third-party AI models',
          p: [
            "AI review uses the model-provider account or API key you configure (for example Anthropic, OpenAI or Google), or a model running locally on your machine. Your relationship with, and any charges from, a model provider are governed by that provider's terms. Code snippets go straight from your machine to the provider you choose; we never receive them.",
          ],
        },
        {
          h: '8. Nature of results and disclaimer',
          p: [
            "AI and static analysis can miss issues and can report false positives. Vettalon's reports support human judgement. They do not guarantee that code is free of vulnerabilities and do not replace a qualified security professional.",
            'Vettalon software, reports, SARIF exports, Verified-Only Gate (`vettalon.gate/1`) outputs, audit-supporting technical evidence, and control mapping labels referencing ISO/IEC 27001, SOC 2, or the EU AI Act are provided for internal governance and audit preparation only. They do not constitute regulatory certification, CE conformity assessment, third-party attestation, or legal advice, and do not guarantee zero false positives or zero false negatives (unverified findings are not equivalent to safe code).',
            'To the extent permitted by law, the Paid Products are provided "as is", without any express or implied warranty, including merchantability or fitness for a particular purpose.',
          ],
        },
        {
          h: '9. Limitation of liability',
          p: [
            'To the maximum extent permitted by law, our total liability to you is limited to the amount you actually paid for the relevant Paid Product in the 12 months before the event giving rise to the claim. We are not liable for indirect, incidental or consequential damages, including lost profits or lost data.',
            'Nothing in these terms excludes consumer rights that cannot be excluded under applicable law.',
          ],
        },
        {
          h: '10. Refunds',
          p: [`Refunds follow our Refund Policy: you can get a full refund within ${P.refundDays} days of your first purchase or of any renewal charge.`],
          link: { page: 'refund', label: 'Read the Refund Policy' },
        },
        {
          h: '11. Changes',
          p: [
            'We may update these terms. The updated version will be posted on this page with a new effective date, and material changes will be announced at least 14 days before they take effect. Later changes will never reduce the scope of a license you have already bought or shorten the support period you were given at purchase.',
          ],
        },
        {
          h: '12. Governing law and jurisdiction',
          p: [
            'These terms are governed by the laws of the Republic of China (Taiwan). The Taiwan Kaohsiung District Court has jurisdiction as the court of first instance, without affecting any right a consumer has under applicable law to bring proceedings in their home courts.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      metaDescription: `How Vettalon handles your data: the product runs locally and never sends us your code; purchase data is handled by our reseller. Provided by ${LEGAL_NAME_EN}.`,
      sections: [
        {
          h: '1. Who is responsible',
          p: [`${LEGAL_NAME_EN} (${LEGAL_NAME_ZH}, Taiwan Business Tax ID: ${TAX_ID}) is responsible for the personal data described in this policy. Address: ${ADDRESS_EN}. Contact: ${EMAIL}.`],
        },
        {
          h: '2. The Vettalon product',
          p: [
            "Vettalon runs on your computer and sends no usage statistics or telemetry by default; your code and scan reports stay on your machine and are never sent to us. Commands that deterministically run 100% offline with zero LLM calls and zero source-code transmission by default include `toolchain audit`, `toolchain pin`, `deps-check` in default offline mode, single-repo `vettalon.policy.toml` checks, and `VerifiedGate` (Verified-Only gate, `vettalon.gate/1`). The Docker sandbox's isolated container execution phase itself also runs without network access once required container images and dependencies are prepared locally beforehand (exceptions: Node targets may contact npm during dependency preparation, and optional verification flows combined with scanning may first send selected code and context to user-configured models).",
            'Starting with CLI `v0.11+`, `deps-check --online` and `toolchain audit --online` (rules `DC004`, `DC005`, and `MC008`) make network requests only when you explicitly pass the opt-in `--online` flag, connecting directly to public package registries (`registry.npmjs.org`, `pypi.org`, `crates.io`) and `api.osv.dev` with public package names and versions only (never source code contents), while excluding private registries and excluded scopes identifiable from your configuration.',
            "When you enable optional BYOK (bring-your-own-key) AI review, code snippets go straight from your machine to the HTTPS LLM endpoint you configure (for example Anthropic, OpenAI, or Google), under that provider's privacy policy and terms. If every model you configure runs locally (for example Ollama), your code never leaves your machine.",
            "If you explicitly opt in to the optional `--rank jev` module-ranking feature (disabled by default), the CLI sends only structural metadata (such as module paths, file sizes, entry points and git activity, never source code contents) to the Jev API endpoint operated by TypeSafe AI, Inc. (default `https://api.typesafe.ai`). That processing is governed by TypeSafe AI, Inc.'s privacy policy and legal terms (available on `https://typesafe.ai`). No request is made to this endpoint unless you opt in.",
            'When you explicitly run `mal-index update`, the CLI downloads public OSV malicious-package archives (`osv-vulnerabilities.storage.googleapis.com/<ecosystem>/all.zip`) by default to refresh the local index without uploading source code or private project data; passing `--from-file` updates the index completely offline from a local file.',
            'When you explicitly run `hunt` (supply-chain hunting), the CLI connects to public package registries (`crates.io`, `registry.npmjs.org`, `pypi.org`, `proxy.golang.org`) and the OSV vulnerability database (`api.osv.dev`) to query and fetch public dependency source code; during deep review, it also sends that third-party package source code and context to the AI model you configure (unlike `--online`, `hunt` does not carry a private-scope exclusion guarantee).',
            'Automatic update checks are off by default in Desktop 0.8.1. On platforms supporting in-app updates, the app checks for updates over HTTPS via the pinned GitHub Releases endpoint (`https://github.com/zhixuli0406/vettalon-releases/releases/latest/download/latest.json`) only if you explicitly enable automatic checks or request a manual check. In offline or air-gapped mode, the app makes no outbound update checks. After downloading an update package from `release-assets.githubusercontent.com`, Minisign verifies the downloaded update package and its signed version. This process sends no telemetry or automatic crash uploads and always asks before installation.',
          ],
        },
        {
          h: '3. Purchases and licensing',
          p: [
            "Online checkout, payment processing, invoicing, and applicable sales tax or VAT collection for paid Vettalon plans (such as Pro and Team commercial licences) are handled by our Merchant of Record and authorised online reseller, Polar Software, Inc. (Polar). Payment details and billing records submitted at checkout are collected and processed directly by Polar and are subject to Polar's Checkout Buyer Terms (`https://polar.sh/legal/buyer-terms`) and Privacy Policy (`https://polar.sh/legal/privacy`). Dudu Technology Ltd. does not receive or store your full payment card details and receives only the order information necessary for licence fulfilment, support, and accounting (such as purchaser name, email address, order ID, and licence status).",
            "When you activate a license, the app sends the license key, organization ID, device identifier, a `label` field containing operating system information, and app version to Polar's activation endpoint (`https://api.polar.sh/v1/customer-portal/license-keys/activate`) to verify that the license is valid and check active device counts. For periodic validation every 30 days (`validate`) and user-initiated deactivation (`deactivate`), the app sends the license key, organization ID, and activation ID. The device identifier is a one-way SHA-256 hash of the operating system's computer identifier under a product-specific prefix; it cannot be turned back into that identifier or any hardware detail, and it contains none of your code or file contents. Where no computer identifier can be read, a value generated randomly at install time is used instead.",
            'Local license caches (such as `~/.vettalon/license.json`), device identifiers, and settings are stored under `~/.vettalon` (`%USERPROFILE%\\.vettalon` on Windows). These local state files are never uploaded to our servers and can be removed by deleting the `~/.vettalon` folder.',
          ],
        },
        {
          h: '4. This website',
          p: [
            'This website does not use cookies, loads no cross-site advertising trackers, and self-hosts all fonts (zero external font CDNs). To understand page visits and improve site content, we use privacy-friendly, cookieless web analytics (Plausible Analytics, EU processor, endpoint `plausible.io`), which records only aggregated, non-personal metrics (such as page URL, referrer, device type and country) without building personal profiles or tracking you across sites.',
            'On technical blog pages (`/blog/` and `/en/blog/`), our same-origin static script `/assets/js/blog-metrics.js` runs strictly in memory (zero cookies, zero `localStorage`, zero `sessionStorage`) and reports cookieless, aggregated reading-depth and dwell-time events (`blog_read_50`, `blog_read_90`, `blog_engaged_2m`) and article CTA clicks (`blog_cta_click`) via Plausible Analytics without cross-site tracking or advertising cookies, alongside anonymous on-site interaction events (such as CLI command copies, badge copies, and edition/outbound link clicks). Our hosting provider (Google Cloud) keeps standard server access logs for security and troubleshooting, normally for no longer than 30 days.',
          ],
        },
        {
          h: '5. Emails',
          p: ['When you email us, we keep your message and email address to reply and to support you afterwards.'],
        },
        {
          h: '6. Retention',
          p: [
            "Order and accounting records are kept for the periods required by Taiwan law, including the Business Entity Accounting Act (at least 5 years for accounting vouchers). Support emails are kept for up to 2 years after the issue is resolved. Website access logs follow our hosting provider's settings, normally no longer than 30 days.",
          ],
        },
        {
          h: '7. Sharing and international transfers',
          p: [
            'We do not sell personal data. Your data is processed by service providers, such as our Merchant of Record Polar Software, Inc. (Polar), hosting provider and email provider, only as needed to provide the service, and may be disclosed to authorities where the law requires it.',
            'These providers may process data outside Taiwan. We choose providers with appropriate data-protection safeguards.',
          ],
        },
        {
          h: '8. Your rights',
          p: [
            "Under Article 3 of Taiwan's Personal Data Protection Act you may ask to access, review or obtain a copy of your personal data, supplement or correct it, have us stop collecting, processing or using it, and delete it.",
            'If you are in the EU or UK, you also have your GDPR rights, including data portability and the right to object, and you may complain to your local data-protection authority.',
            `To exercise these rights, email ${EMAIL}. We reply within 30 days. Accounting records still within their legal retention period cannot be deleted.`,
          ],
        },
        {
          h: '9. Changes',
          p: ['If we change this policy, we will post the update here with a new effective date. Material changes to how we use data will also be emailed to existing customers.'],
        },
      ],
    },
    refund: {
      title: 'Refund Policy',
      metaDescription: `Full refund within ${P.refundDays} days for Vettalon Pro and Team, on first purchase and on every renewal.`,
      sections: [
        {
          h: `${P.refundDays}-day full refund`,
          p: [
            `You can get a full refund on a first purchase of Vettalon Pro or Vettalon Team within ${P.refundDays} days of payment. No reason needed.`,
            `Pro Update Plan renewals and Team annual renewals can also be fully refunded within ${P.refundDays} days of each charge.`,
          ],
        },
        {
          h: 'How to request',
          p: [
            `Email ${EMAIL} with your order number or the email address you used at checkout. We normally process requests within 2 business days.`,
            'Refunds are returned to your original payment method by our Merchant of Record, Polar Software, Inc. (Polar). How long it takes to appear depends on your bank or payment method, usually 5 to 10 business days.',
          ],
        },
        {
          h: 'After a refund',
          p: ['Once refunded, the matching license key is deactivated; please remove the paid version. The open-source core is unaffected and remains available under Apache 2.0.'],
        },
        {
          h: `After ${P.refundDays} days`,
          p: [
            `As a rule we don't refund after ${P.refundDays} days. If a Paid Product has a serious defect that stops you using it and we fail to fix it within a reasonable time, email us anyway and we will handle a refund case by case.`,
          ],
        },
        {
          h: 'Cancelling auto-renewal',
          p: ['You can cancel auto-renewal for Team and for the Pro Update Plan at any time. You keep access until the end of the current period. Cancelling the Update Plan does not affect security updates.'],
        },
        {
          h: 'Statutory rights',
          p: ['This policy does not affect your rights under the consumer-protection laws where you live.'],
        },
      ],
    },
    support: {
      title: 'Support and security updates',
      metaDescription: `Support period, security-update delivery and the vulnerability contact for Vettalon Pro and Team. Every purchase gets at least ${P.supportYears} years of free security updates, no Update Plan needed.`,
      sections: [
        {
          h: 'Manufacturer and contact',
          p: [
            `Vettalon Pro and Vettalon Team are developed and provided by ${LEGAL_NAME_EN} (${LEGAL_NAME_ZH}), a company incorporated in Taiwan, Unified Business Number ${TAX_ID}; online paid orders, receipts, applicable taxes, and license-key fulfilment are handled by our Merchant of Record, Polar Software, Inc. (Polar).`,
            `Postal address: ${ADDRESS_EN} (${ADDRESS_ZH}).`,
            `Email: ${EMAIL}. Website: ${SITE_URL}.`,
          ],
        },
        {
          h: 'Reporting a vulnerability',
          p: [
            `For the paid products, this website or anything else, email ${EMAIL}; a person reads and answers reports. Vulnerabilities in the open-source core can also be reported privately on GitHub.`,
            `Contacts are listed at ${SECURITY_TXT} and the coordinated disclosure policy is at ${CVD_POLICY}.`,
          ],
        },
        {
          h: 'Product and version',
          p: [
            'The paid product is the Vettalon desktop app (Apple Silicon Macs, Windows, Linux), activated with a Pro or Team license key. The running version is shown at the bottom of the app sidebar; installers and SHA-256 checksums for each platform are on the download page.',
          ],
          link: { page: 'download', label: 'Go to the download page' },
        },
        {
          h: 'Support period',
          p: [
            `Every purchase has its own support period: from the purchase date until at least the end of the same calendar month ${P.supportYears} years later. A purchase on 20 October 2026 is covered until at least the end of October 2031; a purchase on 1 March 2027 until at least the end of March 2032. Each version is also supported for at least ${P.supportYears} years from its first release, and the later of the two dates applies.`,
            'Security updates are free throughout the support period and never need the Update Plan. The Update Plan covers new features and new major versions only. If a newer version requires payment, we release free security fixes for the latest version you can use without paying.',
            'From desktop app 0.4.0, Settings > About Vettalon shows the month and year your support period ends, based on the date your license key was issued, and marks it once it has passed. The full terms are in section 5 of the Terms of Service.',
          ],
          link: { page: 'terms', label: 'Read the Terms of Service' },
        },
        {
          h: 'How security updates reach you',
          p: [
            'Automatic update checks are off by default in Desktop 0.8.1. The app checks for updates only if you explicitly enable automatic checks or request a manual check. In offline or air-gapped mode, the app makes no outbound update checks. Once an update passes its Minisign signature check, the app asks before installing it. Choose Later to postpone. In-app updates work on macOS and Windows.',
            'AppImage was discontinued in Desktop 0.8.1. If you use an older AppImage or a Debian/Ubuntu .deb package, download the new .deb from the download page and install it through your system package manager. Where technically feasible, security updates are released separately from feature updates.',
            'Installation always waits for your confirmation. While you postpone it, the fixed vulnerability stays on your computer, so install security updates promptly.',
          ],
        },
        {
          h: 'Intended use and where data goes',
          p: [
            'Vettalon reviews source code you own or are authorised to test, looks for possible security weaknesses and produces reports for people to judge. AI and static analysis can miss issues or raise false positives, so results need human review.',
            'The app runs on your computer and sends no telemetry. It goes online only for license activation and the license check every 30 days via Polar Software, Inc. (Polar), the cloud model providers you configure (deep review sends selected code and context), update checks and downloads, and supply-chain hunting queries to package registries and OSV.',
            'Check a cloud provider\'s data policy before using it; for confidential projects you can use a local model instead. Detected secrets are redacted before any report or SARIF file is written.',
          ],
        },
        {
          h: 'Deactivating and removing data',
          p: [
            'Before moving to another computer or uninstalling, open Settings > License and choose Deactivate this computer to free the device slot, then remove the app.',
            'The license cache, device ID, model settings and saved scan reports live in the .vettalon folder in your home directory (~/.vettalon on macOS and Linux, %USERPROFILE%\\.vettalon on Windows). Deleting that folder removes them. Exported reports are saved where you chose; delete those separately.',
          ],
        },
      ],
    },
  },
};
