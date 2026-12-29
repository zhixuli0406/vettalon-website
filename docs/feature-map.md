# Vettalon Website Feature Map & Guardrails

本文件彙整 `vettalon-website` 的公開路由地圖、標準驗證指令、預期截圖視口與 Second-Time Rule 紅線護欄，供開發、品保與上線前檢查對照。

## 1. 公開預渲染路由地圖（共 48 頁，繁中為主／英文為輔）

| 路由群組 | 繁體中文路徑 | 英文路徑 | 主要模組與資料來源 | 備註 |
|---|---|---|---|---|
| 首頁 | `/` | `/en/` | `Hero.jsx`, `AuditSimulator.jsx`, `OfflineFlowDiagram.jsx`, `AgentMatrix.jsx`, `PrismView.jsx`, `ReviewDemo.jsx`, `RealSample.jsx`, `Benchmarks.jsx`, `Product.jsx`, `HowItWorks.jsx`, `OpenCoreTable.jsx`, `Editions.jsx`, `Faq.jsx`, `Contact.jsx` | Design System v3（`.theme-vettalon` 黑首屏 `.hero-stage.v3-dot-grid` × 極白內頁、`0px` prism 儀器美學、互動離線審計終端模擬器與可點擊訊號脈衝離線架構圖）；`#editions` 結構與定價文案維持凍結零異動 |
| 規則百科（40 條） | `/rules/` | `/en/rules/` | `RulesPage.jsx`, `src/data/rules.js` (`tc-rules-5` 35 條 + `dc-rules-1` 5 條) | `.subpage-stage` 緊湊黑頭＋純白內頁，支援關鍵字／規則集／嚴重度／Agent 即時篩選與點擊展開觸發／修復詳情，保留 AS-IS 免責聲明；未知子路徑由 `nginx.conf` 回傳真實 404 |
| 離線 Slopsquatting 掃描指南頁 | `/offline-slopsquatting-scanner/` | `/en/offline-slopsquatting-scanner/` | `SlopsquattingScannerPage.jsx`, `src/data/slopsquattingScanner.js` | Direction C 黑首屏 `.hero-stage.v3-dot-grid` × 極白內頁、原生 HTML 對照表、無外依賴離線 vs `--online` 雙層內嵌 SVG、`SoftwareApplication`（`0.19.0`）JSON-LD、雙語可見 FAQ 與 `cta_copy_install`／`cta_github_repo` 埋點；未知子路徑回傳真實 404 |
| 技術文章列表 | `/blog/` | `/en/blog/` | `BlogIndexPage.jsx`, `src/data/blogPosts.js` | `.subpage-stage` 緊湊黑頭＋純白卡片列表，含 Blog + CollectionPage JSON-LD |
| 技術文章詳頁（6 篇） | `/blog/<slug>/` | `/en/blog/<slug>/` | `BlogArticlePage.jsx`, `BlogRichText.jsx`, `src/data/blogPostsSeoGaps.js`, `public/assets/js/blog-metrics.js` | `.subpage-stage` 緊湊黑頭＋65–70ch 純白正文、Sticky TOC、390px 收合目錄、純 React AST 渲染（零 `dangerouslySetInnerHTML`）；未知 slug 回傳真實 404 |
| 桌面 App 下載頁 | `/download/` | `/en/download/` | `DownloadPage.jsx`, `src/downloads.js`, `src/download-copy.js` | `.subpage-stage` 緊湊黑頭＋`0px` 銳角下載卡片、高對比按鈕（`> 7:1` 無 transition 跌落）、明示 Apple Silicon 限定（不支援 Intel Mac）、Team 具名使用者授權與 Apache-2.0 開源 CLI v0.19.0 能力邊界（含部分 Python／JS／TS 來源綁定重現）；外部連結均具 `rel="noopener noreferrer"` |
| 公開證據牆＋8 筆逐案頁 | `/evidence/`, `/evidence/<id>/` | `/en/evidence/`, `/en/evidence/<id>/` | `EvidencePage.jsx`, `src/evidence/cases.js`, `evidence-bundles/` | `.subpage-stage` 緊湊黑頭＋互動實證案例切換器，具雙層 Python + Node 雜湊與內容閘門；詳見 [docs/evidence-wall.md](./evidence-wall.md) |
| 法律與合規頁（4 頁） | `/terms/`, `/privacy/`, `/refund/`, `/support/` | `/en/terms/`, `/en/privacy/`, `/en/refund/`, `/en/support/` | `LegalPage.jsx`, `src/legal.js`, `src/plan.js` | 統編 `94139082`、高雄地院管轄、Policy-as-Code／break-glass 與非 CE 符合性評鑑免責、分路徑揭露（確定離線命令與 Docker 容器執行階段例外、`--online`、`mal-index update`、`hunt`、BYOK／`--rank jev`、Desktop 0.7.0 HTTPS `latest.json` 檢查與 Minisign 更新包驗簽、Polar `activate` 含 `label`／`validate`／`deactivate`、`~/.vettalon` 快取）與 `blog-metrics.js` 揭露 |
| SEO / GEO / 資安端點 | `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/.well-known/security.txt`, `/health` | 同左 | `scripts/prerender.mjs`, `public/.well-known/security.txt`, `nginx.conf` | `/security.txt` 301 導向 `/.well-known/security.txt`；`/security`、`/security/` 301 導向 `/support/`（`/en/security`、`/en/security/` 301 導向 `/en/support/`） |

## 2. 標準驗證指令（16 GB Mac 限併發 2）

### 前置工具、工具來源與可重跑版本需求
- **Node.js**：`>= 22.0.0`（含對應 `npm`；執行 ESLint、Vite Client/SSR 建置、48 頁預渲染、防外洩文字閘門與 `node --test`）
- **Python**：`>= 3.10`（執行 `scripts/package-*-evidence.py` 與 `scripts/validate-*-bundle.py`）
- **視覺 QA 工具套件（選配，非本倉庫內建）**：`run-v3-qa.mjs` 與 `layer_pipeline.mjs` 來自團隊內部 V3 DemoLab 視覺品保工具目錄（獨立於本倉庫維護，執行前須預先安裝 `playwright >= 1.52`、`sharp >= 0.35` 與本機 Google Chrome／Chromium）。重跑時請以環境變數 `QA_TOOL_DIR` 指定該工具目錄、以 `QA_OUT_DIR` 指定截圖與報告輸出目錄，嚴禁於文件、腳本或輸出內寫入任何本機私有絕對路徑。
- **本輪實測環境版本紀錄**：Node.js `v24.15.0`、Python `3.15.2`、Playwright `1.66.1`、`sharp 0.35.6`、Google Chrome `159.0.8154.113`、`run-v3-qa.mjs` SHA-256：`debdcde2d268365f7a144db850bed6bedbb5280522a8e6fb473ba6dbf0ca85ca`。

### 可直接執行的完整驗證命令

```sh
# 1. 全量靜態檢查、證據包驗證、48 頁預渲染、防外洩文字閘門與全部單元／回歸測試
npm_config_maxsockets=2 GOMAXPROCS=2 UV_THREADPOOL_SIZE=2 npm run check

# 2. 驗證桌面 App 下載連結可達與檔案大小一致（加 --sha 可完整校驗 SHA-256）
npm run check:downloads

# 3. 啟動本機預覽伺服器並以單一瀏覽器循序執行 6 路由 × 4 視口（24 項）像素對比／溢位／4K 保護 QA
export QA_TOOL_DIR="${QA_TOOL_DIR:?Set QA_TOOL_DIR to the directory containing run-v3-qa.mjs}"
export QA_OUT_DIR="${QA_OUT_DIR:-./.qa-out}"
export GOMAXPROCS=2
export UV_THREADPOOL_SIZE=2

npx vite preview --host 127.0.0.1 --port 18873 --strictPort &
PREVIEW_PID=$!
trap 'kill "$PREVIEW_PID" 2>/dev/null || true' EXIT INT TERM
for _ in $(seq 1 30); do curl -fsS http://127.0.0.1:18873/ >/dev/null && break; sleep 0.5; done

node "${QA_TOOL_DIR}/run-v3-qa.mjs" \
  --url http://127.0.0.1:18873 \
  --routes /,/en/,/rules/,/evidence/,/blog/,/download/ \
  --max-beat0-kb 800 \
  --out-dir "${QA_OUT_DIR}"
```

## 3. 預期瀏覽器驗收視口與截圖矩陣（6 路由 × 4 視口 = 24 項全過）

每條路由（`/`、`/en/`、`/rules/`、`/evidence/`、`/blog/`、`/download/`）皆須通過以下 4 組自動化視口檢測並產出截圖：

1. `desktop-1610`（`1440×900`）：像素級文字對比（contrast gate PASS）、首屏圖資預算達標（`<= 800 KiB`）、零水平溢位、零外部 Google Fonts、零主控台／頁面錯誤。
2. `desktop-169`（`1366×768`）：同上像素級對比與版面檢核。
3. `mobile`（`390×844`，Touch Emulation）：H1 與主 CTA 完整落於首屏、零水平溢位（`scrollWidth === innerWidth`）、零 4K 光柵圖載入；已測 6 路由 × 4 類互動元素（`<button>`、`a.btn`、`<select>`、`<summary>`，共 106 個目標）達 `>=44×44px` 觸控門檻。
4. `reduced-motion`（`1440×900`，`prefers-reduced-motion: reduce`）：不得殘留 `opacity: 0` 之隱藏內容。

## 4. 紅線護欄與 Second-Time Rule 確定性檢查

以下護欄均已固化於 `tests/hardening.test.mjs`、`tests/wave1-rules.test.mjs`、`tests/blog.test.mjs`、`tests/publication.test.mjs` 與 `scripts/publication-text-gate.mjs`：

- **容器建置完整性（H-04）**：`Dockerfile` 採多階段建置（builder stage 執行 `npm ci`、複製 `docs/feature-map.md` 以滿足發布閘門、並執行 `npm run check`；runtime stage 複製剛產出的 `dist/` 與 Nginx 設定並執行 `nginx -t`），`.dockerignore` 與 `.gcloudignore` 排除 `dist/`、`node_modules/`、`.git/` 與其他內部 `docs/*` 但保留 `!docs/feature-map.md`，且 `.gcloudignore` 必保留 `src/`，杜絕部署過期靜態檔。
- **HTTP 安全標頭、嚴格 CSP 與 `/security/` 301 導向（M-01 / M-02 / M-05 / L3）**：`nginx.conf` 於 `server` 層宣告 `absolute_redirect off;`、`Strict-Transport-Security "max-age=31536000" always;` 與其餘 4 項安全標頭，CSP 嚴格解析後必含 `default-src 'self'`、`script-src 'self' https://plausible.io`、`style-src 'self'`、`base-uri 'self'`、`form-action 'self'`、`object-src 'none'`、`frame-ancestors 'self'`，且全段 CSP 禁止出現 `'unsafe-inline'` 與 `'unsafe-eval'`，亦禁止已廢棄之 `X-XSS-Protection`；`/security`、`/security/` 精準 301 導向 `/support/`（`/en/security`、`/en/security/` 導向 `/en/support/`）且不在 location block 內覆寫 `add_header`，完整繼承 `server` 層安全標頭與 CSP。
- **零 Cookie、零外部字型、顯式統計鎖定與事件語意向後相容（M-03 / M-04 / L2）**：`public/plausible-init.js` 顯式關閉 `{ formSubmissions: false, fileDownloads: false, outboundLinks: false }`；`blog-metrics.js` 純記憶體運作（零 Cookie／`localStorage`／`sessionStorage`）；全站字型由 `/fonts/` 自託管；既有的 6 項一般事件、3 項商業意向事件與 4 項 `/blog/` 事件名稱與觸發彙總語意維持 100% 向後相容，新增轉換埋點使用獨立事件名（`cli_copy_deps_check`、`blog_cli_copy_install`、`simulator_copy_cmd`）不污染既有漏斗；`/privacy/` 如實分列 Desktop 0.7.0 `activate`／`validate`／`deactivate` 傳輸欄位、`--online`、Desktop 自動更新、`~/.vettalon` 快取與文章閱讀事件。
- **剪貼簿降級備援與顯式失敗回饋（P1-1 / M1 / M2）**：全站複製按鈕統一經 `src/utils/copyText.js`（先試原生 Clipboard API，失敗退回 `textarea` + `execCommand('copy')`）；若兩路徑皆失敗，嚴禁顯示「已複製」或觸發複製事件，須顯示明確手動複製提示並自動選取目標指令／規則連結（規則卡於失敗時展開可選取 URL 區塊）；複製與分析診斷告警僅透過 `console.warn` 輸出嚴格白名單錯誤名稱或固定代碼（非白名單一律映射為 `UnknownError`），不直接印出原始例外物件。
- **統一發布防機密與私有路徑外洩閘門（M3）**：`scripts/publication-text-gate.mjs` 預設同時掃描 `dist/` 全部公開資產與 `docs/feature-map.md`，統一阻擋私有 sentinel、本機絕對路徑（含 macOS、Linux 外接磁碟與 Windows 磁碟路徑）、私有倉 URL、內部 GCP 專案代號模式、非本專案之內部禁詞及常見金鑰憑證樣式。
- **實證誠實原則**：首屏互動離線審計終端模擬器（`AuditSimulator.jsx`）嚴格對齊 `src/data/rules.js` 現行 `v0.13.0` 規則代碼（`tc-rules-5` + `dc-rules-1`）並標註為互動離線規則演練；`src/data/toolchainDemo.js` 保留未改動的 `v0.10.0` 歷史實跑存證供 OG 腳本與回歸測試使用，嚴禁捏造未實跑輸出。
- **Design System v3 與無障礙護欄**：雙態 Sticky 導覽列（冷曜黑首屏 `.hero-stage`／`.subpage-stage` 滾入純白內頁切換，右側常駐無狀態深／淺模式切換鍵，零 Cookie／`localStorage`），`<meta name="theme-color">` 更新為 `#FFFFFF` / `#090A0D`，全部動態過渡具名屬性（零 `transition: all`）並支援 `prefers-reduced-motion: reduce` 立即靜態完稿。
- **不可逆與商業凍結紅線**：未經主人最終確認，嚴禁改動 `#editions` 方案定價結構、嚴禁執行 `git commit` / `git push` 或線上 Cloud Run 部署。
