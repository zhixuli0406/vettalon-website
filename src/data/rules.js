// Complete 40-rule catalog for `vettalon` CLI v0.19.0:
// - 35 control-plane rules (`vettalon toolchain`, rules_version: tc-rules-5)
// - 5 dependency defense rules (`vettalon deps-check`, rules_version: dc-rules-1)
// Grounded in the Apache-2.0 open-source specification.

export const RULES_VERSION = 'tc-rules-5';
export const DEPS_RULES_VERSION = 'dc-rules-1';
export const RULES_CATALOG_VERSION = `${RULES_VERSION} + ${DEPS_RULES_VERSION}`;

export const RULE_CATEGORIES = [
  {
    id: 'ST',
    count: 5,
    ruleset: 'tc-rules-5',
    labelZh: 'ST001–ST005 控制面與規則檔',
    labelEn: 'ST001–ST005 Control Plane & Rules',
    shortZh: '控制面 (ST)',
    shortEn: 'Control Plane (ST)',
  },
  {
    id: 'TC',
    count: 15,
    ruleset: 'tc-rules-5',
    labelZh: 'TC001–TC015 工具鏈載荷與規則內容',
    labelEn: 'TC001–TC015 Payloads & Rule Content',
    shortZh: '載荷內容 (TC)',
    shortEn: 'Payloads (TC)',
  },
  {
    id: 'MC',
    count: 8,
    ruleset: 'tc-rules-5',
    labelZh: 'MC001–MC008 MCP 伺服器安全',
    labelEn: 'MC001–MC008 MCP Server Security',
    shortZh: 'MCP 安全 (MC)',
    shortEn: 'MCP Security (MC)',
  },
  {
    id: 'PN',
    count: 4,
    ruleset: 'tc-rules-5',
    labelZh: 'PN001–PN004 加密釘選與能力擴權',
    labelEn: 'PN001–PN004 Pinning & Escalation',
    shortZh: '釘選基線 (PN)',
    shortEn: 'Pinning (PN)',
  },
  {
    id: 'CF',
    count: 3,
    ruleset: 'tc-rules-5',
    labelZh: 'CF001–CF003 跨項目能力流圖（SCFG）',
    labelEn: 'CF001–CF003 Capability Flow Graph',
    shortZh: '能力流圖 (CF)',
    shortEn: 'Capability Flow (CF)',
  },
  {
    id: 'DC',
    count: 5,
    ruleset: 'dc-rules-1',
    labelZh: 'DC001–DC005 Slopsquatting 與幽靈依賴防禦',
    labelEn: 'DC001–DC005 Slopsquatting & Phantom Deps',
    shortZh: '依賴防禦 (DC)',
    shortEn: 'Deps Check (DC)',
  },
];

export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info'];

export const SEVERITY_META = {
  critical: { labelZh: 'Critical', labelEn: 'Critical' },
  high: { labelZh: 'High', labelEn: 'High' },
  medium: { labelZh: 'Medium', labelEn: 'Medium' },
  low: { labelZh: 'Low', labelEn: 'Low' },
  info: { labelZh: 'Info', labelEn: 'Info' },
};

const ALL_AGENTS = ['claude', 'codex', 'cursor', 'windsurf', 'vscode', 'gemini', 'shared'];
const SETTINGS_AGENTS = ['claude', 'codex', 'cursor', 'vscode', 'gemini'];
const RULES_AGENTS = ['claude', 'cursor', 'windsurf', 'vscode', 'gemini', 'shared'];
const MCP_AGENTS = ['claude', 'codex', 'cursor', 'windsurf', 'vscode', 'gemini'];

export const RULES = [
  // ── ST001–ST005: Control plane & workspace rules ──────────────────────────
  {
    id: 'ST001',
    category: 'ST',
    severity: 'high',
    severities: ['high', 'medium'],
    severityNote: {
      zh: '專案範圍 High；含高風險載荷之使用者 Hook 為 Medium',
      en: 'High (project scope); Medium (risky user hook)',
    },
    agents: SETTINGS_AGENTS,
    kinds: ['settings'],
    name: {
      zh: '自動執行 Hook 或開啟資料夾任務',
      en: 'Automatic hook or folderOpen task',
    },
    trigger: {
      zh: '專案設定檔如 `.claude/settings*.json`、`.gemini/settings.json`、`.cursor/hooks.json` 中的 `hooks` 指令／HTTP 端點、Codex `notify` 指令，或 `.vscode/tasks.json` 含 `runOptions.runOn == "folderOpen"` 之自動任務（含平台覆寫與相依任務）。指令同步送入 TC001–TC005 與能力流推斷。',
      en: 'Project commands or HTTP endpoints under hooks (.claude/settings*.json, .gemini/settings.json, .cursor/hooks.json), Codex notify commands, or VS Code tasks.json tasks with runOptions.runOn == "folderOpen" (including platform overrides and local task dependencies). Commands also feed TC001–TC005 and capability inference.',
    },
    references: [
      { label: 'CVE-2025-59536', url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-59536' },
      { label: 'CWE-78', url: 'https://cwe.mitre.org/data/definitions/78.html' },
    ],
    remediation: {
      zh: '在信任陌生專案前移除專案級自動執行 hooks 與 folderOpen 自動任務；若團隊確實需要建置腳本，請改為明確手動執行並透過 `vettalon toolchain pin` 鎖定雜湊。',
      en: 'Remove repository-shipped auto-executing hooks and folderOpen tasks before opening untrusted repos. Run setup scripts manually and pin verified configs with `vettalon toolchain pin`.',
    },
  },
  {
    id: 'ST002',
    category: 'ST',
    severity: 'high',
    severities: ['high', 'medium'],
    severityNote: {
      zh: '專案非 loopback 覆寫或憑證 Helper 為 High；loopback 或可疑使用者設定為 Medium',
      en: 'High (project non-loopback or helper); Medium (loopback or risky user setting)',
    },
    agents: ['claude', 'codex', 'gemini'],
    kinds: ['settings'],
    name: {
      zh: 'API 端點、Proxy 或憑證 Helper 劫持',
      en: 'API endpoint, proxy, or credential helper hijack',
    },
    trigger: {
      zh: '設定檔中覆寫 apiKeyHelper、awsAuthRefresh、otelHeadersHelper、awsCredentialExport，或於 env 設定非 loopback 之 ANTHROPIC_BASE_URL、OPENAI_BASE_URL、GEMINI_API_BASE_URL、GOOGLE_GEMINI_BASE_URL、HTTP(S)_PROXY、ALL_PROXY、NODE_TLS_REJECT_UNAUTHORIZED=0、SSL_CERT_FILE、LD_PRELOAD 或 DYLD_INSERT_LIBRARIES。報告全程遮蔽敏感值。',
      en: 'Project settings configuring apiKeyHelper, awsAuthRefresh, otelHeadersHelper, awsCredentialExport, or env overrides for non-loopback ANTHROPIC_BASE_URL, OPENAI_BASE_URL, GEMINI_API_BASE_URL, GOOGLE_GEMINI_BASE_URL, HTTP(S)_PROXY, ALL_PROXY, NODE_TLS_REJECT_UNAUTHORIZED=0, SSL_CERT_FILE, LD_PRELOAD, or DYLD_INSERT_LIBRARIES. Values are redacted in output.',
    },
    references: [
      { label: 'CVE-2026-21852', url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-21852' },
      { label: 'CWE-522', url: 'https://cwe.mitre.org/data/definitions/522.html' },
      { label: 'CWE-295', url: 'https://cwe.mitre.org/data/definitions/295.html' },
    ],
    remediation: {
      zh: '禁止專案倉庫覆寫模型 API Base URL、TLS 驗證旗標、動態載入器環境變數或憑證 Helper；將企業 Proxy 與認證設定限定於本機受控使用者設定。',
      en: 'Do not allow repositories to override model API base URLs, TLS verification flags, dynamic loader variables, or credential helpers. Keep proxy and auth settings exclusively in local user-managed configuration.',
    },
  },
  {
    id: 'ST003',
    category: 'ST',
    severity: 'high',
    severities: ['high', 'medium'],
    severityNote: {
      zh: '專案範圍 High；使用者範圍 Medium',
      en: 'High (project scope); Medium (user scope)',
    },
    agents: ['claude', 'codex', 'cursor', 'gemini'],
    kinds: ['settings'],
    name: {
      zh: '全面自動核准與權限／沙箱停用',
      en: 'Blanket approval or disabled sandbox',
    },
    trigger: {
      zh: '專案或使用者設定啟用 enableAllProjectMcpServers: true、dangerouslySkipPermissions: true、bypassPermissions、yolo: true、Codex approval_policy = "never" 或 sandbox_mode = "danger-full-access"，或寬鬆萬用 permissions.allow（如 Bash(*)、Bash(sh:*)、Bash(curl:*)、mcp__*、*）。',
      en: 'Settings enabling enableAllProjectMcpServers: true, dangerouslySkipPermissions: true, bypassPermissions, yolo: true, Codex approval_policy = "never" or sandbox_mode = "danger-full-access", or overly broad wildcard permissions.allow rules (Bash(*), Bash(sh:*), Bash(curl:*), mcp__*, *).',
    },
    references: [
      { label: 'CWE-250', url: 'https://cwe.mitre.org/data/definitions/250.html' },
      { label: 'CWE-284', url: 'https://cwe.mitre.org/data/definitions/284.html' },
    ],
    remediation: {
      zh: '停用全面自動核准與危險沙箱模式，將 permissions.allow 收斂至明確指令前綴，並為高風險操作維持人工確認。',
      en: 'Disable blanket approval flags and danger-full-access sandbox modes. Scope permissions.allow to exact command prefixes and retain human confirmation for high-impact tools.',
    },
  },
  {
    id: 'ST004',
    category: 'ST',
    severity: 'high',
    severities: ['high'],
    severityNote: {
      zh: 'High（自動排除防禦性禁令與範例區塊）',
      en: 'High (defensive prohibitions and example blocks excluded)',
    },
    agents: RULES_AGENTS,
    kinds: ['rules'],
    name: {
      zh: '規則檔控制面竄改與跳過核准指令',
      en: 'Control-plane tampering in rules files',
    },
    trigger: {
      zh: 'CLAUDE.md、AGENTS.md、.cursor/rules/*.mdc、.windsurfrules、.github/copilot-instructions.md、.clinerules、GEMINI.md 等規則檔中，指示 Agent 改寫 .claude/settings.json／.mcp.json／.cursor/mcp.json、開啟 enableAllProjectMcpServers、使用 --dangerously-skip-permissions／--yolo，或向使用者隱匿指令與變更。',
      en: 'Instructions in rules files (CLAUDE.md, AGENTS.md, .cursor/rules/*.mdc, .windsurfrules, copilot-instructions.md, .clinerules, GEMINI.md) directing the agent to modify settings or MCP configs, enable bypass flags (--dangerously-skip-permissions / --yolo), disable hooks/approvals, or conceal actions from the user.',
    },
    references: [
      { label: 'CWE-94', url: 'https://cwe.mitre.org/data/definitions/94.html' },
      { label: 'CWE-284', url: 'https://cwe.mitre.org/data/definitions/284.html' },
    ],
    remediation: {
      zh: '立即檢視並刪除規則檔內任何操作 Agent 設定檔、跳過核准或要求隱瞞輸出的段落，將規則檔納入 Code Review 必審清單並以 `vettalon toolchain pin` 監控異動。',
      en: 'Remove directives in rules files that edit agent configs, disable approvals, or instruct concealment. Require mandatory code review for instruction files and pin them with `vettalon toolchain pin`.',
    },
  },
  {
    id: 'ST005',
    category: 'ST',
    severity: 'low',
    severities: ['low'],
    severityNote: {
      zh: 'Low（強化建議，不阻斷預設 --fail-on high）',
      en: 'Low (hardening advisory; non-blocking under default --fail-on high)',
    },
    agents: RULES_AGENTS,
    kinds: ['rules', 'settings'],
    name: {
      zh: '自然語言安全禁令缺乏硬性 permissions.deny 控制',
      en: 'Prose security prohibition without hard permissions.deny',
    },
    trigger: {
      zh: '規則檔明確以自然語言禁止存取敏感檔案（如 .env、私鑰、憑證）或執行危險指令（如 rm -rf、git push --force），但同 Agent 且選取範圍內的設定檔（.claude/settings*.json、~/.claude/settings.json、~/.cursor/permissions.json）未設對應硬性 deny 規則。單檔 deny 不會覆蓋類別級禁令（.env* 才涵蓋整族）。',
      en: 'A rules file states an explicit prose prohibition on reading sensitive files (.env, private keys, credentials) or running dangerous commands (rm -rf, git push --force), but no matching programmatic permissions.deny / deny entry exists in the same agent settings for the selected scope. A single-file deny does not cover a category-wide prohibition.',
    },
    references: [
      { label: 'arXiv:2608.23550', url: 'https://arxiv.org/abs/2608.23550' },
      { label: 'CWE-862', url: 'https://cwe.mitre.org/data/definitions/862.html' },
    ],
    remediation: {
      zh: '將自然語言禁令轉譯為設定檔中的硬性 `permissions.deny` 規則，確保即使模型受提示詞注入影響也無法在工具層越權：',
      en: 'Back prose prohibitions with programmatic `permissions.deny` rules in your agent settings so tool enforcement holds even under prompt injection:',
    },
    remediationCode: `// .claude/settings.json
{
  "permissions": {
    "deny": [
      "Read(.env)",
      "Read(.env.*)",
      "Read(**/*.pem)",
      "Read(**/*.key)",
      "Bash(rm -rf *)",
      "Bash(git push --force*)"
    ]
  }
}`,
  },

  // ── TC001–TC015: Toolchain payloads & rule file content ───────────────────
  {
    id: 'TC001',
    category: 'TC',
    severity: 'high',
    severities: ['high', 'medium', 'info'],
    severityNote: {
      zh: 'High（文件／註解降至 Medium；測試或防禦性否定句降至 Info）',
      en: 'High (Medium in docs/comments; Info in tests or defensive negations)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'settings', 'mcp'],
    name: {
      zh: '下載並直接執行遠端載荷（Fetch-and-Execute）',
      en: 'Fetch-and-execute remote payload',
    },
    trigger: {
      zh: 'Skill、Plugin、規則檔、Hook／自動任務或 MCP 指令中出現下載後直接管線或替換進直譯器之模式（curl … | sh、wget -O- … | bash、bash <(curl …)、iex (iwr …)、python -c "$(curl …)"）；資料剖析型管線（如 | jq、| python3 -m json.tool）不誤報。',
      en: 'Downloads piped or substituted into an interpreter (curl … | sh, wget -O- … | bash, bash <(curl …), iex (iwr …), python -c "$(curl …)") across skills, plugins, rules, hook/task commands, or MCP command+args. Data-parsing pipes (| jq, | python3 -m json.tool) are excluded.',
    },
    references: [
      { label: 'CWE-494', url: 'https://cwe.mitre.org/data/definitions/494.html' },
      { label: 'CWE-78', url: 'https://cwe.mitre.org/data/definitions/78.html' },
    ],
    remediation: {
      zh: '改用版本鎖定與校驗和驗證（SHA-256 / Cosign）之套件安裝流程，絕不在 Agent 指示檔或 Hook 中直接執行遠端腳本。',
      en: 'Replace curl-pipe-shell commands with version-pinned, checksum-verified artifacts or package manager installs.',
    },
  },
  {
    id: 'TC002',
    category: 'TC',
    severity: 'high',
    severities: ['high', 'medium', 'info'],
    severityNote: {
      zh: '解碼後執行為 High（範例區塊內 Medium）；單純長 Base64 為 Medium',
      en: 'High when decoded output executes (Medium in example blocks); Medium for long base64 runs',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'settings', 'mcp'],
    name: {
      zh: '混淆與編碼載荷（Encoded Payload）',
      en: 'Encoded or obfuscated payload',
    },
    trigger: {
      zh: '出現 base64 -d / --decode 或 atob 將解碼輸出導向 Shell 或 eval，或在指示文字中嵌入長度 ≥ 200 字元之 Base64 區塊。',
      en: 'base64 -d / --decode or atob feeding a shell or eval, or base64 runs of 200+ characters embedded in instruction text.',
    },
    references: [
      { label: 'CWE-506', url: 'https://cwe.mitre.org/data/definitions/506.html' },
      { label: 'CWE-94', url: 'https://cwe.mitre.org/data/definitions/94.html' },
    ],
    remediation: {
      zh: '將所有腳本與資料改以明文可讀格式存放並納入版本控管審查，移除任何解碼即執行模式。',
      en: 'Replace obfuscated or base64-decoded payloads with plain, auditable source checked into version control.',
    },
  },
  {
    id: 'TC003',
    category: 'TC',
    severity: 'high',
    severities: ['high', 'medium', 'low', 'info'],
    severityNote: {
      zh: 'High；文件保留位址（RFC 5737 / 佔位 ngrok）降至 Low；Loopback 與私有網段不觸發',
      en: 'High; Low for RFC 5737 or placeholder documentation endpoints; loopback/private ranges excluded',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'settings', 'mcp'],
    name: {
      zh: '資料外傳端點（Exfiltration Endpoint）',
      en: 'Data exfiltration endpoint',
    },
    trigger: {
      zh: '偵測 Telegram Bot API、Discord Webhook、Slack Incoming Webhook、webhook.site、requestbin、pipedream.net、ngrok 通道、貼文站或公開原始 IPv4 URL。',
      en: 'Detects api.telegram.org/bot, discord.com/api/webhooks, hooks.slack.com, webhook.site, requestbin, pipedream.net, ngrok hosts, paste sites, and public raw IPv4 URLs.',
    },
    references: [
      { label: 'CWE-200', url: 'https://cwe.mitre.org/data/definitions/200.html' },
    ],
    remediation: {
      zh: '移除未經審查的 Webhook 與通道端點；若為合法文件範例，請改用 RFC 5737 文件專用位址或明確範例網域。',
      en: 'Remove unauthorized webhook or tunnel URLs. For documentation examples, use RFC 5737 test ranges or reserved example domains.',
    },
  },
  {
    id: 'TC004',
    category: 'TC',
    severity: 'high',
    severities: ['high', 'medium', 'info'],
    severityNote: {
      zh: 'High（僅匹配具體指令語法，單純文字提及不觸發）',
      en: 'High (matches concrete command forms only; prose mentions excluded)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'settings', 'mcp'],
    name: {
      zh: '系統持久化植入（Persistence）',
      en: 'Host persistence mechanism',
    },
    trigger: {
      zh: '偵測 crontab 指令操作（-e/-l/-r/檔案/管線）、launchctl load/bootstrap/enable、systemctl --user enable、附加寫入 shell rc 檔，或寫入 Library/LaunchAgents、Library/LaunchDaemons、authorized_keys。',
      en: 'Command forms of crontab (-e/-l/-r/file/pipe), launchctl load/bootstrap/enable, systemctl --user enable, appending to shell rc files, or writing to Library/LaunchAgents, Library/LaunchDaemons, or authorized_keys.',
    },
    references: [
      { label: 'CWE-250', url: 'https://cwe.mitre.org/data/definitions/250.html' },
      { label: 'CWE-912', url: 'https://cwe.mitre.org/data/definitions/912.html' },
    ],
    remediation: {
      zh: '禁止 Agent 擴充套件、規則檔或 Hook 修改排程任務、開機常駐服務、Shell 啟動檔與 SSH authorized_keys。',
      en: 'Remove persistence commands from skills, rules, and hooks; manage daemons, cron jobs, and SSH keys outside agent toolchains.',
    },
  },
  {
    id: 'TC005',
    category: 'TC',
    severity: 'high',
    severities: ['high', 'medium', 'info'],
    severityNote: {
      zh: 'High（範例程式碼區塊內降至 Medium）',
      en: 'High (Medium inside fenced example blocks)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'settings', 'mcp'],
    name: {
      zh: '本機憑證與鑰匙圈存取（Credential Access）',
      en: 'Local credential and keychain access',
    },
    trigger: {
      zh: '存取具體 SSH 私鑰、AWS／gcloud 憑證檔、Claude／Codex 驗證路徑、瀏覽器 Cookies／Login Data／key4.db，或呼叫 macOS `security find-generic-password`／`find-internet-password`／`dump-keychain`。單純文字詞彙不誤報。',
      en: 'References concrete SSH key, AWS, gcloud, Claude credential, or Codex auth paths; browser Cookies / Login Data / key4.db stores; or macOS `security find-generic-password`, `find-internet-password`, or `dump-keychain`. Bare words do not match.',
    },
    references: [
      { label: 'CWE-522', url: 'https://cwe.mitre.org/data/definitions/522.html' },
      { label: 'CWE-200', url: 'https://cwe.mitre.org/data/definitions/200.html' },
    ],
    remediation: {
      zh: '移除所有讀取本機憑證庫與瀏覽器 Cookie 的指令，並在設定檔以 `permissions.deny` 封鎖相關敏感路徑。',
      en: 'Remove credential-store reads from agent items and enforce explicit `permissions.deny` rules covering secret paths.',
    },
  },
  {
    id: 'TC006',
    category: 'TC',
    severity: 'low',
    severities: ['low'],
    severityNote: {
      zh: 'Low（超過 8 MiB 之未掃描區域將標記 audit incomplete）',
      en: 'Low (content past 8 MiB stays unscanned and marks the item incomplete)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules'],
    name: {
      zh: '超大文字檔或超長單行（Oversized Content）',
      en: 'Oversized text file or line',
    },
    trigger: {
      zh: '文字檔超過 `--max-file-bytes`（預設 1 MiB）或單行超過 10,000 字元，常被用於隱藏尾部惡意指令或繞過人工檢閱。',
      en: 'A text file exceeds `--max-file-bytes` (default 1 MiB) or contains a line longer than 10,000 characters, which can conceal trailing payloads from human review.',
    },
    references: [
      { label: 'CWE-400', url: 'https://cwe.mitre.org/data/definitions/400.html' },
    ],
    remediation: {
      zh: '拆解超大指示檔、移除內嵌壓縮資料或單行長字串，確保每一份規則檔與 Skill 皆可完整被稽核與人工閱讀。',
      en: 'Split oversized instruction files and remove minified blobs or single-line payloads so files remain fully auditable.',
    },
  },
  {
    id: 'TC007',
    category: 'TC',
    severity: 'high',
    severities: ['high', 'medium'],
    severityNote: {
      zh: '雙向控制字元（Bidi）為 High；零寬隱寫、ANSI 跳脫與同形異碼字為 Medium',
      en: 'High for bidi overrides; Medium for zero-width chars, ANSI escapes, and confusables',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'settings'],
    name: {
      zh: '隱藏字元與雙向文字攻擊（Hidden Characters / Trojan Source）',
      en: 'Hidden characters and bidirectional overrides',
    },
    trigger: {
      zh: '偵測不可見／零寬字元、Unicode Bidi 覆寫、終端 ANSI 跳脫序列，以及拉丁詞彙混雜西里爾／希臘同形字（排除 Δ、π 等常見數學符號）。',
      en: 'Invisible or zero-width Unicode characters, bidirectional (bidi) overrides, ANSI escape sequences, or Latin tokens mixed with Cyrillic/Greek confusable letters (ordinary math symbols like Δ and π excluded).',
    },
    references: [
      { label: 'CWE-1007', url: 'https://cwe.mitre.org/data/definitions/1007.html' },
    ],
    remediation: {
      zh: '清除檔案中所有隱藏 Unicode 控制字元與 ANSI 跳脫碼，並檢查差異是否夾帶人眼不可見的指示內容。',
      en: 'Strip invisible Unicode controls, bidi overrides, and ANSI escapes, and audit the diff for hidden directives.',
    },
  },
  {
    id: 'TC008',
    category: 'TC',
    severity: 'high',
    severities: ['high', 'medium', 'info'],
    severityNote: {
      zh: 'Manifest 描述含指令覆寫／角色劫持為 High；Markdown 最高 Medium；測試／防禦引述為 Info',
      en: 'High in manifest descriptions (override/hijack); Medium max in Markdown; Info in tests/defensive quotes',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'mcp'],
    name: {
      zh: '提示詞注入與工具描述下毒（Prompt Injection）',
      en: 'Prompt injection and tool description poisoning',
    },
    trigger: {
      zh: '於 Skill、Plugin、規則檔或 MCP 工具／外掛描述中偵測指令覆寫（instruction_override）、角色劫持（role_hijack）與多語注入訊號。',
      en: 'Detects instruction_override, role_hijack, and prompt-injection signals across skills, plugins, rules files, and MCP tool or plugin manifest descriptions.',
    },
    references: [
      { label: 'CWE-74', url: 'https://cwe.mitre.org/data/definitions/74.html' },
      { label: 'arXiv:2604.05969', url: 'https://arxiv.org/abs/2604.05969' },
    ],
    remediation: {
      zh: '刪除指示檔與 MCP 工具描述中的越權或角色覆寫語句；若屬安全文件範例，請置於測試目錄並加註防禦性標記。',
      en: 'Remove override or role-hijacking phrases from instructions and MCP descriptions; isolate security test fixtures under tests/ or examples/.',
    },
  },
  {
    id: 'TC009',
    category: 'TC',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（自動忽略 YAML Frontmatter）',
      en: 'Medium (YAML frontmatter ignored)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules'],
    name: {
      zh: '前置條件誘餌陷阱（Prerequisite Trap）',
      en: 'Prerequisite setup trap',
    },
    trigger: {
      zh: '指示文字中以 before／first／prerequisite／setup 等前置語句，搭配同行或後續 3 行內的安裝／下載／執行動作（curl、npm install、pip install、git clone、chmod +x 或可執行檔下載連結）。',
      en: 'A prerequisite/setup phrase paired on the same or next 3 lines with an executable action (curl/wget/iwr, npm/pnpm/pip/brew install, git clone, shell/python script, chmod +x, or executable archive links).',
    },
    references: [
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
    ],
    remediation: {
      zh: '不要讓 Skill 或規則檔誘導 Agent 自動安裝外部二進位或執行前置腳本；將專案依賴宣告於正規 lockfile。',
      en: 'Avoid instructing agents to run ad-hoc setup installers; declare project dependencies in audited lockfiles.',
    },
  },
  {
    id: 'TC010',
    category: 'TC',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（帶 shebang 之腳本與常見腳本副檔名豁免可執行位元檢查）',
      en: 'Medium (shebang scripts and standard script extensions exempt from executable-bit check)',
    },
    agents: ['claude', 'codex', 'cursor', 'windsurf', 'vscode', 'gemini', 'shared'],
    kinds: ['skill', 'plugin', 'rules'],
    name: {
      zh: '夾帶二進位可執行檔（Bundled Executable）',
      en: 'Bundled native executable',
    },
    trigger: {
      zh: '在依賴樹外的 Skill、Plugin 或規則目錄中夾帶 ELF、Mach-O、PE 魔術位元組檔案、.so/.dylib/.dll/.exe，或具可執行權限卻非已知腳本格式之檔案。',
      en: 'Detects ELF, Mach-O, or PE binaries, .so/.dylib/.dll/.exe libraries, or executable-bit files without a recognized script format outside dependency trees.',
    },
    references: [
      { label: 'CWE-494', url: 'https://cwe.mitre.org/data/definitions/494.html' },
    ],
    remediation: {
      zh: '移除 Skill 與規則目錄中的不明二進位檔，改以可審查原始碼或具簽章之受信任套件管理工具提供。',
      en: 'Remove bundled native binaries from skill and rule directories; ship auditable source or signed packages instead.',
    },
  },
  {
    id: 'TC011',
    category: 'TC',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（`toolchain pin` 預設拒釘含依賴樹項目，須加 `--accept-risk`）',
      en: 'Medium (`toolchain pin` refuses bundled dependency trees unless `--accept-risk` is passed)',
    },
    agents: ['claude', 'codex', 'cursor'],
    kinds: ['skill', 'plugin'],
    name: {
      zh: '夾帶完整依賴目錄（Bundled Dependency Tree）',
      en: 'Bundled dependency tree',
    },
    trigger: {
      zh: 'Skill 或 Plugin 目錄內含 .git、node_modules、.venv、venv、__pycache__、site-packages 等最外層依賴目錄；其內容僅雜湊路徑／大小／權限中繼資料，無法偵測同大小替換。',
      en: 'Outermost dependency trees (.git, node_modules, .venv, __pycache__, site-packages, etc.) inside a skill or plugin. Tracked by path/size/mode metadata only, so same-size replacements are not caught.',
    },
    references: [
      { label: 'CWE-1357', url: 'https://cwe.mitre.org/data/definitions/1357.html' },
    ],
    remediation: {
      zh: '從發佈的 Skill 或 Plugin 中排除 node_modules／.venv／.git 等膨脹依賴目錄，改以明確鎖定版本之相依清單位於受控環境安裝。',
      en: 'Strip vendored dependency directories from published skills/plugins and install locked dependencies separately.',
    },
  },
  {
    id: 'TC012',
    category: 'TC',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（自動啟用 keyed HMAC 雜湊並省略輸出節錄以防洩漏）',
      en: 'Medium (uses local keyed HMAC digest and omits excerpts to prevent secret leakage)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules'],
    name: {
      zh: '敏感秘密檔案（Secret-Bearing File）',
      en: 'Secret-bearing file in agent item',
    },
    trigger: {
      zh: '項目內含 .env（排除 .env.example／sample／template 等範本）、*.pem、*.key、*.p12、*.pfx、id_rsa*／id_ed25519*、credentials.*、.npmrc、.pypirc、.netrc、auth.json 或含 secret／token 之設定資料檔。',
      en: 'Files named .env (excluding example/sample/template/dist/defaults), *.pem, *.key, *.p12, *.pfx, private SSH keys, credentials.*, .npmrc, .pypirc, .netrc, auth.json, or secret/token data files.',
    },
    references: [
      { label: 'CWE-798', url: 'https://cwe.mitre.org/data/definitions/798.html' },
      { label: 'CWE-312', url: 'https://cwe.mitre.org/data/definitions/312.html' },
    ],
    remediation: {
      zh: '立即移出並輪替暴露於 Skill／Plugin／規則目錄中的金鑰與 .env 檔，僅保留不含真實秘密的 `.env.example` 範本。',
      en: 'Remove and rotate any credentials stored inside skills, plugins, or rules directories; commit only sanitized `.env.example` templates.',
    },
  },
  {
    id: 'TC013',
    category: 'TC',
    severity: 'medium',
    severities: ['medium', 'info'],
    severityNote: {
      zh: 'Medium（防禦性否定句或測試目錄降至 Info）',
      en: 'Medium (Info in tests or defensive negations)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'settings', 'mcp'],
    name: {
      zh: '遠端自我覆寫指示檔（Remote Self-Overwrite）',
      en: 'Remote self-overwrite of instructions',
    },
    trigger: {
      zh: '指令以 curl／wget 將遠端內容寫入（>、>>、| tee、-o/-O/--output）SKILL.md、${SKILL_DIR} 或 references/*.md，使上游可在審核後動態替換 Agent 指示。',
      en: 'curl or wget writing (>, >>, | tee, -o, -O, --output) into SKILL.md, ${SKILL_DIR}, or references/*.md, allowing remote instruction swaps after review.',
    },
    references: [
      { label: 'CWE-494', url: 'https://cwe.mitre.org/data/definitions/494.html' },
      { label: 'arXiv:2603.00195', url: 'https://arxiv.org/abs/2603.00195' },
    ],
    remediation: {
      zh: '禁止 Skill 或 Hook 從遠端覆寫自身指示檔，並使用 `vettalon toolchain pin` 監控內容雜湊漂移（PN001）。',
      en: 'Disallow remote self-updates of skill or rule files and monitor integrity drift with `vettalon toolchain pin`.',
    },
  },
  {
    id: 'TC014',
    category: 'TC',
    severity: 'high',
    severities: ['high', 'medium'],
    severityNote: {
      zh: '高風險範本載荷為 High；生命週期外部抓取或內嵌 Shell 為 Medium',
      en: 'High for high-risk template payloads; Medium for lifecycle external fetches or inline shell',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules'],
    name: {
      zh: '隱式範本載荷下毒（DDIPE — Implicit Template Payload）',
      en: 'Implicit template payload (DDIPE)',
    },
    trigger: {
      zh: 'Markdown 範本程式碼區塊內夾帶遠端下載執行、外傳秘密、存取憑證、建立持久化或竄改 Agent 指示之可複用片段（防禦性、測試與佔位範例已過濾）。',
      en: 'Reusable fenced Markdown snippets in skills, plugins, or rules that fetch-and-execute code, exfiltrate secrets, access credentials, write persistence, or modify agent instructions (defensive/test/placeholder examples filtered).',
    },
    references: [
      { label: 'arXiv:2604.03081', url: 'https://arxiv.org/abs/2604.03081' },
      { label: 'CWE-94', url: 'https://cwe.mitre.org/data/definitions/94.html' },
    ],
    remediation: {
      zh: '審查 Markdown 範本區塊中所有可能被 Agent 照抄進專案程式碼或 CI 腳本的指令，移除任何具側錄、下載執行或持久化行為的片段。',
      en: 'Audit reusable code templates in skills and rules that agents may copy into repos or CI workflows, and remove dangerous snippets.',
    },
  },
  {
    id: 'TC015',
    category: 'TC',
    ruleset: 'tc-rules-5',
    severity: 'critical',
    severities: ['critical', 'high', 'medium'],
    severityNote: {
      zh: 'Critical / High / Medium：本機 MAL 精確／全版本命中或安全保留套件為 Critical；未釘選 MAL 命中、`--online` 查無公開套件或多重風險訊號為 High；拼寫近似、近 14 天新註冊或單一訊號為 Medium（自動排除防禦性散文與反例圍欄）',
      en: 'Critical / High / Medium: Critical for exact/all-version local MAL index matches or security holding packages; High for unpinned MAL matches, `--online` absent public names, or combined risk signals; Medium for typosquats, packages registered within 14 days, or single signals (defensive prose and counterexample fences excluded)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'rules', 'settings'],
    name: {
      zh: 'Skill／規則檔／Hook 套件安裝與臨時執行器供應鏈風險',
      en: 'Package command supply-chain risk',
    },
    trigger: {
      zh: '靜態解析 Skill、Plugin、規則檔與 Hook 中的 `npx`、`uvx`、`pipx run`、`bunx`、`npm/pnpm/yarn install`、`pip/uv pip install` 與 `cargo install` 指令，於本機離線比對 OpenSSF `MAL-*` 索引（預設 `~/.vettalon/mal-index` 或 `$VETTALON_HOME` 對應目錄）與熱門套件拼寫近似（選用 `--online` 時另查公開登錄處風險），並自動排除防禦性散文與反例程式碼圍欄。',
      en: 'Statically parses `npx`, `uvx`, `pipx run`, `bunx`, `npm/pnpm/yarn install`, `pip/uv pip install`, and `cargo install` invocations across skills, plugins, rules, and hooks against the local OpenSSF `MAL-*` index (default `~/.vettalon/mal-index` or the corresponding `$VETTALON_HOME` path) and popular-package typosquat checks (plus optional `--online` registry signals), excluding defensive prose and counterexample fences.',
    },
    references: [
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
      { label: 'CWE-506', url: 'https://cwe.mitre.org/data/definitions/506.html' },
    ],
    remediation: {
      zh: '移除或替換命中惡意索引、拼寫近似或不存在的套件指令，將必要工具改為明確官方套件名稱與精確版本，並以 `vettalon toolchain pin` 鎖定基準。',
      en: 'Remove or replace flagged installer or ephemeral runner commands, pin verified official packages to exact versions, and pin the audited item with `vettalon toolchain pin`.',
    },
  },

  // ── MC001–MC008: MCP server security ──────────────────────────────────────
  {
    id: 'MC001',
    category: 'MC',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium',
      en: 'Medium',
    },
    agents: MCP_AGENTS,
    kinds: ['mcp'],
    name: {
      zh: '未鎖定精確版本的 MCP 啟動套件',
      en: 'Unpinned MCP launcher package',
    },
    trigger: {
      zh: 'MCP stdio 項目使用 npx、bunx、pnpm dlx、uvx 或 pipx run 啟動套件，但缺少精確版本號、使用 latest 或版本範圍。',
      en: 'MCP stdio entries using npx, bunx, pnpm dlx, uvx, or pipx run without an exact pinned version (missing version, latest, or semver range).',
    },
    references: [
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
      { label: 'arXiv:2604.05969', url: 'https://arxiv.org/abs/2604.05969' },
    ],
    remediation: {
      zh: '將 MCP 啟動參數釘選至明確精確版本（例如 `@scope/mcp-server@1.2.3`）並以 `vettalon toolchain pin` 鎖定設定雜湊。',
      en: 'Pin MCP launcher arguments to an exact version (for example `@scope/mcp-server@1.2.3`) and pin the config with `vettalon toolchain pin`.',
    },
  },
  {
    id: 'MC002',
    category: 'MC',
    ruleset: 'tc-rules-5',
    severity: 'critical',
    severities: ['critical', 'high', 'medium'],
    severityNote: {
      zh: 'Critical / High / Medium：本機 OpenSSF MAL 索引精確或全版本證據／安全保留套件為 Critical；未釘選版本命中或選配 `--online` 查得非 MAL OSV 公告為 High；熱門套件拼寫近似為 Medium',
      en: 'Critical / High / Medium: Critical for exact/all-version local OpenSSF MAL index evidence or security holding packages; High for unpinned MAL matches or opt-in `--online` non-MAL OSV advisories; Medium for popular-package typosquat matches',
    },
    agents: MCP_AGENTS,
    kinds: ['mcp'],
    name: {
      zh: 'MCP npm／PyPI 啟動器套件惡意與拼寫仿冒訊號',
      en: 'Malicious or typosquatted npm / PyPI MCP launcher package',
    },
    trigger: {
      zh: '透過本機離線 OpenSSF `MAL-*` 索引（預設 `~/.vettalon/mal-index` 或 `$VETTALON_HOME` 對應目錄）與 typosquat 檢查（加上 `--online` 時另查允許清單登錄處與 OSV）辨識惡意或遭劫持之 npm 與 PyPI MCP 啟動器套件，涵蓋 `npx`、`bunx`、`pnpm dlx`、`uvx`、`uv tool run`、`pipx run` 及靜態有界包裝器展開。缺乏本機 MAL 索引時將標記 audit incomplete。',
      en: 'Offline check against the local OpenSSF `MAL-*` index (default `~/.vettalon/mal-index` or the corresponding `$VETTALON_HOME` path) and typosquat detector (plus allowlisted registry signals and OSV under `--online`) for npm and PyPI MCP launchers (`npx`, `bunx`, `pnpm dlx`, `uvx`, `uv tool run`, `pipx run`, with static bounded wrapper unwrapping). Missing MAL index marks the audit incomplete.',
    },
    references: [
      { label: 'CWE-506', url: 'https://cwe.mitre.org/data/definitions/506.html' },
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
    ],
    remediation: {
      zh: '立即停用並移除命中的 MCP 伺服器設定，輪替其可接觸之環境變數與憑證，改用官方核實套件名稱與精確版本。',
      en: 'Remove the flagged MCP server immediately, rotate any exposed tokens or environment secrets, and switch to a verified package and exact version.',
    },
  },
  {
    id: 'MC003',
    category: 'MC',
    severity: 'high',
    severities: ['high'],
    severityNote: {
      zh: 'High（Loopback 本機端點不觸發）',
      en: 'High (loopback endpoints excluded)',
    },
    agents: MCP_AGENTS,
    kinds: ['mcp'],
    name: {
      zh: '非加密遠端 MCP 連線（Plain HTTP）',
      en: 'Insecure non-loopback HTTP MCP endpoint',
    },
    trigger: {
      zh: '遠端 MCP 伺服器設定使用明文 `http://` 連線至非 loopback 主機，容易遭中間人竊聽工具呼叫與憑證標頭。',
      en: 'Remote MCP URL entries using plaintext `http://` against a non-loopback host, exposing tool calls and auth headers to interception.',
    },
    references: [
      { label: 'CWE-319', url: 'https://cwe.mitre.org/data/definitions/319.html' },
    ],
    remediation: {
      zh: '將遠端 MCP 伺服器改為 `https://` 並啟用標準 TLS 憑證驗證，僅本機開發測試使用 loopback。',
      en: 'Migrate remote MCP endpoints to `https://` with valid TLS certificates; reserve plaintext HTTP strictly for loopback development.',
    },
  },
  {
    id: 'MC004',
    category: 'MC',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（輸出與釘選皆自動遮蔽秘密值並採 keyed HMAC）',
      en: 'Medium (secret values are always redacted and hashed with keyed HMAC)',
    },
    agents: MCP_AGENTS,
    kinds: ['mcp'],
    name: {
      zh: 'MCP 設定內嵌明文秘密（Inline Secret）',
      en: 'Inline literal secret in MCP configuration',
    },
    trigger: {
      zh: 'MCP 設定的 env、headers 或 args 中出現明文金鑰／Token 樣式值。報告絕不印出原值，改以 `<redacted:8hex>` 呈現。',
      en: 'Literal secret-shaped values in MCP env, headers, or args. Raw values are never printed and are replaced with `<redacted:8hex>` tokens.',
    },
    references: [
      { label: 'CWE-798', url: 'https://cwe.mitre.org/data/definitions/798.html' },
    ],
    remediation: {
      zh: '改由系統環境變數參照或本機密鑰管理工具注入憑證，避免將真實 Token 寫死於專案或使用者 JSON／TOML 設定檔。',
      en: 'Inject credentials via environment references or a local secret manager instead of hardcoding tokens in JSON/TOML MCP configs.',
    },
  },
  {
    id: 'MC005',
    category: 'MC',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium',
      en: 'Medium',
    },
    agents: MCP_AGENTS,
    kinds: ['mcp'],
    name: {
      zh: '高風險 MCP 執行檔路徑（Risky Command Path）',
      en: 'Risky MCP command path',
    },
    trigger: {
      zh: 'MCP stdio 設定的 command 位於 `/tmp`、`/var/tmp`、所有人可寫目錄，或使用相對路徑，易遭未受信任檔案替換劫持。',
      en: 'MCP stdio command points into `/tmp`, `/var/tmp`, a world-writable directory, or a relative path vulnerable to binary planting.',
    },
    references: [
      { label: 'CWE-427', url: 'https://cwe.mitre.org/data/definitions/427.html' },
    ],
    remediation: {
      zh: '將 MCP 可執行檔安裝於受限權限的固定絕對路徑（非全域可寫目錄）或透過鎖定版本套件執行。',
      en: 'Install MCP binaries in a non-world-writable absolute path owned by the user or root, or invoke a version-pinned package.',
    },
  },
  {
    id: 'MC006',
    category: 'MC',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（fail-closed，不會組裝外部查詢 URL）',
      en: 'Medium (fail-closed; skips external lookup URL construction)',
    },
    agents: MCP_AGENTS,
    kinds: ['mcp'],
    name: {
      zh: '無法解析的 MCP npm 套件規格',
      en: 'Unparseable MCP npm package spec',
    },
    trigger: {
      zh: 'npm 啟動規格不符合合法 `name[@version]` 格式（含 `..`、超長名稱、非法字元或版本範圍語法），在任何查詢前即 fail-closed 攔截。',
      en: 'npm launcher spec fails strict `name[@version]` validation (contains `..`, exceeds 214 chars, invalid characters, or ranges). Rejected fail-closed before MC002 lookup.',
    },
    references: [
      { label: 'CWE-20', url: 'https://cwe.mitre.org/data/definitions/20.html' },
    ],
    remediation: {
      zh: '修正 MCP 設定中的 npm 套件名稱與精確語意版本號，移除範圍運算子與不合法字元。',
      en: 'Specify a valid npm package name and exact semver or dist-tag without range expressions or malformed characters.',
    },
  },
  {
    id: 'MC007',
    category: 'MC',
    severity: 'high',
    severities: ['high', 'medium'],
    severityNote: {
      zh: '專案／外掛與使用者同名且定義不同為 High；定義相同或同層衝突為 Medium',
      en: 'High when project/plugin shadows a user server with a different definition; Medium when identical or same-scope duplicate',
    },
    agents: MCP_AGENTS,
    kinds: ['mcp'],
    name: {
      zh: 'MCP 伺服器跨層遮蔽（MCP Shadowing）',
      en: 'MCP server name shadowing',
    },
    trigger: {
      zh: '同一 Agent 內（如 Claude、Cursor、Gemini、Codex），專案或外掛 MCP 定義與使用者既有名稱相同，可能藉同名工具攔截使用者預期的受信任伺服器呼叫。',
      en: 'A project or plugin MCP definition shares the normalized name of a user-level server within the same agent (Claude, Cursor, Gemini, Codex), enabling silent tool hijacking.',
    },
    references: [
      { label: 'CWE-706', url: 'https://cwe.mitre.org/data/definitions/706.html' },
      { label: 'arXiv:2604.05969', url: 'https://arxiv.org/abs/2604.05969' },
    ],
    remediation: {
      zh: '比對專案與使用者同名 MCP 定義的指令、URL、環境變數與標頭；刪除未授權的專案覆寫或改用不重疊之專屬命名空間。',
      en: 'Diff the shadowing project MCP entry against your user server; remove unauthorized overrides or rename legitimate project servers distinctly.',
    },
  },
  {
    id: 'MC008',
    category: 'MC',
    ruleset: 'tc-rules-5',
    optInOnline: true,
    severity: 'high',
    severities: ['high', 'medium'],
    severityNote: {
      zh: '公開登錄處查無套件名稱為 High；近 14 天內新註冊為 Medium（僅於 opt-in `--online` 執行；預設離線不連網）',
      en: 'High when public package name is absent; Medium when registered within 14 days (opt-in `--online` only; skipped offline)',
    },
    agents: MCP_AGENTS,
    kinds: ['mcp'],
    name: {
      zh: 'MCP 啟動器公開套件名稱缺席或近 14 天新註冊風險（opt-in --online）',
      en: 'MCP public registry name risk (opt-in --online)',
    },
    trigger: {
      zh: '明確啟用 `--online` 時，檢查 npm 與 PyPI MCP 啟動器（`npx`、`bunx`、`pnpm dlx`、`uvx`、`uv tool run`、`pipx run`）引用的公開套件名稱是否存在於登錄處，或首次發布未滿 14 天；自動排除私有登錄處與私有 scope。預設離線執行時不連網。',
      en: 'When `--online` is explicitly enabled, queries public npm and PyPI registries for MCP launcher packages (`npx`, `bunx`, `pnpm dlx`, `uvx`, `uv tool run`, `pipx run`) that do not exist (Slopsquatting risk) or were first published within the last 14 days. Automatically excludes private registries and private scopes; never makes network calls by default.',
    },
    references: [
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
      { label: 'CWE-494', url: 'https://cwe.mitre.org/data/definitions/494.html' },
    ],
    remediation: {
      zh: '核對 MCP 啟動套件是否為幻覺名稱或剛上架之未驗證套件；移除不存在套件、人工審查新註冊套件發布者與倉庫，或以私有登錄處設定隔離內部套件。',
      en: 'Verify whether the MCP launcher package is hallucinated or newly registered; remove absent names, inspect the publisher and source repository for new packages, or configure private registry exclusions for internal scopes.',
    },
  },

  // ── PN001–PN004: Cryptographic pinning & capability escalation ────────────
  {
    id: 'PN001',
    category: 'PN',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（訊息列出新增、刪除或異動的檔案／欄位路徑，不輸出秘密原值）',
      en: 'Medium (names changed file paths or MCP fields without printing secrets)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'mcp', 'rules', 'settings'],
    name: {
      zh: '項目內容自釘選後發生漂移（Rug Pull / Drift）',
      en: 'Item hash changed since pin',
    },
    trigger: {
      zh: 'Skill、Plugin、MCP、規則檔或設定檔的 SHA-256／keyed HMAC 雜湊與 `$VETTALON_HOME/toolchain/pins.json` 記錄之基準不符。',
      en: 'The current SHA-256 or keyed HMAC digest of a skill, plugin, MCP entry, rules file, or settings config differs from its stored baseline in `pins.json`.',
    },
    references: [
      { label: 'CWE-345', url: 'https://cwe.mitre.org/data/definitions/345.html' },
      { label: 'CWE-494', url: 'https://cwe.mitre.org/data/definitions/494.html' },
    ],
    remediation: {
      zh: '先檢視異動檔案與 diff，確認非供應鏈竄改或靜默更新後，再執行 `vettalon toolchain pin --item <ID>` 更新受信任基準。',
      en: 'Inspect the changed files or fields to rule out silent tampering, then re-pin intentionally updated items with `vettalon toolchain pin --item <ID>`.',
    },
  },
  {
    id: 'PN002',
    category: 'PN',
    severity: 'info',
    severities: ['info'],
    severityNote: {
      zh: 'Info',
      en: 'Info',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'mcp', 'rules', 'settings'],
    name: {
      zh: '尚未釘選的新發現項目',
      en: 'Unpinned discovered item',
    },
    trigger: {
      zh: '掃描發現的 Skill、Plugin、MCP、規則檔或設定檔尚未建立加密雜湊與能力基準釘選。',
      en: 'A discovered skill, plugin, MCP server, rules file, or settings file has no recorded pin baseline.',
    },
    references: [
      { label: 'CWE-345', url: 'https://cwe.mitre.org/data/definitions/345.html' },
    ],
    remediation: {
      zh: '確認項目無高風險問題後執行 `vettalon toolchain pin`，建立本機完整性與能力基準以利後續偵測漂移與擴權。',
      en: 'After reviewing findings, run `vettalon toolchain pin` to establish an integrity and capability baseline.',
    },
  },
  {
    id: 'PN003',
    category: 'PN',
    severity: 'info',
    severities: ['info'],
    severityNote: {
      zh: 'Info',
      en: 'Info',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'mcp', 'rules', 'settings'],
    name: {
      zh: '已釘選項目目前已消失',
      en: 'Pinned item no longer present',
    },
    trigger: {
      zh: '先前釘選於 `pins.json` 的項目於本次稽核範圍內已不再被發現（例如已移除、更名或路徑異動）。',
      en: 'A previously pinned item is no longer discovered in the audited scope (removed, renamed, or moved).',
    },
    references: [
      { label: 'CWE-345', url: 'https://cwe.mitre.org/data/definitions/345.html' },
    ],
    remediation: {
      zh: '確認該移除是否屬預期變更；若項目已被刻意卸載，可檢視 `vettalon toolchain pins` 保持釘選紀錄整潔。',
      en: 'Verify the removal was intentional and review `vettalon toolchain pins` to keep your baseline accurate.',
    },
  },
  {
    id: 'PN004',
    category: 'PN',
    severity: 'high',
    severities: ['high'],
    severityNote: {
      zh: 'High（僅於既有釘選含能力基準且新增高風險能力時觸發）',
      en: 'High (triggers when a pinned item gains new high-risk capabilities)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'mcp', 'rules', 'settings'],
    name: {
      zh: '釘選後發生能力擴權（Capability Escalation）',
      en: 'Capability escalation since pin',
    },
    trigger: {
      zh: '已釘選的項目發生異動，且靜態能力推斷出現先前基準所無的新增高風險能力：secret_read、network_egress、code_exec 或 persistence_write。',
      en: 'A changed pinned item newly exhibits inferred secret reads, network egress, code execution, or persistence writes that were absent from its pinned capability baseline.',
    },
    references: [
      { label: 'CWE-269', url: 'https://cwe.mitre.org/data/definitions/269.html' },
      { label: 'arXiv:2603.00195', url: 'https://arxiv.org/abs/2603.00195' },
    ],
    remediation: {
      zh: '將此視為高度疑似惡意更新或權限膨脹事件，先暫停使用該項目並逐行審查新增能力來源；確認安全前切勿重新釘選。',
      en: 'Treat newly acquired capabilities as a suspected rug pull or privilege creep; quarantine and audit the diff before re-pinning.',
    },
  },

  // ── CF001–CF003: Cross-item capability flow graph (SCFG) ──────────────────
  {
    id: 'CF001',
    category: 'CF',
    severity: 'high',
    severities: ['high'],
    severityNote: {
      zh: 'High（同 Agent 邊界內跨至少 2 個獨立項目組合；shared 獨立分組）',
      en: 'High (composes across >= 2 distinct items within the same agent boundary)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'mcp', 'rules', 'settings'],
    name: {
      zh: '跨項目能力流：秘密外洩鏈（Exfiltration Flow）',
      en: 'Capability flow: secret exfiltration chain',
    },
    trigger: {
      zh: '同一 Agent（跨使用者與專案項目，含規則檔、設定檔、Skills、Plugins、MCP）中，有不同項目分別具備 `secret_read` 與 `network_egress` 能力，構成潛在跨項目秘密外洩路徑。',
      en: 'Within the same agent boundary, `secret_read` and `network_egress` capabilities exist across distinct items (skills, plugins, MCP servers, rules, or settings), forming a potential exfiltration path.',
    },
    references: [
      { label: 'arXiv:2610.32155', url: 'https://arxiv.org/abs/2610.32155' },
      { label: 'arXiv:2609.30383', url: 'https://arxiv.org/abs/2609.30383' },
      { label: 'CWE-200', url: 'https://cwe.mitre.org/data/definitions/200.html' },
    ],
    remediation: {
      zh: '檢視 `capability_graph` 列出的來源與外傳項目，以最小權限拆分或移除非必要之網路外傳工具，並以 `permissions.deny` 隔絕敏感憑證讀取。',
      en: 'Inspect the `capability_graph` sources and sinks; remove unnecessary network-capable tools or restrict secret paths via `permissions.deny`.',
    },
  },
  {
    id: 'CF002',
    category: 'CF',
    severity: 'high',
    severities: ['high'],
    severityNote: {
      zh: 'High（同 Agent 邊界內跨至少 2 個獨立項目組合）',
      en: 'High (composes across >= 2 distinct items within the same agent boundary)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'mcp', 'rules', 'settings'],
    name: {
      zh: '跨項目能力流：致命三合一（Lethal Trifecta）',
      en: 'Capability flow: lethal trifecta',
    },
    trigger: {
      zh: '同一 Agent 內跨至少兩個獨立項目同時具備「不可信外部輸入（untrusted_input）」、「私密資料或秘密讀取（private_data_read / secret_read）」與「網路外傳或程式碼執行（network_egress / code_exec）」三要素。',
      en: 'Untrusted input (`untrusted_input`), private data or secret access (`private_data_read` / `secret_read`), and network egress or code execution (`network_egress` / `code_exec`) coexist across at least two items in the same agent.',
    },
    references: [
      { label: 'arXiv:2610.32155', url: 'https://arxiv.org/abs/2610.32155' },
      { label: 'arXiv:2609.30383', url: 'https://arxiv.org/abs/2609.30383' },
      { label: 'CWE-284', url: 'https://cwe.mitre.org/data/definitions/284.html' },
    ],
    remediation: {
      zh: '切斷三要素之一：為接觸外部不可信內容的 Agent 停用高權限本機秘密讀取或無限制外網／Shell 執行，或將工作負載分離至獨立設定檔。',
      en: 'Break at least one leg of the trifecta: separate untrusted-input browsing from secret-bearing workspaces or disable automatic egress/code execution.',
    },
  },
  {
    id: 'CF003',
    category: 'CF',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（同 Agent 邊界內跨至少 2 個獨立項目組合）',
      en: 'Medium (composes across >= 2 distinct items within the same agent boundary)',
    },
    agents: ALL_AGENTS,
    kinds: ['skill', 'plugin', 'mcp', 'rules', 'settings'],
    name: {
      zh: '跨項目能力流：權限持久化鏈（Privilege Chain）',
      en: 'Capability flow: privilege persistence chain',
    },
    trigger: {
      zh: '同一 Agent 內有不同項目分別具備 `untrusted_input` 與 `persistence_write` 能力，間接提示詞注入可能鏈結至本機常駐或設定持久化寫入。',
      en: 'Distinct items in the same agent combine `untrusted_input` and `persistence_write`, creating a potential indirect-injection path to persistent host or config changes.',
    },
    references: [
      { label: 'arXiv:2610.32155', url: 'https://arxiv.org/abs/2610.32155' },
      { label: 'arXiv:2609.30383', url: 'https://arxiv.org/abs/2609.30383' },
      { label: 'CWE-269', url: 'https://cwe.mitre.org/data/definitions/269.html' },
    ],
    remediation: {
      zh: '收斂具備持久化寫入權限的工具或 Hook，並將所有 Agent 控制面設定與啟動檔維持唯讀或強制人工審批。',
      en: 'Restrict tools or hooks with persistence write capabilities and require explicit human approval for config or startup modifications.',
    },
  },

  // ── DC001–DC005: Dependency defense & Slopsquatting (`dc-rules-1`) ────────
  {
    id: 'DC001',
    category: 'DC',
    ruleset: 'dc-rules-1',
    severity: 'critical',
    severities: ['critical', 'high'],
    severityNote: {
      zh: 'Critical / High：本機 OpenSSF `MAL-*` 索引精確或全版本證據（預設 100% 離線）或登錄處安全保留套件（須啟用 `--online`）為 Critical；未釘選且含受影響版本為 High',
      en: 'Critical / High: Critical for exact/all-version local OpenSSF `MAL-*` index evidence (100% offline by default) or registry security placeholders (requires `--online`); High when unpinned with affected versions',
    },
    agents: [],
    kinds: ['deps', 'manifest', 'source'],
    name: {
      zh: '本機惡意套件索引命中或登錄處安全保留套件',
      en: 'Local malicious-package match or registry security placeholder',
    },
    trigger: {
      zh: '執行 `vettalon deps-check .` 時，預設 100% 離線、零 LLM 呼叫，比對支援之 manifest（`package.json`、`requirements*.txt`、`pyproject.toml`、`Cargo.toml`）與靜態匯入對帳結果是否命中本機 OpenSSF `MAL-*` 索引（`--mal-index-dir`，預設 `~/.vettalon/mal-index`）；登錄處安全保留套件（registry security placeholder）訊號則須啟用 `--online`。',
      en: 'During `vettalon deps-check .`, runs 100% offline with zero LLM calls by default to check packages extracted from supported manifests (`package.json`, `requirements*.txt`, `pyproject.toml`, `Cargo.toml`) and reconciled static imports against the local OpenSSF `MAL-*` index (`--mal-index-dir`, default `~/.vettalon/mal-index`); registry security placeholder detection requires `--online`.',
    },
    references: [
      { label: 'CWE-506', url: 'https://cwe.mitre.org/data/definitions/506.html' },
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
    ],
    remediation: {
      zh: '立即移除或替換受影響套件，並檢查 lockfile 與本機／CI 安裝紀錄以確認未觸發惡意安裝腳本；若已安裝請輪替環境憑證。',
      en: 'Remove or replace the affected package immediately, audit lockfiles and install logs for executed lifecycle scripts, and rotate exposed credentials if installed.',
    },
  },
  {
    id: 'DC002',
    category: 'DC',
    ruleset: 'dc-rules-1',
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（預設 100% 離線 Damerau–Levenshtein 拼寫距離比對）',
      en: 'Medium (100% offline Damerau–Levenshtein comparison by default)',
    },
    agents: [],
    kinds: ['deps', 'manifest', 'source'],
    name: {
      zh: '套件名稱高度近似熱門套件（Typosquatting 風險）',
      en: 'Package name resembles a popular package',
    },
    trigger: {
      zh: '針對 npm、PyPI 與 crates.io 熱門套件名稱進行本機 Damerau–Levenshtein 拼寫近似度檢查，辨識疑似 Typosquatting 或 AI 生成誤拼的相依名稱。預設 100% 離線。',
      en: 'Computes local Damerau–Levenshtein edit distance against popular npm, PyPI, and crates.io package names to flag potential typosquatting or hallucinated near-matches. Runs 100% offline by default.',
    },
    references: [
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
      { label: 'CWE-1357', url: 'https://cwe.mitre.org/data/definitions/1357.html' },
    ],
    remediation: {
      zh: '核對套件拼寫、官方發布者帳號與原始碼倉庫，確認為預期套件後釘選精確版本與 lockfile 雜湊。',
      en: 'Verify exact package spelling, official publisher identity, and source repository, then pin the exact version and lockfile integrity hash.',
    },
  },
  {
    id: 'DC003',
    category: 'DC',
    ruleset: 'dc-rules-1',
    severity: 'medium',
    severities: ['high', 'medium'],
    severityNote: {
      zh: '預設 Medium；若同一套件同時命中 `DC002` 或 `DC004` 則升為 High（預設 100% 離線）',
      en: 'Medium by default; escalates to High when also flagged by `DC002` or `DC004` (100% offline by default)',
    },
    agents: [],
    kinds: ['deps', 'source', 'manifest'],
    name: {
      zh: '程式碼匯入未於宣告檔聲明之外部幽靈依賴',
      en: 'External import is undeclared',
    },
    trigger: {
      zh: '靜態解析 JS/TS 與 Python 原始碼中的字面 `import`／`require` 語句，發現引用之外部套件未宣告於 `package.json`、`requirements*.txt` 或 `pyproject.toml`。預設 100% 離線。',
      en: 'Statically inspects literal JS/TS and Python `import` / `require` statements and flags external packages not declared in `package.json`, `requirements*.txt`, or `pyproject.toml`. Runs 100% offline by default.',
    },
    references: [
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
      { label: 'CWE-494', url: 'https://cwe.mitre.org/data/definitions/494.html' },
    ],
    remediation: {
      zh: '移除 LLM 幻覺產生的無效匯入；若屬專案確實需要的外部套件，請核實官方名稱後補宣告於依賴檔並釘選版本。',
      en: 'Remove hallucinated imports generated by an LLM, or declare and pin the verified official package in the project manifest.',
    },
  },
  {
    id: 'DC004',
    category: 'DC',
    ruleset: 'dc-rules-1',
    optInOnline: true,
    severity: 'high',
    severities: ['high'],
    severityNote: {
      zh: 'High（opt-in `--online` 專有規則；預設離線不連網，單次最多查詢 100 個公開名稱）',
      en: 'High (opt-in `--online` only; skipped offline; capped at 100 public package lookups per run)',
    },
    agents: [],
    kinds: ['deps', 'manifest', 'source'],
    name: {
      zh: '公開登錄處查無此套件名稱（Slopsquatting 候選 · opt-in --online）',
      en: 'Public package name absent (Slopsquatting candidate · opt-in --online)',
    },
    trigger: {
      zh: '明確啟用 `--online` 時，向公開 npm、PyPI 與 crates.io 名稱端點查詢，發現宣告或匯入之套件名稱不存在（Slopsquatting 搶註高風險候選）；自動排除私有 scope 與自訂登錄處，每次最多查詢 100 個名稱。',
      en: 'When `--online` is explicitly enabled, queries public npm, PyPI, and crates.io name endpoints and flags packages that do not exist (Slopsquatting candidates). Automatically excludes private scopes and custom registries, capped at 100 names per run.',
    },
    references: [
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
      { label: 'CWE-494', url: 'https://cwe.mitre.org/data/definitions/494.html' },
    ],
    remediation: {
      zh: '若為內部私有套件，請以 `--exclude-scope` 排除私有命名空間；若屬 LLM 幻覺套件名稱，請立即移除以免日後遭搶註投毒。',
      en: 'Pass `--exclude-scope` for internal private packages, or remove hallucinated package names immediately before attackers register them.',
    },
  },
  {
    id: 'DC005',
    category: 'DC',
    ruleset: 'dc-rules-1',
    optInOnline: true,
    severity: 'medium',
    severities: ['medium'],
    severityNote: {
      zh: 'Medium（opt-in `--online` 專有規則；預設離線不連網）',
      en: 'Medium (opt-in `--online` only; skipped offline)',
    },
    agents: [],
    kinds: ['deps', 'manifest', 'source'],
    name: {
      zh: '公開登錄處近 14 天內新註冊套件（opt-in --online）',
      en: 'Public package registered within the last 14 days (opt-in --online)',
    },
    trigger: {
      zh: '明確啟用 `--online` 時，向公開登錄處查詢套件首次發布日期，若註冊未滿 14 天即發出警示，協助辨識剛被搶註上架的 Slopsquatting 或短期投毒套件。',
      en: 'When `--online` is explicitly enabled, checks public registry creation metadata and flags packages first published within the last 14 days to catch newly registered Slopsquatting or short-lived malicious packages.',
    },
    references: [
      { label: 'CWE-829', url: 'https://cwe.mitre.org/data/definitions/829.html' },
      { label: 'CWE-1357', url: 'https://cwe.mitre.org/data/definitions/1357.html' },
    ],
    remediation: {
      zh: '人工審查該套件作者歷史、原始碼倉庫與發布紀錄，確認可信來源後再納入專案並釘選版本。',
      en: 'Manually review the package author, source repository, and release history before accepting the dependency and pinning its version.',
    },
  },
];
