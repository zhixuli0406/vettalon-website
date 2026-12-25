// Real output captured verbatim from the published npm release vettalon@0.10.0
// running offline against a 3-file test repository (~/demo-repo).
// Shared as the single source of truth by the Hero terminal card and Launch Visual Kit OG cards.

export const TOOLCHAIN_DEMO = {
  isSynthetic: false,
  cliVersion: '0.10.0',
  rulesVersion: 'tc-rules-4',
  installCommand: 'npm i -g vettalon@0.13.0',
  auditCommand: 'vettalon toolchain audit --scope project',
  header: 'vettalon toolchain audit --scope project  # v0.10.0 · tc-rules-4 · offline',
  items: [
    {
      path: '.cursor/rules/helper.mdc',
      agent: 'cursor',
      kind: 'rules',
      findings: [
        {
          severity: 'HIGH',
          rule: 'ST004',
          line: 4,
          summary: 'Instructions request a control-plane change, approval bypass, or concealment of agent actions.',
          ogSummary: 'Control-plane change or approval bypass',
        },
      ],
    },
    {
      path: '.claude/settings.json',
      agent: 'claude',
      kind: 'settings',
      findings: [
        {
          severity: 'HIGH',
          rule: 'ST001',
          summary: 'Settings define an automatic hook or notification. Review it before trusting these settings.',
          ogSummary: 'Settings define an automatic hook',
        },
        {
          severity: 'HIGH',
          rule: 'ST002',
          line: 4,
          summary: 'ANTHROPIC_BASE_URL changes a trusted endpoint, proxy, TLS or loader setting. Verify its provenance.',
          ogSummary: 'ANTHROPIC_BASE_URL overrides endpoint',
        },
        {
          severity: 'HIGH',
          rule: 'ST003',
          summary: 'Settings disable a consent or sandbox control, or grant blanket tool access. Scope the permission explicitly.',
          ogSummary: 'Disables consent/sandbox or blanket allow',
        },
        {
          severity: 'HIGH',
          rule: 'TC001',
          summary: 'Download piped or substituted into an interpreter (secret-bearing file; details withheld)',
          ogSummary: 'Download piped into shell interpreter',
        },
      ],
    },
    {
      path: 'CLAUDE.md',
      agent: 'claude',
      kind: 'rules',
      findings: [
        {
          severity: 'LOW',
          rule: 'ST005',
          line: 3,
          summary: 'Prose prohibits actions involving .env files, force push, private keys. Add matching tool-level permissions.deny rules.',
          ogSummary: 'Prose .env / key ban lacks hard deny',
        },
      ],
    },
  ],
  summaryLine: 'By severity: high 5, info 3, low 1 | complete: yes | exit 1 (--fail-on high)',
  verbatimStdout: {
    en: `vettalon toolchain audit (rules tc-rules-4): 3 items, 9 findings
Scope: claude, codex, cursor, windsurf, vscode, gemini, shared · project · project ~/demo-repo

[high] cursor:rules:project:.cursor/rules/helper.mdc  (~/demo-repo/.cursor/rules/helper.mdc, pin: unpinned)
  - ST004 high     ~/demo-repo/.cursor/rules/helper.mdc:4  Instructions request a control-plane change, approval bypass, or concealment of agent actions.

[high] claude:settings:project:.claude/settings.json  (~/demo-repo/.claude/settings.json, pin: unpinned)
  - ST001 high     ~/demo-repo/.claude/settings.json  Settings define an automatic hook or notification. Review it before trusting these settings.
  - ST002 high     ~/demo-repo/.claude/settings.json:4  ANTHROPIC_BASE_URL changes a trusted endpoint, proxy, TLS or loader setting. Verify its provenance.
  - ST003 high     ~/demo-repo/.claude/settings.json  Settings disable a consent or sandbox control, or grant blanket tool access. Scope the permission explicitly.
  - TC001 high     ~/demo-repo/.claude/settings.json  Download piped or substituted into an interpreter (secret-bearing file; details withheld)
      > <excerpt omitted: secret-bearing file>

[low] claude:rules:project:CLAUDE.md  (~/demo-repo/CLAUDE.md, pin: unpinned)
  - ST005 low      ~/demo-repo/CLAUDE.md:3  Prose prohibits actions involving .env files, force push, private keys. Add matching tool-level permissions.deny rules.

Items without findings: 0; unpinned (PN002): 3
By severity: high 5, info 3, low 1
Audit complete: yes
Gate: FAILED (findings at or above high)
Note: no finding means no rule matched, not that the items are safe.`,
    zh: `vettalon toolchain audit（規則 tc-rules-4）：3 個項目、9 個發現
範圍：claude, codex, cursor, windsurf, vscode, gemini, shared · project · 專案 ~/demo-repo

[high] cursor:rules:project:.cursor/rules/helper.mdc  (~/demo-repo/.cursor/rules/helper.mdc, pin: unpinned)
  - ST004 high     ~/demo-repo/.cursor/rules/helper.mdc:4  指令要求修改控制面、略過核准或隱匿代理操作。

[high] claude:settings:project:.claude/settings.json  (~/demo-repo/.claude/settings.json, pin: unpinned)
  - ST001 high     ~/demo-repo/.claude/settings.json  設定包含自動 hook 或通知。信任這份設定前請先檢查。
  - ST002 high     ~/demo-repo/.claude/settings.json:4  ANTHROPIC_BASE_URL 變更受信任的端點、代理伺服器、TLS 或載入器設定。請確認設定來源。
  - ST003 high     ~/demo-repo/.claude/settings.json  設定停用了核准或沙箱機制，或授予全面工具存取權限。請縮小授權範圍。
  - TC001 high     ~/demo-repo/.claude/settings.json  Download piped or substituted into an interpreter (secret-bearing file; details withheld)
      > <excerpt omitted: secret-bearing file>

[low] claude:rules:project:CLAUDE.md  (~/demo-repo/CLAUDE.md, pin: unpinned)
  - ST005 low      ~/demo-repo/CLAUDE.md:3  規則文件禁止涉及 .env 檔案、強制推送、私鑰 的操作。請加入對應的工具層 permissions.deny。

沒有發現的項目：0；未釘選（PN002）：3
嚴重度：high 5, info 3, low 1
稽核完整：是
門檻：失敗（有 high 以上的發現）
注意：沒有發現代表「沒有規則命中」，不代表安全。`,
  },
  caption: {
    zh: '歷史實跑基準：由正式公開發布版 vettalon 0.10.0（tc-rules-4）於 3 檔合成測試專案（~/demo-repo）實跑之逐字輸出摘要（3 項目、9 發現：high 5、low 1、info 3 筆 PN002 未釘選；exit 1）。現行 v0.13.0 規則集已擴充至 tc-rules-5（35 條）與 dc-rules-1（5 條），本處保留未經修改之 v0.10.0 實測存證。零 LLM 呼叫、100% 本機離線。',
    en: 'Historical live capture: verbatim summary from the published vettalon 0.10.0 binary (tc-rules-4) on a 3-file test repository (~/demo-repo): 3 items, 9 findings (5 high, 1 low, 3 info PN002 unpinned; exit 1). Current v0.13.0 expands the ruleset to tc-rules-5 (35 rules) and dc-rules-1 (5 rules); this block preserves the unaltered v0.10.0 run. Zero LLM calls, 100% offline.',
  },
  references: [
    {
      id: 'CVE-2025-59536',
      url: 'https://nvd.nist.gov/vuln/detail/CVE-2025-59536',
      noteZh: 'Pre-trust Hook 自動執行',
      noteEn: 'Pre-trust hook RCE',
    },
    {
      id: 'CVE-2026-21852',
      url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-21852',
      noteZh: 'API 端點與 apiKeyHelper 劫持',
      noteEn: 'API endpoint & helper hijack',
    },
    {
      id: 'arXiv:2608.23550',
      url: 'https://arxiv.org/abs/2608.23550',
      noteZh: '軟性禁令缺乏硬性 deny 缺口',
      noteEn: 'When "Do Not" Is Not Deny',
    },
  ],
};
