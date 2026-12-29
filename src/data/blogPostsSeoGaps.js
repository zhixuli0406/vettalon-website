// Structured bilingual blog articles for SEO Gaps #3 and #5.
// Pre-compiled AST node arrays only: zero runtime markdown parsing, zero raw HTML injection.

const t = (value) => ({ type: 'text', value });
const c = (value) => ({ type: 'code', value });
const s = (valueOrChildren) =>
  Array.isArray(valueOrChildren)
    ? { type: 'strong', children: valueOrChildren }
    : { type: 'strong', value: valueOrChildren };
const link = (href, label, options = {}) => ({
  type: 'link',
  href,
  label,
  ...options,
});

export const SEO_GAP_BLOG_POSTS = [
  {
    slug: 'github-actions-scan-cursor-rules-claude-md-sarif-vettalon',
    publishedAt: '2026-12-28',
    updatedAt: '2026-12-28',
    softwareVersion: '0.15.0',
    category: {
      id: 'ci-cd',
      zh: 'CI/CD 控制面稽核',
      en: 'CI/CD Control-Plane Audit',
    },
    versionBadge: 'CLI v0.15.0 · Action v1.2.0',
    tags: ['tc-rules-5', 'GitHub Actions', 'SARIF 2.1.0', 'Policy-as-Code'],
    ogTags: ['tc-rules-5 (35)', 'SARIF 2.1.0', 'exit 0/1/2'],
    ogCategory: 'CI/CD · CLI v0.15.0',
    zh: {
      title: [
        t('用 GitHub Actions 攔截 '),
        c('.cursor/rules'),
        t(' 與 '),
        c('CLAUDE.md'),
        t(' 規則檔後門：離線稽核＋SARIF 2.1.0 實戰（'),
        c('vettalon-action v1.2.0'),
        t('）'),
      ],
      plainTitle:
        '用 GitHub Actions 攔截 .cursor/rules 與 CLAUDE.md 規則檔後門：離線稽核＋SARIF 2.1.0 實戰（vettalon-action v1.2.0）',
      ogTitle: 'GitHub Actions 離線掃描\n.cursor/rules 與 CLAUDE.md\nSARIF 2.1.0 實戰',
      description:
        '以開源 Rust CLI Vettalon v0.15.0 與 vettalon-action v1.2.0，在 GitHub Actions 以零 LLM 確定性規則離線掃描 7 類 AI 代理控制面、上傳 SARIF 2.1.0，並詳解 exit 0/1/2 契約與外部 Fork PR 邊界。',
      intro: [
        {
          type: 'p',
          nodes: [
            t('團隊開始普及 Cursor、Claude Code、Codex 或 Windsurf 後，Pull Request 裡常會跟著改動 '),
            c('.cursor/rules/*.mdc'),
            t('、'),
            c('CLAUDE.md'),
            t('、'),
            c('AGENTS.md'),
            t('、'),
            c('.claude/settings.json'),
            t(' 或 '),
            c('.mcp.json'),
            t('。傳統 SAST 只盯著 '),
            c('src/'),
            t(' 底下的應用程式碼，很少檢查這些控制 AI 開發代理行為的設定檔與自然語言規則檔。'),
          ],
        },
        {
          type: 'p',
          nodes: [
            t('一旦有人在 PR 裡夾帶了隱藏的零寬字元（Zero-Width／Bidi 雙向覆寫字元）、在規則檔要求代理修改 '),
            c('.claude/settings.json'),
            t(' 或略過核准（'),
            c('ST004'),
            t('），或是把下載執行腳本塞進自動觸發的 hook（'),
            c('ST001'),
            t('＋'),
            c('TC001'),
            t('），光靠人工肉眼滑過 GitHub Diff 很容易漏看。'),
          ],
        },
        {
          type: 'p',
          nodes: [
            t('這篇文章整理怎麼把這類檢查放進 GitHub Actions：以我自己維護的開源工具 '),
            s('Vettalon'),
            t('（Apache-2.0，本文示例基準 '),
            c('v0.15.0'),
            t('，最新正式版已升至 '),
            c('v0.19.0'),
            t('）與官方 Action '),
            s([c('vettalon-action v1.2.0')]),
            t('（浮動標籤 '),
            c('@v1'),
            t(' 後續已同步升至 '),
            c('v1.3.1'),
            t('）為例，在 CI runner 上以零模型呼叫的確定性規則掃描 7 類 AI 代理控制面，並把結果以 SARIF 2.1.0 送進 GitHub Code Scanning，同時把 '),
            c('exit 0 / 1 / 2'),
            t(' 契約與外部 Fork PR 的限制講清楚。'),
          ],
        },
      ],
      sections: [
        {
          id: 'seven-control-planes',
          heading: [t('一、為什麼光掃單一規則檔不夠，需要 7 類控制面一起看')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('不少專案以為只要檢查 '),
                c('.cursor/rules'),
                t(' 有沒有不可見字元就夠了，但實務上一個團隊裡常同時混用多種 AI 開發工具：有人用 Cursor、有人用 Claude Code，也有人開 VS Code Copilot 或 Gemini CLI。'),
              ],
            },
            {
              type: 'p',
              nodes: [
                c('vettalon toolchain audit'),
                t(' 的規則集目前（'),
                c('tc-rules-5'),
                t('）涵蓋 '),
                s('7 類控制面、35 條確定性規則'),
                t('，除了規則檔隱藏字元與控制面改寫，還把相鄰風險一次串起來：'),
              ],
            },
            {
              type: 'ul',
              items: [
                {
                  nodes: [
                    s([t('設定檔與規則檔異常（'), c('ST001'), t('–'), c('ST005'), t('）')]),
                    t('：自動執行 hooks 與 '),
                    c('.vscode/tasks.json'),
                    t(' 的 '),
                    c('folderOpen'),
                    t(' 任務、非 loopback 的 API 端點或 Proxy／憑證 helper 覆寫（例如 '),
                    c('ANTHROPIC_BASE_URL'),
                    t('、'),
                    c('apiKeyHelper'),
                    t('）、停用核准或萬用權限、規則檔試圖要求代理改寫控制面或隱匿操作（'),
                    c('ST004'),
                    t('），以及 '),
                    c('CLAUDE.md'),
                    t(' 寫了口頭禁令卻沒有對應 '),
                    c('permissions.deny'),
                    t(' 的強化提醒（'),
                    c('ST005'),
                    t('，Low）。'),
                  ],
                },
                {
                  nodes: [
                    s([t('惡意載荷與隱藏字元（'), c('TC001'), t('–'), c('TC015'), t('）')]),
                    t('：包含下載後直接交給直譯器執行、編碼混淆字串、外傳端點、持久化設定、憑證與鑰匙圈存取、Zero-Width／Bidi 隱藏字元，以及 '),
                    c('v0.11.0'),
                    t(' 新增的 '),
                    c('TC015'),
                    t('（檢查 Skills／Rules／Hooks 裡的套件安裝與臨時執行器供應鏈風險）。'),
                  ],
                },
                {
                  nodes: [
                    s([
                      t('MCP 啟動器與跨項目能力流（'),
                      c('MC001'),
                      t('–'),
                      c('MC008'),
                      t('、'),
                      c('CF001'),
                      t('–'),
                      c('CF003'),
                      t('、'),
                      c('PN001'),
                      t('–'),
                      c('PN004'),
                      t('）'),
                    ]),
                    t('：偵測未釘選版本的 '),
                    c('npx'),
                    t('／'),
                    c('uvx'),
                    t('／'),
                    c('pipx run'),
                    t(' 啟動器、明文 '),
                    c('http://'),
                    t(' 遠端 MCP、內嵌機密資訊（輸出自動遮蔽片段），以及跨檔案組成的「讀憑證 → 外連網路」能力鏈。'),
                  ],
                },
              ],
            },
            {
              type: 'p',
              nodes: [
                t('這組掃描在預設模式下完全由本機靜態規則驅動，'),
                s('不需要 LLM API Key，也不會把程式碼或設定檔送到外部模型供應商'),
                t('。'),
              ],
            },
          ],
        },
        {
          id: 'minimal-github-actions-workflow',
          heading: [
            t('二、'),
            c('vettalon-action v1.2.0'),
            t(' 的最小 CI 設定（內部上游動作全 40 碼 SHA 釘選）'),
          ],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('在 '),
                c('v1.2.0'),
                t(' 裡，'),
                c('vettalon-action'),
                t(' 正式支援四種模式（'),
                c('scan'),
                t('、'),
                c('toolchain'),
                t('、'),
                c('deps-check'),
                t('、'),
                c('verification-gate'),
                t('），並把內部所有上游 Action 釘選至 40 碼 commit SHA、以最小權限運作。'),
              ],
            },
            {
              type: 'p',
              nodes: [
                t('如果只要先在 PR 檢查專案層的 AI 代理控制面（'),
                c('.cursor/rules'),
                t('、'),
                c('CLAUDE.md'),
                t('、'),
                c('.claude/settings.json'),
                t('、'),
                c('.mcp.json'),
                t(' 等），可直接加一段 workflow：'),
              ],
            },
            {
              type: 'code',
              lang: 'yaml',
              code: `name: AI Agent Control-Plane Audit

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read
  security-events: write

jobs:
  toolchain-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # 如需將本 Action 本身嚴格釘選至 v1.2.0 的 40 碼 commit SHA，可改為 zhixuli0406/vettalon-action@20a54ba4fe2d2af492fef501d7302566194159fa
      - uses: zhixuli0406/vettalon-action@v1
        with:
          mode: toolchain
          toolchain-scope: project
          fail-on: high`,
            },
            {
              type: 'p',
              nodes: [
                t('如果想進一步把倉庫本身的例外清單與門檻版本化管理，可以在專案根目錄加入 '),
                c('v0.13.0'),
                t(' 起支援的單倉 '),
                s([c('vettalon.policy.toml')]),
                t('（'),
                c('schema_version = 1'),
                t('，上限 256 KiB，嚴格拒絕未知欄位並規範化工作根目錄防 symlink 逃逸），再透過 '),
                c('policy: vettalon.policy.toml'),
                t(' 傳給 Action。優先序固定為「內建預設 → 倉庫政策 → 明示 CLI 覆寫」，輸出會保留 canonical '),
                c('policy_digest'),
                t(' 與逐項裁決證據。'),
              ],
            },
            {
              type: 'p',
              nodes: [
                t('在 '),
                c('mode: toolchain'),
                t(' 下，Action 會自動跳過 '),
                c('semgrep'),
                t(' 與 '),
                c('gitleaks'),
                t(' 安裝，直接下載並執行 Vettalon Rust 單一執行檔。'),
              ],
            },
          ],
        },
        {
          id: 'exit-code-contract-sarif',
          heading: [t('三、CI 門檻為什麼要嚴格切分 '), c('exit 0 / 1 / 2'), t('（防誤關警報）')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('很多團隊在 CI 裡整合掃描工具時踩過同一個坑：工具執行到一半發生設定錯誤、解析失敗或被中斷，卻還是把一份不完整的空 SARIF 上傳到 GitHub Code Scanning，導致原本已經亮燈的警報被系統誤判為「已修復」而自動關閉。'),
              ],
            },
            {
              type: 'p',
              nodes: [c('vettalon-action v1.2.0'), t(' 明確落實三段退出碼契約：')],
            },
            {
              type: 'table',
              numericColumns: [0],
              headers: [[t('退出碼')], [t('代表意義')], [t('SARIF 上傳行為')]],
              rows: [
                [[c('0')], [t('稽核完整且未達失敗門檻')], [t('允許依設定上傳 SARIF 2.1.0')]],
                [
                  [c('1')],
                  [t('稽核完整，但命中達門檻之風險項目（例如 '), c('high'), t('）')],
                  [t('上傳 SARIF 2.1.0 並讓步驟失敗')],
                ],
                [
                  [c('2')],
                  [t('稽核不完整、政策設定無效或執行錯誤')],
                  [s('嚴禁上傳 SARIF'), t('，防止不完整結果誤關既有警報')],
                ],
              ],
            },
            {
              type: 'p',
              nodes: [
                t('同時，輸出會保留分母守恆（'),
                c('N = V + U'),
                t('，明確呈現總候選數、通過指定驗證數與未驗證數），避免只報「通過項目」卻隱藏未覆蓋範圍。'),
              ],
            },
          ],
        },
        {
          id: 'operational-boundaries',
          heading: [t('四、上線前必知的 4 個真實邊界與責任切分')],
          blocks: [
            {
              type: 'p',
              nodes: [t('把工具接進 CI 之前，建議先對齊這些明確限制：')],
            },
            {
              type: 'ol',
              items: [
                {
                  nodes: [
                    s('Runner 作業系統限制'),
                    t('：目前預編譯 CLI 與 '),
                    c('vettalon-action v1.2.0'),
                    t(' 僅支援 '),
                    s('Linux 與 macOS runner'),
                    t('，不支援 Windows runner（在 Windows 上會明確拒絕執行，不會靜默放行）。'),
                  ],
                },
                {
                  nodes: [
                    s('「離線規則」與「CI 網路」的區分'),
                    t('：工具鏈規則稽核本身不呼叫 LLM、不需模型金鑰；但整條 GitHub Actions 工作流程中的 '),
                    c('actions/checkout'),
                    t('、下載 Vettalon CLI 執行檔與預設上傳 SARIF 至 GitHub Code Scanning 仍需要網路連線。'),
                  ],
                },
                {
                  nodes: [
                    s('GitHub Code Scanning 與外部 Fork PR 限制'),
                    t('：'),
                    c('fail-on: high'),
                    t(' 只決定這個 CI step 成功或失敗；能不能直接阻擋合併取決於你儲存庫的 Branch Protection 必要狀態檢查。此外，Code Scanning 內聯註記受儲存庫權限與變更行對應限制，公開倉收到外部 Fork PR 時通常沒有 '),
                    c('security-events: write'),
                    t(' 權限，無法保證在 PR 畫面顯示內聯註記。'),
                  ],
                },
                {
                  nodes: [
                    s('實證導向過濾不等於「保證無漏洞」'),
                    t('：靜態規則與實證導向過濾（Evidence-Backed Filtering）提供的是'),
                    s('可稽核佐證技術證據'),
                    t('，無法保證零誤報或零漏報，也不構成任何法規合規認證。若團隊透過 '),
                    c('vettalon.policy.toml'),
                    t(' 自訂 Allowlist 或在 CI 啟用緊急略過（break-glass），對應例外審查與風險承擔仍歸屬團隊自管。'),
                  ],
                },
              ],
            },
            {
              type: 'p',
              nodes: [t('相關資源：')],
            },
            {
              type: 'ul',
              items: [
                {
                  nodes: [
                    t('Vettalon '),
                    c('v0.15.0'),
                    t(' 公開發版（GitHub Release，Apache-2.0）：'),
                    link(
                      'https://github.com/zhixuli0406/vettalon/releases/tag/v0.15.0',
                      'https://github.com/zhixuli0406/vettalon/releases/tag/v0.15.0',
                      { isUrl: true, ctaTarget: 'github' },
                    ),
                  ],
                },
                {
                  nodes: [
                    c('vettalon-action v1.2.0'),
                    t(' 公開發版：'),
                    link(
                      'https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.2.0',
                      'https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.2.0',
                      { isUrl: true, ctaTarget: 'github' },
                    ),
                  ],
                },
                {
                  nodes: [
                    t('Vettalon 官網規則說明與技術部落格：'),
                    link(
                      '/blog/?utm_source=blog&utm_medium=organic&utm_campaign=202612_seo_gap3_ci_rules_sarif&utm_content=zh_footer',
                      'https://vettalon.dudustudio.monster/blog/',
                      { isUrl: true },
                    ),
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    en: {
      title: [
        t('Scanning '),
        c('.cursor/rules'),
        t(' and '),
        c('CLAUDE.md'),
        t(' Backdoors in GitHub Actions with Offline Rules and SARIF 2.1.0 ('),
        c('vettalon-action v1.2.0'),
        t(')'),
      ],
      plainTitle:
        'Scanning .cursor/rules and CLAUDE.md Backdoors in GitHub Actions with Offline Rules and SARIF 2.1.0 (vettalon-action v1.2.0)',
      ogTitle: 'Scan .cursor/rules & CLAUDE.md\nin GitHub Actions with\nOffline Rules & SARIF 2.1.0',
      description:
        'Use open-source Vettalon v0.15.0 and vettalon-action v1.2.0 to audit 7 AI coding agent control planes offline in GitHub Actions, upload SARIF 2.1.0, and enforce the exit 0/1/2 contract.',
      intro: [
        {
          type: 'p',
          nodes: [
            t('As engineering teams adopt Cursor, Claude Code, Codex, and Windsurf, pull requests increasingly modify '),
            c('.cursor/rules/*.mdc'),
            t(', '),
            c('CLAUDE.md'),
            t(', '),
            c('AGENTS.md'),
            t(', '),
            c('.claude/settings.json'),
            t(', and '),
            c('.mcp.json'),
            t('. Traditional SAST scanners focus on application source code under '),
            c('src/'),
            t(' and rarely inspect the control-plane files that steer AI coding agents.'),
          ],
        },
        {
          type: 'p',
          nodes: [
            t('Hidden Unicode zero-width or Bidi override characters inside a rules file, natural-language instructions telling an agent to bypass approvals ('),
            c('ST004'),
            t('), or auto-run hooks executing remote shell commands ('),
            c('ST001'),
            t(' + '),
            c('TC001'),
            t(') are easy to miss during manual PR diff reviews.'),
          ],
        },
        {
          type: 'p',
          nodes: [
            t('This guide shows how to add deterministic, zero-LLM control-plane auditing to GitHub Actions using '),
            s('Vettalon'),
            t(' (an open-source Apache-2.0 Rust CLI; this walkthrough uses '),
            c('v0.15.0'),
            t(' as its baseline, with '),
            c('v0.19.0'),
            t(' now out) and '),
            s([c('vettalon-action v1.2.0')]),
            t(' (floating tag '),
            c('@v1'),
            t(' has since advanced to '),
            c('v1.3.1'),
            t('), while laying out the exact '),
            c('0/1/2'),
            t(' exit-code contract and GitHub Code Scanning boundaries upfront.'),
          ],
        },
      ],
      sections: [
        {
          id: 'seven-control-planes',
          heading: [t('1. Why Scanning Only '), c('.cursor/rules'), t(' Leaves Blind Spots')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('Checking a single rules file for invisible Unicode characters catches one class of prompt-level tampering, but modern repositories rarely use just one AI editor. Developers in the same org mix Cursor, Claude Code, Codex, Windsurf, VS Code (Copilot/Cline), and Gemini CLI.'),
              ],
            },
            {
              type: 'p',
              nodes: [
                t('Vettalon’s '),
                c('tc-rules-5'),
                t(' ruleset audits '),
                s('7 agent control planes with 35 deterministic rules'),
                t(' in one pass:'),
              ],
            },
            {
              type: 'ul',
              items: [
                {
                  nodes: [
                    s([t('Settings & Rules Control-Plane Checks ('), c('ST001'), t('–'), c('ST005'), t(')')]),
                    t(': Auto-run hooks and '),
                    c('.vscode/tasks.json'),
                    t(' '),
                    c('folderOpen'),
                    t(' tasks, non-loopback API endpoint/proxy/TLS/credential-helper overrides ('),
                    c('ANTHROPIC_BASE_URL'),
                    t(', '),
                    c('apiKeyHelper'),
                    t('), disabled sandboxes or blanket permissions, rule instructions attempting to alter control-plane files or hide agent actions ('),
                    c('ST004'),
                    t('), and natural-language prohibitions in '),
                    c('CLAUDE.md'),
                    t(' lacking matching '),
                    c('permissions.deny'),
                    t(' entries ('),
                    c('ST005'),
                    t(', Low).'),
                  ],
                },
                {
                  nodes: [
                    s([t('Payload & Hidden Character Checks ('), c('TC001'), t('–'), c('TC015'), t(')')]),
                    t(': Download-and-execute pipes, obfuscated payloads, exfiltration endpoints, persistence, credential access, zero-width / Bidi characters, and '),
                    c('TC015'),
                    t(' (supply-chain checks on package installs and ephemeral runners embedded inside Skills, Rules, or Hooks).'),
                  ],
                },
                {
                  nodes: [
                    s([
                      t('MCP Launchers, Capability Pinning & Cross-File Flows ('),
                      c('MC001'),
                      t('–'),
                      c('MC008'),
                      t(', '),
                      c('PN001'),
                      t('–'),
                      c('PN004'),
                      t(', '),
                      c('CF001'),
                      t('–'),
                      c('CF003'),
                      t(')'),
                    ]),
                    t(': Unpinned '),
                    c('npx'),
                    t(' / '),
                    c('uvx'),
                    t(' / '),
                    c('pipx run'),
                    t(' launchers, plaintext '),
                    c('http://'),
                    t(' MCP endpoints, redacted inline secrets, and cross-file capability chains (such as credential read paired with outbound egress).'),
                  ],
                },
              ],
            },
            {
              type: 'p',
              nodes: [
                t('In default mode, these checks run locally with '),
                s('zero LLM calls, zero API keys, and zero source or config uploads'),
                t('.'),
              ],
            },
          ],
        },
        {
          id: 'minimal-github-actions-workflow',
          heading: [t('2. Minimal GitHub Actions Workflow ('), c('vettalon-action v1.2.0'), t(')')],
          blocks: [
            {
              type: 'p',
              nodes: [
                c('vettalon-action v1.2.0'),
                t(' (commit '),
                c('20a54ba4fe2d2af492fef501d7302566194159fa'),
                t('; floating tag '),
                c('@v1'),
                t(' has since updated to '),
                c('v1.3.1'),
                t(') supports four modes ('),
                c('scan'),
                t(', '),
                c('toolchain'),
                t(', '),
                c('deps-check'),
                t(', and '),
                c('verification-gate'),
                t('), pins all upstream actions to full 40-character commit SHAs, and automatically skips '),
                c('semgrep'),
                t('/'),
                c('gitleaks'),
                t(' installation when running '),
                c('mode: toolchain'),
                t('.'),
              ],
            },
            {
              type: 'code',
              lang: 'yaml',
              code: `name: AI Agent Control-Plane Audit

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read
  security-events: write

jobs:
  toolchain-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # For strict 40-char commit SHA pinning to v1.2.0, use zhixuli0406/vettalon-action@20a54ba4fe2d2af492fef501d7302566194159fa
      - uses: zhixuli0406/vettalon-action@v1
        with:
          mode: toolchain
          toolchain-scope: project
          fail-on: high`,
            },
            {
              type: 'p',
              nodes: [
                t('For versioned team baselines, Vettalon '),
                c('v0.13.0+'),
                t(' supports single-repo Policy-as-Code via '),
                s([c('vettalon.policy.toml')]),
                t(' ('),
                c('schema_version = 1'),
                t(', 256 KiB cap, strict unknown-field rejection, canonical workspace-root validation against symlink escapes). Pass '),
                c('policy: vettalon.policy.toml'),
                t(' to the action. Precedence is fixed ('),
                c('built-in defaults -> repo policy -> explicit CLI overrides'),
                t('), recording a canonical '),
                c('policy_digest'),
                t(' alongside per-finding verdict evidence.'),
              ],
            },
          ],
        },
        {
          id: 'exit-code-contract-sarif',
          heading: [t('3. Why '), c('exit 0 / 1 / 2'), t(' Separation Matters for SARIF Uploads')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('A subtle CI hazard happens when a scanner aborts mid-run or fails on a malformed policy yet still uploads an empty or partial SARIF file. GitHub Code Scanning can interpret missing findings in a partial upload as fixed alerts and silently close them.'),
              ],
            },
            {
              type: 'p',
              nodes: [c('vettalon-action v1.2.0'), t(' enforces a strict exit-code contract:')],
            },
            {
              type: 'table',
              numericColumns: [0],
              headers: [[t('Exit Code')], [t('Meaning')], [t('SARIF Upload Behavior')]],
              rows: [
                [[c('0')], [t('Complete audit, no findings at or above threshold')], [t('Uploads SARIF 2.1.0 as configured')]],
                [
                  [c('1')],
                  [t('Complete audit, findings at or above threshold (e.g., '), c('high'), t(')')],
                  [t('Uploads SARIF 2.1.0 and fails the job step')],
                ],
                [
                  [c('2')],
                  [t('Incomplete audit, invalid policy, or runtime error')],
                  [s('Strictly blocks SARIF upload'), t(' to prevent false alert dismissal')],
                ],
              ],
            },
            {
              type: 'p',
              nodes: [
                t('Public outputs also preserve denominator conservation ('),
                c('N = V + U'),
                t(': total candidates split transparently into verified vs. unverified counts).'),
              ],
            },
          ],
        },
        {
          id: 'operational-boundaries',
          heading: [t('4. Explicit Operational Boundaries Before You Roll Out')],
          blocks: [
            {
              type: 'ol',
              items: [
                {
                  nodes: [
                    s('Linux & macOS Runners Only'),
                    t(': Prebuilt CLI binaries and '),
                    c('vettalon-action v1.2.0'),
                    t(' support Linux and macOS only. Windows runners are explicitly rejected rather than silently passing.'),
                  ],
                },
                {
                  nodes: [
                    s('Offline Rule Evaluation vs. CI Network Access'),
                    t(': Rule evaluation itself makes zero LLM calls and requires no model keys. However, '),
                    c('actions/checkout'),
                    t(', downloading the CLI binary, and uploading SARIF to GitHub Code Scanning still require runner network access.'),
                  ],
                },
                {
                  nodes: [
                    s('Branch Protection & External Fork PRs'),
                    t(': '),
                    c('fail-on: high'),
                    t(' controls the job step outcome; blocking merges requires configuring the check under your branch protection rules. On public repos, external fork PRs typically lack '),
                    c('security-events: write'),
                    t(' permission, so inline Code Scanning annotations are not guaranteed on fork PRs.'),
                  ],
                },
                {
                  nodes: [
                    s('Evidence-Backed Filtering, Not a Zero-Bug Guarantee'),
                    t(': Vettalon provides '),
                    s('Evidence-Backed Filtering'),
                    t(' and '),
                    s('Audit-Supporting Technical Evidence'),
                    t('. It does not guarantee zero false positives, zero false negatives, bug-free repositories, or formal compliance certification. Custom allowlists in '),
                    c('vettalon.policy.toml'),
                    t(' and any CI break-glass overrides remain the repository owner’s governance responsibility.'),
                  ],
                },
              ],
            },
            {
              type: 'p',
              nodes: [t('Links:')],
            },
            {
              type: 'ul',
              items: [
                {
                  nodes: [
                    t('Vettalon '),
                    c('v0.15.0'),
                    t(' Release (Apache-2.0): '),
                    link(
                      'https://github.com/zhixuli0406/vettalon/releases/tag/v0.15.0',
                      'https://github.com/zhixuli0406/vettalon/releases/tag/v0.15.0',
                      { isUrl: true, ctaTarget: 'github' },
                    ),
                  ],
                },
                {
                  nodes: [
                    c('vettalon-action v1.2.0'),
                    t(' Release: '),
                    link(
                      'https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.2.0',
                      'https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.2.0',
                      { isUrl: true, ctaTarget: 'github' },
                    ),
                  ],
                },
                {
                  nodes: [
                    t('Vettalon Blog & Documentation: '),
                    link(
                      '/en/blog/?utm_source=blog&utm_medium=organic&utm_campaign=202612_seo_gap3_ci_rules_sarif&utm_content=en_footer',
                      'https://vettalon.dudustudio.monster/en/blog/',
                      { isUrl: true },
                    ),
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: 'zero-llm-offline-ai-coding-agent-security-scanner-vettalon',
    publishedAt: '2026-12-28',
    updatedAt: '2026-12-28',
    softwareVersion: '0.15.0',
    category: {
      id: 'architecture',
      zh: '離線架構設計',
      en: 'Offline Architecture',
    },
    versionBadge: 'CLI v0.15.0 · Zero-LLM',
    tags: ['tc-rules-5', 'dc-rules-1', 'Offline-First', 'AST Slicing'],
    ogTags: ['Zero-LLM', 'tc-rules-5 (35)', 'AST Slicing'],
    ogCategory: 'OFFLINE ARCHITECTURE · CLI v0.15.0',
    zh: {
      title: [
        t('掃描 AI 開發工具的設定檔與依賴，為什麼預設不該呼叫 LLM？一份離線確定性設計筆記（'),
        c('Vettalon v0.15.0'),
        t('）'),
      ],
      plainTitle:
        '掃描 AI 開發工具的設定檔與依賴，為什麼預設不該呼叫 LLM？一份離線確定性設計筆記（Vettalon v0.15.0）',
      ogTitle: '掃描 AI 開發工具設定檔\n為什麼預設不該呼叫 LLM？\n離線確定性設計筆記',
      description:
        '解析 Vettalon CLI v0.15.0 將 7 類 AI 代理控制面稽核、能力釘選、deps-check 與選配 TS/JS AST 切片設計為預設 100% 本機離線零 LLM 的架構原因、網路邊界與真實取捨。',
      intro: [
        {
          type: 'p',
          nodes: [
            t('許多團隊在導入 AI 輔助開發後，第一個卡住資安審查的問題很現實：如果要檢查專案裡的 '),
            c('.claude/settings.json'),
            t('、'),
            c('.cursor/rules'),
            t('、'),
            c('.mcp.json'),
            t(' 或程式碼片段，但掃描工具本身又要求把檔案內容上傳到外部雲端 API 或呼叫另一個 LLM 來當裁判，等於為了防外洩先製造了一條新的外傳路徑。'),
          ],
        },
        {
          type: 'p',
          nodes: [
            t('除了資料外傳顧慮之外，用 LLM 當主力掃描引擎在工程實務上還有三個硬傷：同一份專案跑兩次可能給出不同結果、每次 CI 都在燒 Token 成本，以及 Prompt Injection 風險本身就可能反過來影響模型裁判的判斷。在我們公開的 SastBench C2 校準測試裡，也觀察到 LLM refuter 存在將真實缺陷誤判成誤報的風險，因此我們只把 AI 複判定位為第二意見，絕不拿它當「無誤報證明」。'),
          ],
        },
        {
          type: 'p',
          nodes: [
            t('這就是我在做開源 Rust CLI '),
            s('Vettalon'),
            t('（Apache-2.0，本文示例基準 '),
            c('v0.15.0'),
            t('，最新正式版已升至 '),
            c('v0.19.0'),
            t('）時，把核心控制面稽核與供應鏈檢查設計成「'),
            s('預設 100% 本機離線、零模型呼叫、零 API Key'),
            t('」的原因。下面拆解哪些檢查適合完全離線化、實務上怎麼分工，以及這樣做的代價與限制在哪裡。'),
          ],
        },
      ],
      sections: [
        {
          id: 'offline-deterministic-engine',
          heading: [t('一、哪些 AI 開發風險可以用確定性引擎在離線狀態解決')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('把問題拆回結構化證據，其實很大比例的高風險項目根本不需要靠大型語言模型「猜語意」，直接用靜態解析、密碼學雜湊與隔離沙箱就能得到可重現結果：'),
              ],
            },
            {
              type: 'ol',
              items: [
                {
                  lead: [
                    s([
                      t('7 類 AI 代理控制面稽核（'),
                      c('vettalon toolchain audit'),
                      t('，'),
                      c('tc-rules-5'),
                      t(' 35 條規則）'),
                    ]),
                  ],
                  nodes: [
                    t('直接掃描 Claude Code、Codex、Cursor、Windsurf、VS Code（Copilot／Cline）、Gemini CLI 與共用的 '),
                    c('AGENTS.md'),
                    t('，針對自動執行 hooks（'),
                    c('ST001'),
                    t('）、API 端點／Proxy／憑證 helper 覆寫（'),
                    c('ST002'),
                    t('）、停用沙箱或萬用授權（'),
                    c('ST003'),
                    t('）、規則檔要求修改控制面（'),
                    c('ST004'),
                    t('）、隱藏零寬／Bidi 字元、未釘選 '),
                    c('npx'),
                    t('/'),
                    c('uvx'),
                    t('/'),
                    c('pipx run'),
                    t(' MCP 啟動器（'),
                    c('MC001'),
                    t('–'),
                    c('MC002'),
                    t('）與跨項目能力流（'),
                    c('CF001'),
                    t('–'),
                    c('CF003'),
                    t('）給出固定輸出與 SARIF 2.1.0。'),
                  ],
                },
                {
                  lead: [s([t('能力釘選防靜默擴權（'), c('vettalon toolchain pin'), t('）')])],
                  nodes: [
                    t('在本地替技能、外掛、MCP 設定與規則檔建立密碼學指紋，日後拉取更新或外部工具偷偷改動權限設定時立即揪出漂移，全程不碰網路。'),
                  ],
                },
                {
                  lead: [
                    s([
                      t('跨生態系幽靈依賴與 Slopsquatting 檢查（'),
                      c('vettalon deps-check'),
                      t('，'),
                      c('dc-rules-1'),
                      t(' 5 條規則）'),
                    ]),
                  ],
                  nodes: [
                    t('預設離線解析 '),
                    c('package.json'),
                    t('（含 workspaces）、'),
                    c('requirements*.txt'),
                    t('、'),
                    c('pyproject.toml'),
                    t('（PEP 621 / PEP 735 / Poetry）與 '),
                    c('Cargo.toml'),
                    t('（含 '),
                    c('workspace.dependencies'),
                    t('），並靜態對帳 JS/TS 與 Python 的字面 '),
                    c('import'),
                    t('，把未宣告卻被匯入的幽靈依賴或疑似拼寫近似套件在安裝前先抓出來。'),
                  ],
                },
                {
                  lead: [s([t('單倉 Policy-as-Code 與離線簽章收據（'), c('v0.13.0'), t('–'), c('v0.14.0'), t('）')])],
                  nodes: [
                    t('透過根目錄 '),
                    c('vettalon.policy.toml'),
                    t('（'),
                    c('schema_version = 1'),
                    t('）固定倉庫門檻與 '),
                    c('policy_digest'),
                    t('；針對 MCP 傳輸隔離驗測產出的收據包，'),
                    c('vettalon receipt verify-package'),
                    t(' 以 '),
                    s('100% 離線唯讀模式'),
                    t('執行 Ed25519 '),
                    c('verify_strict'),
                    t(' 驗簽（不執行包內任何命令），明確區分 '),
                    c('integrity_only'),
                    t(' 與 '),
                    c('signature_verified'),
                    t('。'),
                  ],
                },
                {
                  lead: [
                    s([
                      t('Opt-In 確定性 TS/JS AST 切片（'),
                      c('v0.15.0'),
                      t('，'),
                      c('vettalon scan --ast-slice'),
                      t('）'),
                    ]),
                  ],
                  nodes: [
                    t('在 '),
                    c('v0.15.0'),
                    t(' 新增基於確定性 AST 解析的 TS/JS 切片與跨檔 ESM/CommonJS 引用驗證（覆蓋 8 類副檔名、CWE-77/78 與 CWE-22），內建固定資源上限（單檔 512 KiB、AST 深度 128、單一切片最多 32 個檔案與從入口起算 4 條匯入邊、單一切片 150 ms、全切片總時限 3 s、單次掃描累計讀取上限 16 MiB）與實證輔助影子模式（零告警刪除、維持 '),
                    c('VerifiedGate'),
                    t(' '),
                    c('N = V + U'),
                    t(' 分母守恆，靜態證據不視同驗證收據）。在我們 100% 原創 Apache-2.0 的 Clean-Room 基準測試套件（'),
                    c('benchmarks/tsjs-ast-slice/'),
                    t('，24 題調校集＋24 題凍結保留集）中，兩組皆測得 TP 12 / FP 0 / FN 0 / TN 12、既有 TP 保留率 100%。'),
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'offline-vs-optin-boundary',
          heading: [t('二、把「預設離線」與「選配連網」的界線一次講清楚')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('評選資安工具時最怕遇到話術模糊：明明寫著「離線工具」，裝下去才發現某個子命令偷偷往外打 API。我們把 Vettalon 的網路行為分成三條清楚的線：'),
              ],
            },
            {
              type: 'table',
              headers: [[t('模式或組件')], [t('是否需要網路或外部 API')], [t('實際行為說明')]],
              rows: [
                [
                  [
                    c('toolchain audit'),
                    t('（預設）、'),
                    c('toolchain pin'),
                    t('、'),
                    c('deps-check'),
                    t('（預設）、'),
                    c('receipt verify-package'),
                    t('、'),
                    c('scan --ast-slice'),
                  ],
                  [s('否（100% 本機離線）')],
                  [
                    t('零 LLM 呼叫、零 API Key、不上傳程式碼或設定檔；原生 macOS arm64 已於 '),
                    c('sandbox-exec'),
                    t(' 無網沙箱通過實測'),
                  ],
                ],
                [
                  [
                    t('選配公開登錄處旗標：'),
                    c('toolchain audit --online'),
                    t('、'),
                    c('deps-check --online'),
                  ],
                  [s('是（預設關閉，須明示啟用）')],
                  [
                    c('--online'),
                    t(' 查詢 npm／PyPI／crates.io 公開登錄處缺席與 14 天內新註冊風險（判定 '),
                    c('DC004'),
                    t('／'),
                    c('DC005'),
                    t('／'),
                    c('MC008'),
                    t('）；預設沿用 '),
                    c('.npmrc'),
                    t('／'),
                    c('pip.conf'),
                    t('（自訂 Python index 會跳過 Python 公開查詢）與 '),
                    c('vettalon.policy.toml'),
                    t(' 的 '),
                    c('registries.private_npm_scopes'),
                    t('，但於 CLI 傳入 '),
                    c('--exclude-scope'),
                    t(' 會覆寫整份政策清單（須逐一重列所有私有 npm scope），且未標記之內部名稱仍可能送往公開 API（完整邊界見 '),
                    link('/offline-slopsquatting-scanner/', '離線 Slopsquatting 掃描指南'),
                    t('）'),
                  ],
                ],
                [
                  [
                    t('選配深掃與排序旗標：'),
                    c('vettalon scan --profile deep'),
                    t('、'),
                    c('--rank jev'),
                  ],
                  [s('視設定／選配（預設關閉，須明示啟用）')],
                  [
                    c('--profile deep'),
                    t(' 啟用 BYOK AI 複判：若設定之模型全於本機執行（例如 Ollama），程式碼不離開本機；若設定雲端 LLM 端點，則將選取程式碼與上下文傳至使用者自選雲端 API。'),
                    c('--rank jev'),
                    t(' 僅將模組路徑、檔案大小、進入點與 git 熱度等結構中繼資料（不含原始碼正文）傳送至 TypeSafe AI, Inc. 營運端點（'),
                    c('https://api.typesafe.ai'),
                    t('）'),
                  ],
                ],
                [
                  [t('獨立桌面端 '), c('Desktop v0.7.0')],
                  [s('首次啟用授權與每 30 天連網驗證授權（另於支援內建更新平台每次啟動自動檢查更新）')],
                  [
                    t('桌面版支援 Windows x64／Apple Silicon／Linux amd64（不支援 Intel Mac），目前'),
                    s([t('尚未內嵌 '), c('v0.10.x'), t('–'), c('v0.15.0'), t(' CLI 工具鏈與新引擎')]),
                    t('，且不支援永久氣隙斷網'),
                  ],
                ],
              ],
            },
            {
              type: 'p',
              nodes: [
                t('另外，CLI 預編譯檔與 npm 套件目前（含 '),
                c('v0.15.0'),
                t('）僅支援 '),
                s('macOS（arm64／x64）與 Linux（x64／arm64）'),
                t('，尚未提供原生 Windows CLI；安裝套件（'),
                c('npm i -g vettalon@0.15.0'),
                t('）過程本身當然仍需網路。'),
              ],
            },
          ],
        },
        {
          id: 'engineering-tradeoffs',
          heading: [t('三、確定性離線引擎的真實取捨（它做不到什麼）')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('放棄預設呼叫 LLM，換來的是可重現、零 Token 費用、零程式碼外傳與可進 CI 的快速執行；但同時也要誠實面對三個取捨：'),
              ],
            },
            {
              type: 'ol',
              items: [
                {
                  nodes: [
                    s('靜態規則一定會有誤報'),
                    t('：如果團隊自己合法寫了客製化的 '),
                    c('.claude/settings.json'),
                    t(' hook 或公司內部 Proxy，規則會如實標示 '),
                    c('ST001'),
                    t('／'),
                    c('ST002'),
                    t('，必須由團隊透過 '),
                    c('vettalon.policy.toml'),
                    t(' 明確寫入 Allowlist 並自行承擔該例外的審查責任。'),
                  ],
                },
                {
                  nodes: [
                    s('抓不到純語意層的社會工程攻擊'),
                    t('：如果惡意規則完全避開已知執行、外傳、隱藏字元與控制面改寫模式，單純靠隱晦的商業邏輯誘導，靜態規則不會命中——這也是為什麼輸出結尾固定寫著「沒有發現代表沒有規則命中，不代表安全」。'),
                  ],
                },
                {
                  nodes: [
                    s('基準測試成績不等於真實世界零誤報'),
                    t('：Clean-Room 48 題基準證明的是 AST 切片引擎在已知受控樣本上沒有漏掉既有真陽性、也沒有在受控陰性上亂報；放到真實大型專案時，它提供的是'),
                    s('實證導向過濾（Evidence-Backed Filtering）'),
                    t('與'),
                    s('可稽核佐證技術證據'),
                    t('，絕非零誤報、零漏報或合規認證保證。'),
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'install-verify-offline',
          heading: [t('四、安裝後於離線環境親手驗證')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('如果你正在評估能不能把 AI 代理設定檔檢查放進高隱私開發流程，不需要先簽 NDA 或申請試用金鑰，以下以本文基準 '),
                c('v0.15.0'),
                t(' 示範（最新正式版見 '),
                c('v0.19.0'),
                t('），可在本地實測一次：'),
              ],
            },
            {
              type: 'code',
              lang: 'bash',
              code: `npm i -g vettalon@0.15.0
vettalon toolchain audit --scope project
vettalon deps-check`,
            },
            {
              type: 'p',
              nodes: [t('若想確認 CI 整合或看完整規格文件，可參考公開倉庫：')],
            },
            {
              type: 'ul',
              items: [
                {
                  nodes: [
                    t('Vettalon '),
                    c('v0.15.0'),
                    t(' GitHub Release（四平台 Cosign 簽章＋CycloneDX 1.6 SBOM）：'),
                    link(
                      'https://github.com/zhixuli0406/vettalon/releases/tag/v0.15.0',
                      'https://github.com/zhixuli0406/vettalon/releases/tag/v0.15.0',
                      { isUrl: true, ctaTarget: 'github' },
                    ),
                  ],
                },
                {
                  nodes: [
                    t('單倉政策與 AST 切片技術文件（'),
                    c('docs/POLICY.md'),
                    t('、'),
                    c('docs/AST-SLICING.md'),
                    t('）：'),
                    link(
                      'https://github.com/zhixuli0406/vettalon',
                      'https://github.com/zhixuli0406/vettalon',
                      { isUrl: true, ctaTarget: 'github' },
                    ),
                  ],
                },
                {
                  nodes: [
                    t('Vettalon 官網技術部落格：'),
                    link(
                      '/blog/?utm_source=blog&utm_medium=organic&utm_campaign=202612_seo_gap5_zero_llm_offline&utm_content=zh_footer',
                      'https://vettalon.dudustudio.monster/blog/',
                      { isUrl: true },
                    ),
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    en: {
      title: [
        t('Why Auditing AI Coding Agent Configs Shouldn’t Require Another LLM: Engineering Trade-offs of a Default-Offline Scanner ('),
        c('Vettalon v0.15.0'),
        t(')'),
      ],
      plainTitle:
        "Why Auditing AI Coding Agent Configs Shouldn't Require Another LLM: Engineering Trade-offs of a Default-Offline Scanner (Vettalon v0.15.0)",
      ogTitle: 'Why Auditing AI Agent Configs\nShouldn’t Require Another LLM:\nDefault-Offline Trade-offs',
      description:
        'Engineering trade-offs of Vettalon CLI v0.15.0: why 7-agent control-plane auditing, capability pinning, deps-check, signed receipt verification, and TS/JS AST slicing run 100% offline with zero LLM calls by default.',
      intro: [
        {
          type: 'p',
          nodes: [
            t('When security teams evaluate scanners for '),
            c('.claude/settings.json'),
            t(', '),
            c('.cursor/rules'),
            t(', '),
            c('.mcp.json'),
            t(', or repository dependencies, they quickly hit an ironic blocker: many tools ask you to upload those exact configuration files or source snippets to a remote API or an LLM-as-a-judge service. Solving a data-exfiltration risk by creating a new outbound data path is a non-starter for privacy-sensitive teams.'),
          ],
        },
        {
          type: 'p',
          nodes: [
            t('Beyond data governance, relying on an LLM as the primary scanner introduces three engineering drawbacks: non-deterministic CI outcomes across identical commits, recurring per-run token bills, and the risk of prompt injection steering the reviewer itself. In our public SastBench C2 calibration, LLM refuters exhibited a risk of misclassifying real bugs as false positives—which is why we treat optional AI review strictly as a second opinion, never as proof of safety.'),
          ],
        },
        {
          type: 'p',
          nodes: [
            t('That is the design rationale behind '),
            s('Vettalon'),
            t(' (an open-source Apache-2.0 Rust CLI; examples benchmarked on '),
            c('v0.15.0'),
            t(', with newer releases up to '),
            c('v0.19.0'),
            t(' now available): keep core control-plane auditing, dependency checks, receipt verification, and opt-in AST slicing '),
            s('100% local, deterministic, and zero-LLM by default'),
            t('. Here is what fits cleanly into an offline deterministic engine, where optional network flags begin, and what trade-offs you accept.'),
          ],
        },
      ],
      sections: [
        {
          id: 'offline-deterministic-engine',
          heading: [t('1. What an Offline Deterministic Engine Handles Well')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('Once you separate structural risk from open-ended prose interpretation, a large slice of AI coding agent risk can be audited locally with reproducible outputs:'),
              ],
            },
            {
              type: 'ol',
              items: [
                {
                  lead: [
                    s([
                      t('7 Agent Control Planes ('),
                      c('vettalon toolchain audit'),
                      t(', '),
                      c('tc-rules-5'),
                      t(', 35 rules)'),
                    ]),
                  ],
                  nodes: [
                    t('Scans Claude Code, Codex, Cursor, Windsurf, VS Code (Copilot/Cline), Gemini CLI, and shared '),
                    c('AGENTS.md'),
                    t(' files for auto-run hooks ('),
                    c('ST001'),
                    t('), API endpoint/proxy/credential-helper overrides ('),
                    c('ST002'),
                    t('), disabled approvals or wildcard permissions ('),
                    c('ST003'),
                    t('), control-plane tampering instructions ('),
                    c('ST004'),
                    t('), hidden zero-width/Bidi Unicode characters, unpinned '),
                    c('npx'),
                    t('/'),
                    c('uvx'),
                    t('/'),
                    c('pipx run'),
                    t(' MCP launchers ('),
                    c('MC001'),
                    t('–'),
                    c('MC002'),
                    t('), and cross-item capability chains ('),
                    c('CF001'),
                    t('–'),
                    c('CF003'),
                    t('), outputting Text, JSON, or SARIF 2.1.0.'),
                  ],
                },
                {
                  lead: [s([t('Cryptographic Capability Pinning ('), c('vettalon toolchain pin'), t(')')])],
                  nodes: [
                    t('Pins local skills, plugins, MCP configs, and rule files so silent capability creep or rug-pull edits surface immediately—completely offline.'),
                  ],
                },
                {
                  lead: [
                    s([
                      t('Multi-Ecosystem Phantom Dependency & Slopsquatting Checks ('),
                      c('vettalon deps-check'),
                      t(', '),
                      c('dc-rules-1'),
                      t(', 5 rules)'),
                    ]),
                  ],
                  nodes: [
                    t('Parses '),
                    c('package.json'),
                    t(' (including workspaces), '),
                    c('requirements*.txt'),
                    t(', '),
                    c('pyproject.toml'),
                    t(' (PEP 621 / PEP 735 / Poetry groups), and '),
                    c('Cargo.toml'),
                    t(' (including '),
                    c('workspace.dependencies'),
                    t(') offline, statically reconciling JS/TS and Python literal imports before packages are installed.'),
                  ],
                },
                {
                  lead: [
                    s([
                      t('Single-Repo Policy-as-Code & Offline Signed Receipts ('),
                      c('v0.13.0'),
                      t('–'),
                      c('v0.14.0'),
                      t(')'),
                    ]),
                  ],
                  nodes: [
                    t('Enforces versioned '),
                    c('vettalon.policy.toml'),
                    t(' ('),
                    c('schema_version = 1'),
                    t(') baselines with canonical '),
                    c('policy_digest'),
                    t(' evidence; verifies MCP verification receipt bundles 100% offline and read-only via '),
                    c('vettalon receipt verify-package'),
                    t(' (Ed25519 '),
                    c('verify_strict'),
                    t(', never executing bundled commands, separating '),
                    c('integrity_only'),
                    t(' from '),
                    c('signature_verified'),
                    t(').'),
                  ],
                },
                {
                  lead: [
                    s([
                      t('Opt-In Deterministic TS/JS AST Slicing ('),
                      c('v0.15.0'),
                      t(', '),
                      c('vettalon scan --ast-slice'),
                      t(')'),
                    ]),
                  ],
                  nodes: [
                    t('Adds deterministic TS/JS AST slicing with cross-file ESM/CommonJS reference validation across 8 extensions (CWE-77/78 and CWE-22), bounded by fixed resource caps (512 KiB per file, AST depth 128, 32 files per slice, 4 import edges from entry, 150 ms per slice, 3 s across slices, 16 MiB cumulative bytes per scan) and cooperative cancellation. It runs in evidence-assisted shadow mode (zero finding deletions, preserving '),
                    c('VerifiedGate'),
                    t(' '),
                    c('N = V + U'),
                    t(' denominator conservation; static evidence does not qualify as a verification receipt). On our 100% original Apache-2.0 clean-room suite ('),
                    c('benchmarks/tsjs-ast-slice/'),
                    t(', 24 tuning + 24 frozen opaque-ID holdout cases), both sets scored TP 12 / FP 0 / FN 0 / TN 12 with 100% existing TP retention.'),
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'offline-vs-optin-boundary',
          heading: [t('2. Exact Boundary: Default-Offline vs. Opt-In Network')],
          blocks: [
            {
              type: 'p',
              nodes: [t('“Offline” is only trustworthy when you spell out every exception:')],
            },
            {
              type: 'table',
              headers: [[t('Command / Component')], [t('Network or LLM Needed?')], [t('Actual Behavior')]],
              rows: [
                [
                  [
                    c('toolchain audit'),
                    t(' (default), '),
                    c('toolchain pin'),
                    t(', '),
                    c('deps-check'),
                    t(' (default), '),
                    c('receipt verify-package'),
                    t(', '),
                    c('scan --ast-slice'),
                  ],
                  [s('No (100% local & offline)')],
                  [
                    t('Zero LLM calls, zero API keys, zero code/config uploads; verified inside macOS '),
                    c('sandbox-exec'),
                    t(' with network disabled'),
                  ],
                ],
                [
                  [
                    t('Opt-in registry flags: '),
                    c('toolchain audit --online'),
                    t(', '),
                    c('deps-check --online'),
                  ],
                  [s('Yes (off by default)')],
                  [
                    c('--online'),
                    t(' queries npm, PyPI, and crates.io public APIs for registry absence and <14-day registration signals ('),
                    c('DC004'),
                    t('/'),
                    c('DC005'),
                    t('/'),
                    c('MC008'),
                    t('); defaults to '),
                    c('.npmrc'),
                    t(' / '),
                    c('pip.conf'),
                    t(' (custom Python indexes skip Python public lookups) and '),
                    c('registries.private_npm_scopes'),
                    t(' in '),
                    c('vettalon.policy.toml'),
                    t('. Passing '),
                    c('--exclude-scope'),
                    t(' on the CLI replaces the entire policy list (re-list every excluded npm scope), and unmarked internal package names can still be sent to public APIs (see full boundaries in the '),
                    link('/en/offline-slopsquatting-scanner/', 'Offline Slopsquatting Scanner Guide'),
                    t(')'),
                  ],
                ],
                [
                  [
                    t('Opt-in deep review & ranking: '),
                    c('scan --profile deep'),
                    t(', '),
                    c('--rank jev'),
                  ],
                  [s('Depends on config / opt-in (off by default)')],
                  [
                    c('--profile deep'),
                    t(' enables BYOK AI review: stays 100% local if every configured model runs locally (e.g., Ollama), or sends selected code and context to the cloud LLM API you configure. '),
                    c('--rank jev'),
                    t(' sends structural metadata only (module paths, sizes, entry points, git hotspots—never source code) to the TypeSafe AI, Inc. endpoint ('),
                    c('https://api.typesafe.ai'),
                    t(')'),
                  ],
                ],
                [
                  [t('Separate '), c('Desktop v0.7.0'), t(' app')],
                  [s('Online check on first activation & every 30 days for license validation (plus startup update checks)')],
                  [
                    t('Supports Windows x64, Apple Silicon, Linux amd64 (no Intel Mac); does '),
                    s('not'),
                    t(' yet embed '),
                    c('v0.10.x'),
                    t('–'),
                    c('v0.15.0'),
                    t(' CLI engines and does not support permanent air-gapped operation'),
                  ],
                ],
              ],
            },
            {
              type: 'p',
              nodes: [
                t('Prebuilt CLI binaries and npm packages ('),
                c('v0.15.0'),
                t(') currently support '),
                s('macOS (arm64/x64) and Linux (x64/arm64)'),
                t(' only (no native Windows CLI yet). Package installation itself ('),
                c('npm i -g vettalon@0.15.0'),
                t(') requires network access.'),
              ],
            },
          ],
        },
        {
          id: 'engineering-tradeoffs',
          heading: [t('3. Honest Engineering Trade-offs')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('Choosing a zero-LLM deterministic baseline trades away semantic flexibility for reproducibility, zero token cost, and zero data egress:'),
              ],
            },
            {
              type: 'ol',
              items: [
                {
                  nodes: [
                    s('Legitimate Custom Setups Trigger Alerts'),
                    t(': Internal corporate proxies or legitimate custom '),
                    c('.claude/settings.json'),
                    t(' hooks will trigger '),
                    c('ST001'),
                    t('/'),
                    c('ST002'),
                    t('. Teams must explicitly allowlist them in '),
                    c('vettalon.policy.toml'),
                    t(' and own that governance decision.'),
                  ],
                },
                {
                  nodes: [
                    s('Purely Semantic Social Engineering Can Slip Past Static Rules'),
                    t(': Instructions that avoid known execution, exfiltration, hidden Unicode, or control-plane patterns will not match static rules. Every audit output explicitly notes that no finding means no rule matched, not that the repo is proven safe.'),
                  ],
                },
                {
                  nodes: [
                    s('Clean-Room Benchmarks Are Not a Zero-False-Positive Guarantee'),
                    t(': Passing 48 controlled clean-room cases verifies deterministic slicing fidelity, not perfection on arbitrary codebases. Vettalon provides '),
                    s('Evidence-Backed Filtering'),
                    t(' and '),
                    s('Audit-Supporting Technical Evidence'),
                    t('—never a guarantee of zero false positives, zero false negatives, bug-free code, or regulatory compliance certification.'),
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'install-verify-offline',
          heading: [t('4. Install and Verify Offline Locally')],
          blocks: [
            {
              type: 'p',
              nodes: [
                t('The commands below use the article baseline '),
                c('v0.15.0'),
                t(' (latest public CLI release: '),
                c('v0.19.0'),
                t(') so you can verify default offline behavior locally:'),
              ],
            },
            {
              type: 'code',
              lang: 'bash',
              code: `npm i -g vettalon@0.15.0
vettalon toolchain audit --scope project
vettalon deps-check`,
            },
            {
              type: 'p',
              nodes: [t('Resources:')],
            },
            {
              type: 'ul',
              items: [
                {
                  nodes: [
                    t('Vettalon '),
                    c('v0.15.0'),
                    t(' Release (Cosign + CycloneDX 1.6 SBOM): '),
                    link(
                      'https://github.com/zhixuli0406/vettalon/releases/tag/v0.15.0',
                      'https://github.com/zhixuli0406/vettalon/releases/tag/v0.15.0',
                      { isUrl: true, ctaTarget: 'github' },
                    ),
                  ],
                },
                {
                  nodes: [
                    t('Repository & Technical Docs ('),
                    c('docs/POLICY.md'),
                    t(', '),
                    c('docs/AST-SLICING.md'),
                    t('): '),
                    link(
                      'https://github.com/zhixuli0406/vettalon',
                      'https://github.com/zhixuli0406/vettalon',
                      { isUrl: true, ctaTarget: 'github' },
                    ),
                  ],
                },
                {
                  nodes: [
                    t('Vettalon Blog: '),
                    link(
                      '/en/blog/?utm_source=blog&utm_medium=organic&utm_campaign=202612_seo_gap5_zero_llm_offline&utm_content=en_footer',
                      'https://vettalon.dudustudio.monster/en/blog/',
                      { isUrl: true },
                    ),
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
];
