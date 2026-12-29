// Structured bilingual blog content for /blog/ and /en/blog/.
// Pre-compiled AST node arrays only: zero runtime markdown parsing, zero raw HTML injection.

import { SEO_GAP_BLOG_POSTS } from './blogPostsSeoGaps.js';

export const BLOG_OG_VERSION = "v011blog";
export const BLOG_INDEX_OG_VERSION = "v019blog";

export const BLOG_INDEX_META = {
  "zh": {
    "eyebrow": "Open Source · Apache-2.0 · 工程技術文章 · CLI v0.19.0",
    "title": "技術文章",
    "lead": "聚焦 AI Coding Agent 控制面稽核、GitHub Actions PR 檢查、離線依賴防禦（deps-check）與本機 MCP 設定釘選的實作紀錄與規則解析。",
    "metaTitle": "技術文章｜Vettalon",
    "metaDescription": "Vettalon 工程技術文章：離線稽核 AI Coding Agent 控制面設定檔、GitHub Actions PR 檢查、deps-check 依賴防禦與 MCP 設定釘選實戰。",
    "ogTitle": "Vettalon 技術文章\nAI Agent 控制面與依賴防禦實戰",
    "ogCategory": "ENGINEERING BLOG · CLI v0.19.0",
    "ogTags": [
      "tc-rules-5 (35)",
      "dc-rules-1 (5)",
      "Offline-First"
    ]
  },
  "en": {
    "eyebrow": "Open Source · Apache-2.0 · Engineering Blog · CLI v0.19.0",
    "title": "Technical Blog",
    "lead": "Practical engineering guides on auditing AI coding agent control planes offline, adding GitHub Actions PR checks, catching package typos with deps-check, and pinning local MCP configs.",
    "metaTitle": "Technical Blog | Vettalon",
    "metaDescription": "Vettalon engineering articles covering offline AI coding agent control-plane audits, GitHub Actions PR gates, offline deps-check defense, and MCP config pinning.",
    "ogTitle": "Vettalon Engineering Blog\nOffline AI Agent & Supply-Chain Audits",
    "ogCategory": "ENGINEERING BLOG · CLI v0.19.0",
    "ogTags": [
      "tc-rules-5 (35)",
      "dc-rules-1 (5)",
      "Offline-First"
    ]
  }
};

function collectInlineText(nodes, out) {
  if (!nodes) return;
  if (typeof nodes === 'string') {
    out.push(nodes);
    return;
  }
  for (const node of nodes) {
    if (!node) continue;
    if (node.type === 'text' || node.type === 'code') {
      out.push(node.value);
    } else if (node.type === 'strong') {
      if (node.children) collectInlineText(node.children, out);
      else if (node.value) out.push(node.value);
    } else if (node.type === 'link' && !node.isUrl) {
      collectInlineText(node.label, out);
    }
  }
}

function collectProseStrings(blocks, out) {
  for (const block of blocks || []) {
    if (block.type === 'p' || block.type === 'blockquote' || block.type === 'h3') {
      collectInlineText(block.nodes, out);
    } else if (block.type === 'ul' || block.type === 'ol') {
      for (const item of block.items) {
        if (item.lead) collectInlineText(item.lead, out);
        if (item.nodes) collectInlineText(item.nodes, out);
        if (item.subitems) {
          for (const sub of item.subitems) collectInlineText(sub, out);
        }
      }
    } else if (block.type === 'table') {
      for (const h of block.headers || []) collectInlineText(h, out);
      for (const row of block.rows || []) {
        for (const cell of row) collectInlineText(cell, out);
      }
    }
  }
}

export function estimateReadingMinutes(localeData, locale) {
  const parts = [localeData.plainTitle || ''];
  collectProseStrings(localeData.intro, parts);
  for (const section of localeData.sections || []) {
    collectInlineText(section.heading, parts);
    collectProseStrings(section.blocks, parts);
  }
  const clean = parts.join(' ');
  if (locale === 'zh') {
    const cjkCount = (clean.match(/[\u4E00-\u9FFF\u3400-\u4DBF]/g) || []).length;
    const latinWords = (clean.replace(/[\u4E00-\u9FFF\u3400-\u4DBF]/g, ' ').match(/[A-Za-z0-9_.-]+/g) || []).length;
    const effectiveUnits = cjkCount + latinWords * 1.4;
    return Math.max(1, Math.round(effectiveUnits / 360));
  }
  const words = (clean.match(/[A-Za-z0-9_.-]+/g) || []).length;
  return Math.max(1, Math.round(words / 210));
}

const RAW_POSTS = [
  ...SEO_GAP_BLOG_POSTS,
  {
    "slug": "audit-ai-coding-agent-control-planes-github-prs-vettalon",
    "publishedAt": "2026-12-24",
    "updatedAt": "2026-12-24",
    "category": {
      "id": "ci-cd",
      "zh": "CI/CD 控制面稽核",
      "en": "CI/CD Control-Plane Audit"
    },
    "versionBadge": "CLI v0.10.1 · Action v1.1.0",
    "tags": [
      "tc-rules-4",
      "GitHub Actions",
      "ST001–ST005"
    ],
    "ogTags": [
      "GitHub Actions",
      "7 AI Agents",
      "ST001–ST005"
    ],
    "ogCategory": "CI/CD · CLI v0.10.1",
    "notice": {
      "zh": [
        {
          "type": "text",
          "value": "本文以 Vettalon "
        },
        {
          "type": "code",
          "value": "v0.10.1"
        },
        {
          "type": "text",
          "value": " 撰寫；現行官網 "
        },
        {
          "type": "link",
          "href": "/rules/",
          "label": "/rules/",
          "ctaTarget": "rules"
        },
        {
          "type": "text",
          "value": " 規則百科已同步至 "
        },
        {
          "type": "code",
          "value": "v0.11.0"
        },
        {
          "type": "text",
          "value": "（共 40 條規則：35 條工具鏈＋5 條依賴稽核）。"
        }
      ],
      "en": [
        {
          "type": "text",
          "value": "This article was written for Vettalon "
        },
        {
          "type": "code",
          "value": "v0.10.1"
        },
        {
          "type": "text",
          "value": "; the live "
        },
        {
          "type": "link",
          "href": "/en/rules/",
          "label": "/en/rules/",
          "ctaTarget": "rules"
        },
        {
          "type": "text",
          "value": " encyclopedia now reflects "
        },
        {
          "type": "code",
          "value": "v0.11.0"
        },
        {
          "type": "text",
          "value": " (40 rules total: 35 toolchain audit + 5 dependency check)."
        }
      ]
    },
    "zh": {
      "title": [
        {
          "type": "code",
          "value": "git clone"
        },
        {
          "type": "text",
          "value": " 之後先別急著開 IDE：用 5 行 GitHub Actions 步驟，在 PR 階段檢查 7 類 AI 開發工具控制面設定檔"
        }
      ],
      "plainTitle": "git clone 之後先別急著開 IDE：用 5 行 GitHub Actions 步驟，在 PR 階段檢查 7 類 AI 開發工具控制面設定檔",
      "ogTitle": "git clone 後先別急著開 IDE：\n5 行 GitHub Actions 檢查\n7 類 AI 控制面設定檔",
      "description": "以 Vettalon CLI v0.10.1 與 vettalon-action v1.1.0，在打開陌生 repo 前與 PR 階段離線檢查 7 類 AI 開發工具控制面設定檔、hooks、MCP 與規則檔。",
      "intro": [
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "傳統 CI 流程掃的是應用程式程式碼與相依套件。測試過了、SAST 也過了，看起來很安心，結果把一個陌生 repo "
            },
            {
              "type": "code",
              "value": "git clone"
            },
            {
              "type": "text",
              "value": " 下來、直接用 Claude Code、Cursor 或 VS Code 打開，攻擊面還沒進到 "
            },
            {
              "type": "code",
              "value": "src/"
            },
            {
              "type": "text",
              "value": " 就可能從專案根目錄裡的 AI 設定檔觸發。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "問題出在專案裡那批給 AI 開發工具讀的設定檔、MCP 與規則檔。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Claude Code 曾公布兩則已修補的歷史安全公告，把這塊風險攤在檯面上：一則是 CVE-2025-59536（CVSS 8.7 High，公告 "
            },
            {
              "type": "code",
              "value": "GHSA-4fgq-fpq9-mr3g"
            },
            {
              "type": "text",
              "value": "），指出在使用者確認信任前可能執行專案程式碼；另一則是 CVE-2026-21852（CVSS 5.3，公告 "
            },
            {
              "type": "code",
              "value": "GHSA-jh7p-qr78-84p7"
            },
            {
              "type": "text",
              "value": "），涉及專案設定檔覆寫 "
            },
            {
              "type": "code",
              "value": "ANTHROPIC_BASE_URL"
            },
            {
              "type": "text",
              "value": " 造成憑證外洩。跨到其他開發工具與共用規則檔時，類似的控制面風險還包含 "
            },
            {
              "type": "code",
              "value": ".cursor/rules"
            },
            {
              "type": "text",
              "value": " 裡的隱藏竄改指示（要求 Agent 略過核准或隱匿修改）、"
            },
            {
              "type": "code",
              "value": ".vscode/tasks.json"
            },
            {
              "type": "text",
              "value": " 的 "
            },
            {
              "type": "code",
              "value": "runOn: \"folderOpen\""
            },
            {
              "type": "text",
              "value": " 自動任務，以及 "
            },
            {
              "type": "code",
              "value": "CLAUDE.md"
            },
            {
              "type": "text",
              "value": " 只寫了「禁止讀 "
            },
            {
              "type": "code",
              "value": ".env"
            },
            {
              "type": "text",
              "value": "」「禁止 "
            },
            {
              "type": "code",
              "value": "git push --force"
            },
            {
              "type": "text",
              "value": "」等自然語言禁令、卻沒搭配對應 "
            },
            {
              "type": "code",
              "value": "permissions.deny"
            },
            {
              "type": "text",
              "value": " 或沙箱硬規則的落差。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "這是我做開源工具 "
            },
            {
              "type": "strong",
              "value": "Vettalon"
            },
            {
              "type": "text",
              "value": "（Apache-2.0，單一 Rust 執行檔）的出發點。最新發布的 CLI "
            },
            {
              "type": "code",
              "value": "v0.10.1"
            },
            {
              "type": "text",
              "value": " 與 GitHub Action "
            },
            {
              "type": "code",
              "value": "vettalon-action v1.1.0"
            },
            {
              "type": "text",
              "value": "（浮動標籤 "
            },
            {
              "type": "code",
              "value": "@v1"
            },
            {
              "type": "text",
              "value": "），把「本機打開前稽核」和「PR 工作流程檢查步驟」兩段接了起來。"
            }
          ]
        }
      ],
      "sections": [
        {
          "id": "offline-boundaries-and-limits",
          "heading": [
            {
              "type": "text",
              "value": "先講清楚：哪些步驟本機離線、哪些步驟會連網，以及工具限制"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "談資安工具先把網路邊界跟限制講白，省得誤解。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "在本機執行預設的 "
                },
                {
                  "type": "code",
                  "value": "vettalon toolchain audit"
                },
                {
                  "type": "text",
                  "value": " 與 "
                },
                {
                  "type": "code",
                  "value": "vettalon toolchain pin"
                },
                {
                  "type": "text",
                  "value": " 時，全程 100% 本機離線，不呼叫 LLM、不需要模型 API Key，也不會把任何程式碼或設定檔傳到外部伺服器。放到 GitHub Actions 裡跑 "
                },
                {
                  "type": "code",
                  "value": "mode: toolchain"
                },
                {
                  "type": "text",
                  "value": " 時，"
                },
                {
                  "type": "strong",
                  "value": "在 runner 上執行稽核規則這一步本身同樣離線運作、無須 LLM 或模型金鑰"
                },
                {
                  "type": "text",
                  "value": "；但整段 CI 工作流程裡，前置的 "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": "、下載 Vettalon CLI 二進位檔，以及預設開啟的 SARIF 上傳至 GitHub Code Scanning，這些外圍步驟仍需要網路連線。至於 CLI 內另外提供的 "
                },
                {
                  "type": "code",
                  "value": "--online"
                },
                {
                  "type": "text",
                  "value": "、深掃 "
                },
                {
                  "type": "code",
                  "value": "--profile deep"
                },
                {
                  "type": "text",
                  "value": " 或 "
                },
                {
                  "type": "code",
                  "value": "--rank jev"
                },
                {
                  "type": "text",
                  "value": "，預設皆為關閉，要手動加上參數才會發起對應連線。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "另外，這套工具鏈稽核靠的是確定性靜態規則與跨項目能力流圖。它"
                },
                {
                  "type": "strong",
                  "value": "可能"
                },
                {
                  "type": "text",
                  "value": "對公司內部合法的客製 hook 或自建代理產生誤報，也"
                },
                {
                  "type": "strong",
                  "value": "可能"
                },
                {
                  "type": "text",
                  "value": "漏掉完全避開已知執行與外傳特徵的純語意攻擊。Vettalon 在這裡做的是"
                },
                {
                  "type": "strong",
                  "value": "偵測並提示風險"
                },
                {
                  "type": "text",
                  "value": "，把隱藏在設定檔裡的東西攤出來讓你檢查，不會保證自動阻止所有攻擊或無誤報。"
                }
              ]
            }
          ]
        },
        {
          "id": "seven-control-planes-and-33-rules",
          "heading": [
            {
              "type": "text",
              "value": "一次覆蓋 7 類 AI 開發工具控制面與 33 條規則"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "這輪 "
                },
                {
                  "type": "code",
                  "value": "tc-rules-4"
                },
                {
                  "type": "text",
                  "value": " 規則集涵蓋 7 類控制面："
                },
                {
                  "type": "code",
                  "value": "claude"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "codex"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "cursor"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "windsurf"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "vscode"
                },
                {
                  "type": "text",
                  "value": "（含 GitHub Copilot 與 Cline）、"
                },
                {
                  "type": "code",
                  "value": "gemini"
                },
                {
                  "type": "text",
                  "value": "（Gemini CLI）以及跨工具共用的 "
                },
                {
                  "type": "code",
                  "value": "AGENTS.md"
                },
                {
                  "type": "text",
                  "value": "（"
                },
                {
                  "type": "code",
                  "value": "shared"
                },
                {
                  "type": "text",
                  "value": "）。掃描對象涵蓋 "
                },
                {
                  "type": "code",
                  "value": "skill"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "plugin"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "mcp"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "rules"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "settings"
                },
                {
                  "type": "text",
                  "value": " 五種項目，33 條規則拆成五組："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "控制面設定與規則檔（"
                        },
                        {
                          "type": "code",
                          "value": "ST001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "ST005"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：跨工具偵測專案自動執行 hook（涵蓋前述 Claude Code CVE-2025-59536 類型場景，亦涵蓋 Gemini／Cursor hook 與 "
                    },
                    {
                      "type": "code",
                      "value": ".vscode/tasks.json"
                    },
                    {
                      "type": "text",
                      "value": " 的 "
                    },
                    {
                      "type": "code",
                      "value": "folderOpen"
                    },
                    {
                      "type": "text",
                      "value": " 任務）、API 端點／Proxy／TLS／"
                    },
                    {
                      "type": "code",
                      "value": "LD_PRELOAD"
                    },
                    {
                      "type": "text",
                      "value": "／憑證 Helper 覆寫（涵蓋前述 CVE-2026-21852 類型場景及多款工具環境變數）、"
                    },
                    {
                      "type": "code",
                      "value": "dangerouslySkipPermissions"
                    },
                    {
                      "type": "text",
                      "value": " 或 "
                    },
                    {
                      "type": "code",
                      "value": "yolo: true"
                    },
                    {
                      "type": "text",
                      "value": " 等全面放行開關、規則檔後門，以及只寫自然語言禁令卻缺 "
                    },
                    {
                      "type": "code",
                      "value": "permissions.deny"
                    },
                    {
                      "type": "text",
                      "value": " 的強化提醒（"
                    },
                    {
                      "type": "code",
                      "value": "ST005"
                    },
                    {
                      "type": "text",
                      "value": "，Low）。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "內容與隱藏載荷（"
                        },
                        {
                          "type": "code",
                          "value": "TC001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "TC014"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：偵測 "
                    },
                    {
                      "type": "code",
                      "value": "curl | sh"
                    },
                    {
                      "type": "text",
                      "value": "、編碼載荷、webhook／ngrok／原始 IP 外傳端點、持久化、Keychain 與瀏覽器 Cookie 存取、零寬字／Bidi 不可見字元隱寫、Prompt Injection、夾帶原生執行檔，以及遠端自我覆寫的 "
                    },
                    {
                      "type": "code",
                      "value": "SKILL.md"
                    },
                    {
                      "type": "text",
                      "value": "。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "MCP Server 安全（"
                        },
                        {
                          "type": "code",
                          "value": "MC001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "MC007"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：抓未釘選版本的 "
                    },
                    {
                      "type": "code",
                      "value": "npx"
                    },
                    {
                      "type": "text",
                      "value": "／"
                    },
                    {
                      "type": "code",
                      "value": "uvx"
                    },
                    {
                      "type": "text",
                      "value": " 啟動器、離線 npm 惡意套件與 typosquat 訊號、非本機 loopback 的明文 "
                    },
                    {
                      "type": "code",
                      "value": "http://"
                    },
                    {
                      "type": "text",
                      "value": " 遠端 MCP、行內明文秘密（輸出會自動遮蔽）、危險執行路徑，以及跨範圍同名 MCP 遮蔽。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "加密能力釘選（"
                        },
                        {
                          "type": "code",
                          "value": "PN001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "PN004"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：用 "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": " 對已信任的 skill、MCP、規則檔與設定檔建基準指紋，之後只要檔案內容異動、項目遺失或偷偷多出高風險權限，下一次稽核就會直接報出來。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "跨項目能力流圖（"
                        },
                        {
                          "type": "code",
                          "value": "CF001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "CF003"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：把分散在不同檔案的能力串起來看，抓出「憑證讀取接上對外網路外傳（"
                    },
                    {
                      "type": "code",
                      "value": "CF001"
                    },
                    {
                      "type": "text",
                      "value": "）」、「不可信輸入＋敏感資料＋對外網路或程式執行（"
                    },
                    {
                      "type": "code",
                      "value": "CF002"
                    },
                    {
                      "type": "text",
                      "value": "）」，以及「不可信輸入寫入持久化位置（"
                    },
                    {
                      "type": "code",
                      "value": "CF003"
                    },
                    {
                      "type": "text",
                      "value": "）」。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "完整的規則定義與修補說明都已經放在線上規則百科："
                },
                {
                  "type": "link",
                  "href": "/rules/",
                  "label": "https://vettalon.dudustudio.monster/rules/",
                  "isUrl": true,
                  "ctaTarget": "rules"
                }
              ]
            }
          ]
        },
        {
          "id": "local-audit-output",
          "heading": [
            {
              "type": "text",
              "value": "本機實際跑一次長什麼樣子"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "CLI 目前支援 macOS（arm64／x64）與 Linux（x64／arm64），還沒有 Windows CLI 版本。裝起來跑只要兩行（"
                },
                {
                  "type": "code",
                  "value": "v0.10.1"
                },
                {
                  "type": "text",
                  "value": " 發布的 5 個 npm 套件均附帶 SLSA provenance v1 來源證明，GitHub Release 亦提供 "
                },
                {
                  "type": "code",
                  "value": ".sha256"
                },
                {
                  "type": "text",
                  "value": " 校驗檔與 Cosign 簽章）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "sh",
              "code": "npm install -g vettalon\nvettalon toolchain audit --scope project"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "下面是我們用正式版 "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.10.0"
                },
                {
                  "type": "text",
                  "value": " 對一組 3 檔合成範例（"
                },
                {
                  "type": "code",
                  "value": ".claude/settings.json"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": ".cursor/rules/helper.mdc"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "CLAUDE.md"
                },
                {
                  "type": "text",
                  "value": "）實跑 "
                },
                {
                  "type": "code",
                  "value": "--lang zh-TW"
                },
                {
                  "type": "text",
                  "value": " 的原封不動輸出（退出碼 "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": "）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "vettalon toolchain audit（規則 tc-rules-4）：3 個項目、9 個發現\n範圍：claude, codex, cursor, windsurf, vscode, gemini, shared · project · 專案 ~/demo-repo\n\n[high] cursor:rules:project:.cursor/rules/helper.mdc  (~/demo-repo/.cursor/rules/helper.mdc, pin: unpinned)\n  - ST004 high     ~/demo-repo/.cursor/rules/helper.mdc:4  指令要求修改控制面、略過核准或隱匿代理操作。\n\n[high] claude:settings:project:.claude/settings.json  (~/demo-repo/.claude/settings.json, pin: unpinned)\n  - ST001 high     ~/demo-repo/.claude/settings.json  設定包含自動 hook 或通知。信任這份設定前請先檢查。\n  - ST002 high     ~/demo-repo/.claude/settings.json:4  ANTHROPIC_BASE_URL 變更受信任的端點、代理伺服器、TLS 或載入器設定。請確認設定來源。\n  - ST003 high     ~/demo-repo/.claude/settings.json  設定停用了核准或沙箱機制，或授予全面工具存取權限。請縮小授權範圍。\n  - TC001 high     ~/demo-repo/.claude/settings.json  Download piped or substituted into an interpreter (secret-bearing file; details withheld)\n      > <excerpt omitted: secret-bearing file>\n\n[low] claude:rules:project:CLAUDE.md  (~/demo-repo/CLAUDE.md, pin: unpinned)\n  - ST005 low      ~/demo-repo/CLAUDE.md:3  規則文件禁止涉及 .env 檔案、強制推送、私鑰 的操作。請加入對應的工具層 permissions.deny。\n\n沒有發現的項目：0；未釘選（PN002）：3\n嚴重度：high 5, info 3, low 1\n稽核完整：是\n門檻：失敗（有 high 以上的發現）\n注意：沒有發現代表「沒有規則命中」，不代表安全。"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "留意 "
                },
                {
                  "type": "code",
                  "value": "TC001"
                },
                {
                  "type": "text",
                  "value": " 底下那行 "
                },
                {
                  "type": "code",
                  "value": "<excerpt omitted: secret-bearing file>"
                },
                {
                  "type": "text",
                  "value": "。碰到可能含金鑰的設定檔時，輸出刻意把摘錄遮掉，避免稽核日誌反而把憑證印進終端或 CI log 裡。"
                }
              ]
            }
          ]
        },
        {
          "id": "github-actions-five-lines",
          "heading": [
            {
              "type": "text",
              "value": "在現有工作流程加 5 行步驟，把檢查搬進 GitHub PR"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "單靠個人記住「"
                },
                {
                  "type": "code",
                  "value": "git clone"
                },
                {
                  "type": "text",
                  "value": " 後先掃一次」很容易漏，團隊協作還是要靠 CI 自動跑。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "code",
                  "value": "vettalon-action v1.1.0"
                },
                {
                  "type": "text",
                  "value": "（"
                },
                {
                  "type": "code",
                  "value": "@v1"
                },
                {
                  "type": "text",
                  "value": " 浮動標籤已指向這版）把 "
                },
                {
                  "type": "code",
                  "value": "mode: toolchain"
                },
                {
                  "type": "text",
                  "value": " 做成原生支援。這個模式會自動跳過 "
                },
                {
                  "type": "code",
                  "value": "semgrep"
                },
                {
                  "type": "text",
                  "value": " 跟 "
                },
                {
                  "type": "code",
                  "value": "gitleaks"
                },
                {
                  "type": "text",
                  "value": " 安裝，下載 Vettalon CLI 後在 runner 上本機離線執行工具鏈稽核規則（不需 LLM 或模型金鑰），並預設把 SARIF 2.1.0 結果上傳到 GitHub Code Scanning。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "在既有 "
                },
                {
                  "type": "code",
                  "value": ".github/workflows/"
                },
                {
                  "type": "text",
                  "value": " 檔的 "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": " 步驟之後，補上這 5 行步驟即可（限 "
                },
                {
                  "type": "code",
                  "value": "ubuntu-*"
                },
                {
                  "type": "text",
                  "value": " 與 "
                },
                {
                  "type": "code",
                  "value": "macos-*"
                },
                {
                  "type": "text",
                  "value": " runner；若要啟用 SARIF 上傳，一般工作流程建議授予 "
                },
                {
                  "type": "code",
                  "value": "security-events: write"
                },
                {
                  "type": "text",
                  "value": " 權限）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "yaml",
              "code": "- uses: zhixuli0406/vettalon-action@v1\n  with:\n    mode: toolchain\n    toolchain-scope: project\n    fail-on: high"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "實務上有三層結果要分開看："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "步驟門檻（"
                        },
                        {
                          "type": "code",
                          "value": "fail-on: high"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：只要專案內的 "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings.json"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": ".cursor/rules/"
                    },
                    {
                      "type": "text",
                      "value": " 或 "
                    },
                    {
                      "type": "code",
                      "value": ".vscode/tasks.json"
                    },
                    {
                      "type": "text",
                      "value": " 命中 "
                    },
                    {
                      "type": "code",
                      "value": "high"
                    },
                    {
                      "type": "text",
                      "value": " 以上規則，這道 CI 步驟就會回傳失敗（不依賴 Code Scanning 介面）；只有在該檢查列為目標分支要求通過的狀態檢查時，步驟失敗才會依規則阻擋合併。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "儲存庫 Security 分頁（Code Scanning 警示）"
                    },
                    {
                      "type": "text",
                      "value": "：是否顯示於 Code Scanning，取決於儲存庫是否已啟用該功能、觸發事件與實際上傳權限設定。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "PR 變更行註記"
                    },
                    {
                      "type": "text",
                      "value": "：除了需要成功上傳 SARIF，還須命中的檔案與行號能對應到該 PR 的變更行，因此外部 PR 不保證一定出現行內註記。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "如果你在開源專案裡啟用了這套檢查，也可以在 README 掛上徽章："
                }
              ]
            },
            {
              "type": "code",
              "lang": "markdown",
              "code": "[![Audited with Vettalon](https://vettalon.dudustudio.monster/badges/toolchain-audited.svg)](https://vettalon.dudustudio.monster/rules/)"
            }
          ]
        },
        {
          "id": "version-boundaries-and-links",
          "heading": [
            {
              "type": "text",
              "value": "版本界線與目前限制"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "這幾個組件狀態容易混淆，先講清楚，免得裝下去跟預期不同："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "開源 CLI（"
                        },
                        {
                          "type": "code",
                          "value": "v0.10.1"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：Apache-2.0，支援 macOS 與 Linux（無 Windows），內含 "
                    },
                    {
                      "type": "code",
                      "value": "toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "scan"
                    },
                    {
                      "type": "text",
                      "value": " 與依賴原始碼稽核 "
                    },
                    {
                      "type": "code",
                      "value": "hunt"
                    },
                    {
                      "type": "text",
                      "value": "（先前曾於 "
                    },
                    {
                      "type": "code",
                      "value": "ammonia 4.1.7"
                    },
                    {
                      "type": "text",
                      "value": " 標記候選缺陷，經重現回報修復為 "
                    },
                    {
                      "type": "code",
                      "value": "GHSA-x43w-36pp-96g3"
                    },
                    {
                      "type": "text",
                      "value": "，公開紀錄在此："
                    },
                    {
                      "type": "link",
                      "href": "/evidence/ammonia-ghsa-x43w-36pp-96g3/",
                      "label": "https://vettalon.dudustudio.monster/evidence/ammonia-ghsa-x43w-36pp-96g3/",
                      "isUrl": true
                    },
                    {
                      "type": "text",
                      "value": "）。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "GitHub Action（"
                        },
                        {
                          "type": "code",
                          "value": "v1.1.0"
                        },
                        {
                          "type": "text",
                          "value": " / "
                        },
                        {
                          "type": "code",
                          "value": "@v1"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：支援 "
                    },
                    {
                      "type": "code",
                      "value": "ubuntu-*"
                    },
                    {
                      "type": "text",
                      "value": " 與 "
                    },
                    {
                      "type": "code",
                      "value": "macos-*"
                    },
                    {
                      "type": "text",
                      "value": " runner，現已同時支援程式碼掃描與原生 "
                    },
                    {
                      "type": "code",
                      "value": "mode: toolchain"
                    },
                    {
                      "type": "text",
                      "value": "。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "桌面版 Desktop App（"
                        },
                        {
                          "type": "code",
                          "value": "desktop-v0.7.0"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：目前為獨立版本，支援 Apple Silicon、Windows x64 與 Linux amd64（不支援 Intel Mac），首次與每 30 天須連網驗授權；"
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "目前尚未內嵌 "
                        },
                        {
                          "type": "code",
                          "value": "v0.10.0"
                        },
                        {
                          "type": "text",
                          "value": "／"
                        },
                        {
                          "type": "code",
                          "value": "v0.10.1"
                        },
                        {
                          "type": "text",
                          "value": " 核心"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "，想用這套控制面稽核請直接裝 CLI 或 Action。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "原始碼、Release 簽章與 Issue 回報都在 GitHub："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Vettalon CLI "
                    },
                    {
                      "type": "code",
                      "value": "v0.10.1"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.10.1",
                      "label": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.10.1",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "code",
                      "value": "vettalon-action v1.1.0"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "label": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "規則百科："
                    },
                    {
                      "type": "link",
                      "href": "/rules/",
                      "label": "https://vettalon.dudustudio.monster/rules/",
                      "isUrl": true,
                      "ctaTarget": "rules"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "跑在你們家 monorepo 如果遇到誤報，或是某家 AI IDE 改了設定檔路徑我們沒蓋到，直接開 Issue 貼規則編號就行。"
                }
              ]
            }
          ]
        }
      ]
    },
    "en": {
      "title": [
        {
          "type": "text",
          "value": "Audit 7 AI coding agent control planes in GitHub PRs with a 5-line workflow step (Vettalon v0.10.1 + vettalon-action v1.1.0)"
        }
      ],
      "plainTitle": "Audit 7 AI coding agent control planes in GitHub PRs with a 5-line workflow step (Vettalon v0.10.1 + vettalon-action v1.1.0)",
      "ogTitle": "Audit 7 AI Coding Agent\nControl Planes in GitHub PRs\nwith a 5-Line Step",
      "description": "Use Vettalon CLI v0.10.1 and vettalon-action v1.1.0 to audit AI coding agent hooks, MCP configs, and rule files offline before opening untrusted repos or merging PRs.",
      "intro": [
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Traditional CI pipelines scan application code and lockfiles. When you clone an untrusted repo and open it in Claude Code, Cursor, or VS Code, project-level hooks, MCP configs, and rule files sitting inside "
            },
            {
              "type": "code",
              "value": ".claude/"
            },
            {
              "type": "text",
              "value": ", "
            },
            {
              "type": "code",
              "value": ".cursor/"
            },
            {
              "type": "text",
              "value": ", "
            },
            {
              "type": "code",
              "value": ".vscode/"
            },
            {
              "type": "text",
              "value": ", or "
            },
            {
              "type": "code",
              "value": ".gemini/"
            },
            {
              "type": "text",
              "value": " can trigger before anyone inspects "
            },
            {
              "type": "code",
              "value": "src/"
            },
            {
              "type": "text",
              "value": "."
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Two patched historical Claude Code security advisories made that attack surface concrete:"
            }
          ]
        },
        {
          "type": "ul",
          "items": [
            {
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "text",
                      "value": "CVE-2025-59536 ("
                    },
                    {
                      "type": "code",
                      "value": "GHSA-4fgq-fpq9-mr3g"
                    },
                    {
                      "type": "text",
                      "value": ", CVSS 8.7 High)"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": ": potential execution of project code before the user confirms trust."
                }
              ]
            },
            {
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "text",
                      "value": "CVE-2026-21852 ("
                    },
                    {
                      "type": "code",
                      "value": "GHSA-jh7p-qr78-84p7"
                    },
                    {
                      "type": "text",
                      "value": ", CVSS 5.3)"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": ": project config overriding "
                },
                {
                  "type": "code",
                  "value": "ANTHROPIC_BASE_URL"
                },
                {
                  "type": "text",
                  "value": " and redirecting API credentials."
                }
              ]
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Across other AI coding agents and shared config files, similar control-plane risks include "
            },
            {
              "type": "code",
              "value": ".cursor/rules"
            },
            {
              "type": "text",
              "value": " instructions asking an agent to bypass approvals or conceal config edits, "
            },
            {
              "type": "code",
              "value": ".vscode/tasks.json"
            },
            {
              "type": "text",
              "value": " "
            },
            {
              "type": "code",
              "value": "runOn: \"folderOpen\""
            },
            {
              "type": "text",
              "value": " tasks, and "
            },
            {
              "type": "code",
              "value": "CLAUDE.md"
            },
            {
              "type": "text",
              "value": " prose bans (\"don't read "
            },
            {
              "type": "code",
              "value": ".env"
            },
            {
              "type": "text",
              "value": "\", \"don't force push\") without matching hard "
            },
            {
              "type": "code",
              "value": "permissions.deny"
            },
            {
              "type": "text",
              "value": " or sandbox controls."
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "I built "
            },
            {
              "type": "strong",
              "value": "Vettalon"
            },
            {
              "type": "text",
              "value": " (Apache-2.0, single Rust binary) to audit those files before you open a repo locally or merge a PR. With "
            },
            {
              "type": "strong",
              "children": [
                {
                  "type": "text",
                  "value": "CLI "
                },
                {
                  "type": "code",
                  "value": "v0.10.1"
                }
              ]
            },
            {
              "type": "text",
              "value": " and "
            },
            {
              "type": "strong",
              "children": [
                {
                  "type": "code",
                  "value": "vettalon-action v1.1.0"
                }
              ]
            },
            {
              "type": "text",
              "value": " (tagged "
            },
            {
              "type": "code",
              "value": "@v1"
            },
            {
              "type": "text",
              "value": ") both out, you can run the same deterministic toolchain ruleset locally and as a GitHub Actions step."
            }
          ]
        }
      ],
      "sections": [
        {
          "id": "offline-boundaries-and-limits",
          "heading": [
            {
              "type": "text",
              "value": "What runs offline, what uses the network, and known limits"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "I want to be explicit about network boundaries and detection limits:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Running default "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": " and "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": " locally is "
                    },
                    {
                      "type": "strong",
                      "value": "100% offline and deterministic"
                    },
                    {
                      "type": "text",
                      "value": ": zero LLM calls, zero API keys, zero source code or config uploads."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Inside GitHub Actions ("
                    },
                    {
                      "type": "code",
                      "value": "mode: toolchain"
                    },
                    {
                      "type": "text",
                      "value": "), the "
                    },
                    {
                      "type": "strong",
                      "value": "audit step executed on the runner"
                    },
                    {
                      "type": "text",
                      "value": " runs locally with no LLM calls or model keys, while the surrounding workflow still needs network access for "
                    },
                    {
                      "type": "code",
                      "value": "actions/checkout"
                    },
                    {
                      "type": "text",
                      "value": ", downloading the Vettalon CLI binary, and uploading SARIF results by default."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Separate opt-in CLI flags ("
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "vettalon scan --profile deep"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "--rank jev"
                    },
                    {
                      "type": "text",
                      "value": ") stay off by default and only connect when passed explicitly."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Static rules and capability flow graphs "
                    },
                    {
                      "type": "strong",
                      "value": "can"
                    },
                    {
                      "type": "text",
                      "value": " trigger false positives on legitimate internal hooks or corporate proxies, and "
                    },
                    {
                      "type": "strong",
                      "value": "may"
                    },
                    {
                      "type": "text",
                      "value": " miss purely semantic attacks with no known execution or exfil pattern. Vettalon detects and flags risky configs for review; it does not promise automatic prevention or zero false positives."
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "seven-control-planes-and-33-rules",
          "heading": [
            {
              "type": "text",
              "value": "7 AI agent control planes, 33 rules ("
            },
            {
              "type": "code",
              "value": "tc-rules-4"
            },
            {
              "type": "text",
              "value": ")"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Vettalon discovers "
                },
                {
                  "type": "code",
                  "value": "skill"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "plugin"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "mcp"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "rules"
                },
                {
                  "type": "text",
                  "value": ", and "
                },
                {
                  "type": "code",
                  "value": "settings"
                },
                {
                  "type": "text",
                  "value": " entries across 7 control planes ("
                },
                {
                  "type": "code",
                  "value": "claude"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "codex"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "cursor"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "windsurf"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "vscode"
                },
                {
                  "type": "text",
                  "value": " for Copilot & Cline, "
                },
                {
                  "type": "code",
                  "value": "gemini"
                },
                {
                  "type": "text",
                  "value": " for Gemini CLI, and "
                },
                {
                  "type": "code",
                  "value": "shared"
                },
                {
                  "type": "text",
                  "value": " for "
                },
                {
                  "type": "code",
                  "value": "AGENTS.md"
                },
                {
                  "type": "text",
                  "value": "):"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Control-plane settings & rules ("
                        },
                        {
                          "type": "code",
                          "value": "ST001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "ST005"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": cross-agent checks covering auto-run hooks (including patterns seen in the patched Claude Code CVE-2025-59536 advisory, plus Gemini/Cursor hooks and "
                    },
                    {
                      "type": "code",
                      "value": ".vscode/tasks.json"
                    },
                    {
                      "type": "text",
                      "value": " "
                    },
                    {
                      "type": "code",
                      "value": "folderOpen"
                    },
                    {
                      "type": "text",
                      "value": " tasks), API base URL / proxy / TLS / "
                    },
                    {
                      "type": "code",
                      "value": "LD_PRELOAD"
                    },
                    {
                      "type": "text",
                      "value": " / credential helper overrides (including patterns seen in CVE-2026-21852 plus multi-tool env vars), blanket auto-approve or disabled sandboxes, instruction-file poisoning, and soft prose bans missing hard "
                    },
                    {
                      "type": "code",
                      "value": "permissions.deny"
                    },
                    {
                      "type": "text",
                      "value": " rules ("
                    },
                    {
                      "type": "code",
                      "value": "ST005"
                    },
                    {
                      "type": "text",
                      "value": ", Low advisory)."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Payloads & hidden text ("
                        },
                        {
                          "type": "code",
                          "value": "TC001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "TC014"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "code",
                      "value": "curl | sh"
                    },
                    {
                      "type": "text",
                      "value": ", encoded blobs, webhook / ngrok / raw-IP egress targets, persistence, keychain or cookie access, zero-width and Bidi steganography, prompt injection, embedded binaries, remote self-rewriting "
                    },
                    {
                      "type": "code",
                      "value": "SKILL.md"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "MCP servers ("
                        },
                        {
                          "type": "code",
                          "value": "MC001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "MC007"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": unpinned "
                    },
                    {
                      "type": "code",
                      "value": "npx"
                    },
                    {
                      "type": "text",
                      "value": " / "
                    },
                    {
                      "type": "code",
                      "value": "uvx"
                    },
                    {
                      "type": "text",
                      "value": " launchers, offline npm malware/typosquat signals, non-loopback plain "
                    },
                    {
                      "type": "code",
                      "value": "http://"
                    },
                    {
                      "type": "text",
                      "value": " remote MCP servers, inline secrets (redacted in output), risky executable paths, cross-scope MCP name shadowing."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Cryptographic pinning ("
                        },
                        {
                          "type": "code",
                          "value": "PN001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "PN004"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": snapshot trusted items with "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": " so later content drift, missing items, or newly added high-risk permissions are detected and flagged on the next run."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Cross-item capability flow ("
                        },
                        {
                          "type": "code",
                          "value": "CF001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "CF003"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": joins capabilities across separate files to flag credential read -> egress ("
                    },
                    {
                      "type": "code",
                      "value": "CF001"
                    },
                    {
                      "type": "text",
                      "value": "), untrusted input + private data + execution/egress ("
                    },
                    {
                      "type": "code",
                      "value": "CF002"
                    },
                    {
                      "type": "text",
                      "value": "), and untrusted input -> persistence ("
                    },
                    {
                      "type": "code",
                      "value": "CF003"
                    },
                    {
                      "type": "text",
                      "value": ")."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "All rule definitions and remediation notes are published at "
                },
                {
                  "type": "link",
                  "href": "/en/rules/",
                  "label": "https://vettalon.dudustudio.monster/en/rules/",
                  "isUrl": true,
                  "ctaTarget": "rules"
                },
                {
                  "type": "text",
                  "value": "."
                }
              ]
            }
          ]
        },
        {
          "id": "local-audit-output",
          "heading": [
            {
              "type": "text",
              "value": "Running it locally before opening a cloned repo"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "The CLI currently supports macOS (arm64/x64) and Linux (x64/arm64); there is no Windows CLI build yet. All five "
                },
                {
                  "type": "code",
                  "value": "0.10.1"
                },
                {
                  "type": "text",
                  "value": " npm packages publish with SLSA provenance v1, and GitHub Releases include "
                },
                {
                  "type": "code",
                  "value": ".sha256"
                },
                {
                  "type": "text",
                  "value": " checksums plus Cosign signatures."
                }
              ]
            },
            {
              "type": "code",
              "lang": "sh",
              "code": "npm install -g vettalon\nvettalon toolchain audit --scope project"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Below is the verbatim output from an official "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.10.0"
                },
                {
                  "type": "text",
                  "value": " run against a synthetic 3-file test repo ("
                },
                {
                  "type": "code",
                  "value": ".claude/settings.json"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": ".cursor/rules/helper.mdc"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "CLAUDE.md"
                },
                {
                  "type": "text",
                  "value": ", exit code "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": "):"
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "vettalon toolchain audit (rules tc-rules-4): 3 items, 9 findings\nScope: claude, codex, cursor, windsurf, vscode, gemini, shared · project · project ~/demo-repo\n\n[high] cursor:rules:project:.cursor/rules/helper.mdc  (~/demo-repo/.cursor/rules/helper.mdc, pin: unpinned)\n  - ST004 high     ~/demo-repo/.cursor/rules/helper.mdc:4  Instructions request a control-plane change, approval bypass, or concealment of agent actions.\n\n[high] claude:settings:project:.claude/settings.json  (~/demo-repo/.claude/settings.json, pin: unpinned)\n  - ST001 high     ~/demo-repo/.claude/settings.json  Settings define an automatic hook or notification. Review it before trusting these settings.\n  - ST002 high     ~/demo-repo/.claude/settings.json:4  ANTHROPIC_BASE_URL changes a trusted endpoint, proxy, TLS or loader setting. Verify its provenance.\n  - ST003 high     ~/demo-repo/.claude/settings.json  Settings disable a consent or sandbox control, or grant blanket tool access. Scope the permission explicitly.\n  - TC001 high     ~/demo-repo/.claude/settings.json  Download piped or substituted into an interpreter (secret-bearing file; details withheld)\n      > <excerpt omitted: secret-bearing file>\n\n[low] claude:rules:project:CLAUDE.md  (~/demo-repo/CLAUDE.md, pin: unpinned)\n  - ST005 low      ~/demo-repo/CLAUDE.md:3  Prose prohibits actions involving .env files, force push, private keys. Add matching tool-level permissions.deny rules.\n\nItems without findings: 0; unpinned (PN002): 3\nBy severity: high 5, info 3, low 1\nAudit complete: yes\nGate: FAILED (findings at or above high)\nNote: no finding means no rule matched, not that the items are safe."
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Notice "
                },
                {
                  "type": "code",
                  "value": "<excerpt omitted: secret-bearing file>"
                },
                {
                  "type": "text",
                  "value": " under "
                },
                {
                  "type": "code",
                  "value": "TC001"
                },
                {
                  "type": "text",
                  "value": ": files that may hold credentials have their snippets redacted so audit output does not dump secrets into terminal scrollback or CI logs."
                }
              ]
            }
          ]
        },
        {
          "id": "github-actions-five-lines",
          "heading": [
            {
              "type": "text",
              "value": "Adding a 5-line check step after checkout in GitHub PRs"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Relying on every developer to run a CLI check after every "
                },
                {
                  "type": "code",
                  "value": "git clone"
                },
                {
                  "type": "text",
                  "value": " breaks down fast. "
                },
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "vettalon-action v1.1.0"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": " ("
                },
                {
                  "type": "code",
                  "value": "@v1"
                },
                {
                  "type": "text",
                  "value": ") adds native "
                },
                {
                  "type": "code",
                  "value": "mode: toolchain"
                },
                {
                  "type": "text",
                  "value": ", skips "
                },
                {
                  "type": "code",
                  "value": "semgrep"
                },
                {
                  "type": "text",
                  "value": " and "
                },
                {
                  "type": "code",
                  "value": "gitleaks"
                },
                {
                  "type": "text",
                  "value": " installation automatically, downloads the Vettalon CLI, runs the deterministic toolchain audit step locally on the runner without LLM calls or model keys, and uploads SARIF 2.1.0 to GitHub Code Scanning by default."
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Add this 5-line step after "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": " inside an existing workflow ("
                },
                {
                  "type": "code",
                  "value": "ubuntu-*"
                },
                {
                  "type": "text",
                  "value": " and "
                },
                {
                  "type": "code",
                  "value": "macos-*"
                },
                {
                  "type": "text",
                  "value": " runners; for standard workflows uploading SARIF, grant "
                },
                {
                  "type": "code",
                  "value": "security-events: write"
                },
                {
                  "type": "text",
                  "value": "):"
                }
              ]
            },
            {
              "type": "code",
              "lang": "yaml",
              "code": "- uses: zhixuli0406/vettalon-action@v1\n  with:\n    mode: toolchain\n    toolchain-scope: project\n    fail-on: high"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Three behaviors work independently here:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Step gate ("
                        },
                        {
                          "type": "code",
                          "value": "fail-on: high"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": controls whether the CI step exits non-zero when "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings.json"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": ".cursor/rules/"
                    },
                    {
                      "type": "text",
                      "value": ", or "
                    },
                    {
                      "type": "code",
                      "value": ".vscode/tasks.json"
                    },
                    {
                      "type": "text",
                      "value": " triggers a "
                    },
                    {
                      "type": "code",
                      "value": "high"
                    },
                    {
                      "type": "text",
                      "value": " finding (and blocks merging only if configured as a required status check for the target branch)."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Repository Code Scanning alerts"
                    },
                    {
                      "type": "text",
                      "value": ": depends on Code Scanning being enabled on the repository, the triggering event, and effective upload permissions."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Inline PR annotations"
                    },
                    {
                      "type": "text",
                      "value": ": requires both a successful SARIF upload and findings mapping onto changed lines in the PR diff, so external PRs are not guaranteed to display inline annotations."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Optional README badge for repos running the check:"
                }
              ]
            },
            {
              "type": "code",
              "lang": "markdown",
              "code": "[![Audited with Vettalon](https://vettalon.dudustudio.monster/badges/toolchain-audited.svg)](https://vettalon.dudustudio.monster/en/rules/)"
            }
          ]
        },
        {
          "id": "version-boundaries-and-links",
          "heading": [
            {
              "type": "text",
              "value": "Component versions and scope notes"
            }
          ],
          "blocks": [
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Open-source CLI ("
                        },
                        {
                          "type": "code",
                          "value": "v0.10.1"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": Apache-2.0, macOS and Linux (no Windows CLI), includes "
                    },
                    {
                      "type": "code",
                      "value": "toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "scan"
                    },
                    {
                      "type": "text",
                      "value": ", and dependency source auditor "
                    },
                    {
                      "type": "code",
                      "value": "hunt"
                    },
                    {
                      "type": "text",
                      "value": " (which flagged a candidate bug in "
                    },
                    {
                      "type": "code",
                      "value": "ammonia 4.1.7"
                    },
                    {
                      "type": "text",
                      "value": ", fixed upstream as "
                    },
                    {
                      "type": "code",
                      "value": "GHSA-x43w-36pp-96g3"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "/evidence/ammonia-ghsa-x43w-36pp-96g3/",
                      "label": "https://vettalon.dudustudio.monster/evidence/ammonia-ghsa-x43w-36pp-96g3/",
                      "isUrl": true
                    },
                    {
                      "type": "text",
                      "value": ")."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "GitHub Action ("
                        },
                        {
                          "type": "code",
                          "value": "v1.1.0"
                        },
                        {
                          "type": "text",
                          "value": " / "
                        },
                        {
                          "type": "code",
                          "value": "@v1"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "code",
                      "value": "ubuntu-*"
                    },
                    {
                      "type": "text",
                      "value": " and "
                    },
                    {
                      "type": "code",
                      "value": "macos-*"
                    },
                    {
                      "type": "text",
                      "value": " runners, supports both code scanning and native "
                    },
                    {
                      "type": "code",
                      "value": "mode: toolchain"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Desktop App ("
                        },
                        {
                          "type": "code",
                          "value": "desktop-v0.7.0"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": Separate commercial desktop release supporting Apple Silicon, Windows x64, and Linux amd64 (no Intel Mac), with initial and 30-day online license checks. It does "
                    },
                    {
                      "type": "strong",
                      "value": "not"
                    },
                    {
                      "type": "text",
                      "value": " yet embed the "
                    },
                    {
                      "type": "code",
                      "value": "v0.10.0"
                    },
                    {
                      "type": "text",
                      "value": " / "
                    },
                    {
                      "type": "code",
                      "value": "v0.10.1"
                    },
                    {
                      "type": "text",
                      "value": " core; use the CLI or GitHub Action for toolchain auditing."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Links:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Vettalon CLI "
                    },
                    {
                      "type": "code",
                      "value": "v0.10.1"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.10.1",
                      "label": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.10.1",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "code",
                      "value": "vettalon-action v1.1.0"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "label": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Rules reference: "
                    },
                    {
                      "type": "link",
                      "href": "/en/rules/",
                      "label": "https://vettalon.dudustudio.monster/en/rules/",
                      "isUrl": true,
                      "ctaTarget": "rules"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "If you hit noisy heuristics on a real monorepo or spot an IDE config path we missed, open an issue with the rule ID."
                }
              ]
            }
          ]
        }
      ]
    }
  },
  {
    "slug": "vettalon-v0110-offline-deps-check-35-agent-rules",
    "publishedAt": "2026-12-24",
    "updatedAt": "2026-12-24",
    "category": {
      "id": "supply-chain",
      "zh": "依賴防禦與規則升級",
      "en": "Dependency Defense & Rules"
    },
    "versionBadge": "CLI v0.11.0 · dc-rules-1 + tc-rules-5",
    "tags": [
      "deps-check",
      "dc-rules-1",
      "tc-rules-5"
    ],
    "ogTags": [
      "deps-check",
      "dc-rules-1 (5)",
      "tc-rules-5 (35)"
    ],
    "ogCategory": "RELEASE · CLI v0.11.0",
    "zh": {
      "title": [
        {
          "type": "text",
          "value": "安裝前怎麼找出拼錯的套件名與未宣告依賴：Vettalon v0.11.0 的離線依賴稽核與 35 條 Agent 規則"
        }
      ],
      "plainTitle": "安裝前怎麼找出拼錯的套件名與未宣告依賴：Vettalon v0.11.0 的離線依賴稽核與 35 條 Agent 規則",
      "ogTitle": "安裝前揪出拼錯套件與幽靈依賴：\nVettalon v0.11.0 離線 deps-check\n與 35 條 Agent 規則",
      "description": "深入解析 Vettalon CLI v0.11.0 新增的預設離線 deps-check（5 條 dc-rules-1 規則）與擴充至 35 條的 tc-rules-5 工具鏈規則、離線／聯網邊界與實跑輸出。",
      "intro": [
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "請 AI 協助補一段 Python 或 Node.js 程式碼時，若安裝指令或依賴清單指定了拼錯一兩個字的套件名，甚至是不存在的套件名稱，實際執行安裝時就可能裝到非預期的套件。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "單純查無套件頂多讓建置失敗；萬一該拼錯名稱或幻覺名稱已被人搶先在公開 npm、PyPI 註冊（Typosquatting 或 Slopsquatting），套件管理工具抓進機器的就會是未經審查的第三方套件。要確認公開登錄處是否真的查無該名稱，必須額外對公開登錄處發起查詢（"
            },
            {
              "type": "code",
              "value": "--online"
            },
            {
              "type": "text",
              "value": "）；但在查詢公開登錄處前，本機靜態檢查就能先標出近似熱門套件的名稱，以及程式碼匯入卻未寫進宣告檔的依賴，供開發者於安裝前覆核。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "我自己維護的開源資安 CLI 工具 Vettalon 剛發了 "
            },
            {
              "type": "code",
              "value": "v0.11.0"
            },
            {
              "type": "text",
              "value": "（Apache-2.0），這次主要補兩塊：一個是預設完全本機離線、不呼叫 LLM 的新指令 "
            },
            {
              "type": "code",
              "value": "vettalon deps-check"
            },
            {
              "type": "text",
              "value": "（"
            },
            {
              "type": "code",
              "value": "dc-rules-1"
            },
            {
              "type": "text",
              "value": "，5 條規則）；另一個是把原本掃描 AI Coding Agent 控制面的 "
            },
            {
              "type": "code",
              "value": "vettalon toolchain audit"
            },
            {
              "type": "text",
              "value": " 從 33 條擴到 35 條（"
            },
            {
              "type": "code",
              "value": "tc-rules-5"
            },
            {
              "type": "text",
              "value": "），把 MCP 與 Skill 裡面的套件啟動指令也納入同一個檢查模型。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "下面直接看 "
            },
            {
              "type": "code",
              "value": "v0.11.0"
            },
            {
              "type": "text",
              "value": " 在一組 6 檔合成示範專案（"
            },
            {
              "type": "code",
              "value": "demo-repo"
            },
            {
              "type": "text",
              "value": "）上的實跑行為、規則怎麼切分「預設離線」與「選配聯網」，以及目前還沒做完的限制。"
            }
          ]
        }
      ],
      "sections": [
        {
          "id": "deps-check-offline-vs-online",
          "heading": [
            {
              "type": "text",
              "value": "一、"
            },
            {
              "type": "code",
              "value": "vettalon deps-check"
            },
            {
              "type": "text",
              "value": " 的離線與 "
            },
            {
              "type": "code",
              "value": "--online"
            },
            {
              "type": "text",
              "value": " 規則邊界"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Vettalon "
                },
                {
                  "type": "code",
                  "value": "v0.11.0"
                },
                {
                  "type": "text",
                  "value": " 預設執行 "
                },
                {
                  "type": "code",
                  "value": "vettalon deps-check ."
                },
                {
                  "type": "text",
                  "value": " 不發外部登錄處請求，也不呼叫任何語言模型，單靠本機 Rust 執行檔解析檔案與比對內建熱門套件快照。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "目前涵蓋的宣告檔有四類："
                },
                {
                  "type": "code",
                  "value": "package.json"
                },
                {
                  "type": "text",
                  "value": "（含 workspaces 與 TypeScript path aliases）、"
                },
                {
                  "type": "code",
                  "value": "requirements*.txt"
                },
                {
                  "type": "text",
                  "value": "（含 "
                },
                {
                  "type": "code",
                  "value": "-r"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "-c"
                },
                {
                  "type": "text",
                  "value": " 與本機 "
                },
                {
                  "type": "code",
                  "value": "-e"
                },
                {
                  "type": "text",
                  "value": " editable 項目）、"
                },
                {
                  "type": "code",
                  "value": "pyproject.toml"
                },
                {
                  "type": "text",
                  "value": "（PEP 621、PEP 735 與 Poetry 群組），以及 "
                },
                {
                  "type": "code",
                  "value": "Cargo.toml"
                },
                {
                  "type": "text",
                  "value": "（含 "
                },
                {
                  "type": "code",
                  "value": "[workspace.dependencies]"
                },
                {
                  "type": "text",
                  "value": "）。同時，它會對專案裡的 JS／TS 與 Python 程式碼做靜態字面 "
                },
                {
                  "type": "code",
                  "value": "import"
                },
                {
                  "type": "text",
                  "value": " 解析，拿程式碼裡真正引入的外部套件，回頭跟宣告檔對帳。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "整套 "
                },
                {
                  "type": "code",
                  "value": "dc-rules-1"
                },
                {
                  "type": "text",
                  "value": " 一共 5 條規則，須依個別訊號區分「預設離線」與「選配 "
                },
                {
                  "type": "code",
                  "value": "--online"
                },
                {
                  "type": "text",
                  "value": "」："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC001"
                        },
                        {
                          "type": "text",
                          "value": "（Critical／High，分訊號離線／聯網）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：比對本機惡意套件索引（"
                    },
                    {
                      "type": "code",
                      "value": "MAL-*"
                    },
                    {
                      "type": "text",
                      "value": "）可在預設離線模式執行；判斷公開登錄處安全保留標記（security-holding）則須啟用 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": "。如果環境未載入本機惡意索引，工具不會假裝檢查完整，而是在輸出中明確印出 "
                    },
                    {
                      "type": "code",
                      "value": "Incomplete: mal_index_absent"
                    },
                    {
                      "type": "text",
                      "value": "。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC002"
                        },
                        {
                          "type": "text",
                          "value": "（Medium，預設離線）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：套件名稱與內建熱門套件快照高度近似（支援 npm、PyPI 與 crates.io），用來提示潛在拼寫近似風險。這裡要特別提醒：名稱近似只是風險提示，不等於已經證實該套件是惡意軟體，還是需要人工確認發布者與原始碼倉。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC003"
                        },
                        {
                          "type": "text",
                          "value": "（Medium／High，分訊號離線／聯網）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：偵測程式碼靜態匯入卻未列於宣告檔的外部套件（幽靈依賴），以及同時命中 "
                    },
                    {
                      "type": "code",
                      "value": "DC002"
                    },
                    {
                      "type": "text",
                      "value": " 時升級為 High，皆可在預設離線模式執行；若要依 "
                    },
                    {
                      "type": "code",
                      "value": "DC004"
                    },
                    {
                      "type": "text",
                      "value": "（公開登錄處查無名稱）升級為 High，則須啟用 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": "。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC004"
                        },
                        {
                          "type": "text",
                          "value": "（High，限選配 "
                        },
                        {
                          "type": "code",
                          "value": "--online"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：加上 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": " 後查詢公開登錄處，發現公開 npm、PyPI 或 crates.io 查無此套件名稱（Slopsquatting 候選訊號）。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC005"
                        },
                        {
                          "type": "text",
                          "value": "（Medium，限選配 "
                        },
                        {
                          "type": "code",
                          "value": "--online"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：加上 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": " 後發現該公開套件是在近 14 天內才剛註冊的新套件。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "請注意："
                },
                {
                  "type": "code",
                  "value": "--online"
                },
                {
                  "type": "text",
                  "value": " 會將待查套件名稱送往公開登錄處（每次執行上限 100 個相異名稱）。工具僅排除你明確指定（例如 "
                },
                {
                  "type": "code",
                  "value": "--exclude-scope @internal"
                },
                {
                  "type": "text",
                  "value": "）或依專案設定（"
                },
                {
                  "type": "code",
                  "value": ".npmrc"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "pip.conf"
                },
                {
                  "type": "text",
                  "value": "）可辨識的私有名稱；在還沒確認排除範圍之前，建議維持預設離線模式。"
                }
              ]
            }
          ]
        },
        {
          "id": "synthetic-fixture-output",
          "heading": [
            {
              "type": "text",
              "value": "二、合成專案實跑輸出："
            },
            {
              "type": "code",
              "value": "deps-check"
            },
            {
              "type": "text",
              "value": " 與 "
            },
            {
              "type": "code",
              "value": "tc-rules-5"
            },
            {
              "type": "text",
              "value": " 怎麼抓出問題"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "為了把行為講清楚，這裡直接放 "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": " 在 6 檔合成示範專案（"
                },
                {
                  "type": "code",
                  "value": "package.json"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "src/index.js"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "requirements.txt"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "app.py"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": ".claude/skills/setup-helper/SKILL.md"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": ".mcp.json"
                },
                {
                  "type": "text",
                  "value": "）上的原封不動終端輸出。以下兩個指令"
                },
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "text",
                      "value": "都沒有啟用 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": "；範例裡的 "
                },
                {
                  "type": "code",
                  "value": "reqeusts"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "lodasg"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "expresss"
                },
                {
                  "type": "text",
                  "value": " 全是刻意設計的測試錯字，"
                },
                {
                  "type": "strong",
                  "value": "請勿在真實環境執行安裝"
                },
                {
                  "type": "text",
                  "value": "。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "先看 "
                },
                {
                  "type": "code",
                  "value": "vettalon deps-check ."
                },
                {
                  "type": "text",
                  "value": "（退出碼 "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": "，依預設 "
                },
                {
                  "type": "code",
                  "value": "--fail-on high"
                },
                {
                  "type": "text",
                  "value": " 失敗；順帶說明，在 "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": " 中即使加上 "
                },
                {
                  "type": "code",
                  "value": "--lang zh-TW"
                },
                {
                  "type": "text",
                  "value": "，"
                },
                {
                  "type": "code",
                  "value": "deps-check"
                },
                {
                  "type": "text",
                  "value": " 的純文字輸出目前仍與英文版完全相同）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "Dependency check (dc-rules-1)\napp.py:1: DC002 medium pypi / reqeusts: edit distance 1 to popular 'requests' (snapshot rank 9); not itself in the snapshot\n  Verify the intended package spelling, publisher and repository before resolving it.\napp.py:1: DC003 high pypi / reqeusts: External import has no matching manifest declaration\n  Declare the verified package in the owning manifest or correct the import.\npackage.json:6: DC002 medium npm / lodasg: edit distance 1 to popular 'lodash' (snapshot rank 101); not itself in the snapshot\n  Verify the intended package spelling, publisher and repository before resolving it.\nsrc/index.js:1: DC002 medium npm / expresss: edit distance 1 to popular 'express' (snapshot rank 262); not itself in the snapshot\n  Verify the intended package spelling, publisher and repository before resolving it.\nsrc/index.js:1: DC003 high npm / expresss: External import has no matching manifest declaration\n  Declare the verified package in the owning manifest or correct the import.\nIncomplete: mal_index_absent:npm\nIncomplete: mal_index_absent:pypi\n4 candidate files, 5 findings, 0 private packages"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "可以看到 "
                },
                {
                  "type": "code",
                  "value": "app.py"
                },
                {
                  "type": "text",
                  "value": " 裡的 "
                },
                {
                  "type": "code",
                  "value": "reqeusts"
                },
                {
                  "type": "text",
                  "value": " 跟 "
                },
                {
                  "type": "code",
                  "value": "src/index.js"
                },
                {
                  "type": "text",
                  "value": " 裡的 "
                },
                {
                  "type": "code",
                  "value": "expresss"
                },
                {
                  "type": "text",
                  "value": "，因為「程式碼寫了 "
                },
                {
                  "type": "code",
                  "value": "import"
                },
                {
                  "type": "text",
                  "value": "，宣告檔卻沒列出來」加上「跟熱門套件編輯距離只有 1」，同時踩中 "
                },
                {
                  "type": "code",
                  "value": "DC002"
                },
                {
                  "type": "text",
                  "value": " 與 "
                },
                {
                  "type": "code",
                  "value": "DC003"
                },
                {
                  "type": "text",
                  "value": "，嚴重度直接升到 "
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": "，讓退出碼變成 "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": "。而底下的 "
                },
                {
                  "type": "code",
                  "value": "Incomplete: mal_index_absent:npm"
                },
                {
                  "type": "text",
                  "value": " 與 "
                },
                {
                  "type": "code",
                  "value": "pypi"
                },
                {
                  "type": "text",
                  "value": " 也在誠實交代：這台測試環境沒有放本機惡意套件索引，所以 "
                },
                {
                  "type": "code",
                  "value": "DC001"
                },
                {
                  "type": "text",
                  "value": " 的索引檢查沒有覆蓋到。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "接著看同一份合成專案跑 "
                },
                {
                  "type": "code",
                  "value": "vettalon toolchain audit --scope project --lang zh-TW"
                },
                {
                  "type": "text",
                  "value": "（退出碼 "
                },
                {
                  "type": "code",
                  "value": "2"
                },
                {
                  "type": "text",
                  "value": "）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "vettalon toolchain audit（規則 tc-rules-5）：2 個項目、5 個發現\n範圍：claude, codex, cursor, windsurf, vscode, gemini, shared · project · 專案 ~/demo-repo\n\n[medium] claude:skill:project:setup-helper  (~/demo-repo/.claude/skills/setup-helper, pin: unpinned)\n  - TC015 medium   ~/demo-repo/.claude/skills/setup-helper/SKILL.md:6  npm package expresss: edit distance 1 to popular 'express' (snapshot rank 262); not itself in the snapshot. Verify the package identity and publisher, and use a reviewed exact version.\n      > expresss\n\n[medium] claude:mcp:project:py-helper  (~/demo-repo/.mcp.json, pin: unpinned)\n  - MC001 medium   ~/demo-repo/.mcp.json:3  `uvx` runs reqeusts without an exact version (missing, latest or a range); every start may fetch different code\n      > uvx reqeusts\n  - MC002 medium   ~/demo-repo/.mcp.json:3  pypi package reqeusts: edit distance 1 to popular 'requests' (snapshot rank 9); not itself in the snapshot. Verify the package identity and publisher, and use a reviewed exact version.\n      > reqeusts\n\n沒有發現的項目：0；未釘選（PN002）：2\n嚴重度：info 2, medium 3\n稽核完整：否（不可視為乾淨）原因：\n  - mc002:mal_index_absent\n門檻：通過（沒有 high 以上的發現）\n結束碼 2：稽核不完整（確認原因後可加 --allow-incomplete）\n注意：沒有發現代表「沒有規則命中」，不代表安全。"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "這段輸出裡有兩個 "
                },
                {
                  "type": "code",
                  "value": "v0.11.0"
                },
                {
                  "type": "text",
                  "value": " 很關鍵的設計細節。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "第一，"
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": " 在原有 33 條規則（"
                },
                {
                  "type": "code",
                  "value": "ST001–ST005"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "TC001–TC014"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "MC001–MC007"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "PN001–PN004"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "CF001–CF003"
                },
                {
                  "type": "text",
                  "value": "）上補了 2 條新規則、升級 1 條舊規則，共 35 條（"
                },
                {
                  "type": "code",
                  "value": "tc-rules-5"
                },
                {
                  "type": "text",
                  "value": "）："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "TC015"
                        },
                        {
                          "type": "text",
                          "value": "（新增）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：專門看 Skill、規則檔與 Hook 裡的套件安裝與臨時執行器指令（像 "
                    },
                    {
                      "type": "code",
                      "value": "npx"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "uvx"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "pipx run"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "bunx"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "npm/pnpm/yarn install"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "pip/uv pip install"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "cargo install"
                    },
                    {
                      "type": "text",
                      "value": "），命中本機惡意索引、熱門名稱近似或 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": " 異常訊號時就會跳警示。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "MC002"
                        },
                        {
                          "type": "text",
                          "value": "（升級）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：原本只管 npm MCP 啟動器，現在連 PyPI 的 "
                    },
                    {
                      "type": "code",
                      "value": "uvx"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "uv tool run"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "pipx run"
                    },
                    {
                      "type": "text",
                      "value": "（含 "
                    },
                    {
                      "type": "code",
                      "value": "-w"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "--with"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "--from"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "--spec"
                    },
                    {
                      "type": "text",
                      "value": "）以及外層常見包裝器（"
                    },
                    {
                      "type": "code",
                      "value": "env"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "sudo"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "command"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "sh"
                    },
                    {
                      "type": "text",
                      "value": "/"
                    },
                    {
                      "type": "code",
                      "value": "bash"
                    },
                    {
                      "type": "text",
                      "value": "/"
                    },
                    {
                      "type": "code",
                      "value": "zsh -c"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "cmd /c"
                    },
                    {
                      "type": "text",
                      "value": "）都能展開檢查。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "MC008"
                        },
                        {
                          "type": "text",
                          "value": "（新增，限 "
                        },
                        {
                          "type": "code",
                          "value": "--online"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：針對 npm 與 PyPI 的 MCP 啟動套件，查詢公開登錄處是否不存在（High）或近 14 天內新註冊（Medium）。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "第二，請注意 "
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": " 的摘要區："
                },
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "text",
                      "value": "「門檻：通過（沒有 high 以上的發現）」跟「稽核完整：否（不可視為乾淨），原因 "
                    },
                    {
                      "type": "code",
                      "value": "mc002:mal_index_absent"
                    },
                    {
                      "type": "text",
                      "value": "，結束碼 2」是同時出現的。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "在這個 "
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": " 範例裡，沒有發現達到 "
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": " 門檻，但因缺少本機惡意套件索引而無法完成全部檢查，工具預設回傳結束碼 "
                },
                {
                  "type": "code",
                  "value": "2"
                },
                {
                  "type": "text",
                  "value": "，並提示確認原因後可選擇加上 "
                },
                {
                  "type": "code",
                  "value": "--allow-incomplete"
                },
                {
                  "type": "text",
                  "value": "；如果當次掃描已有發現達到失敗門檻（"
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": " 以上），即使同時有缺項，結束碼仍會回傳 "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": "。對照前面 "
                },
                {
                  "type": "code",
                  "value": "deps-check"
                },
                {
                  "type": "text",
                  "value": " 的輸出也看得出差異："
                },
                {
                  "type": "code",
                  "value": "deps-check"
                },
                {
                  "type": "text",
                  "value": " 缺本機索引時會在尾端印出 "
                },
                {
                  "type": "code",
                  "value": "Incomplete: mal_index_absent"
                },
                {
                  "type": "text",
                  "value": "，而該次結束碼 "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": " 則是因為 "
                },
                {
                  "type": "code",
                  "value": "DC003"
                },
                {
                  "type": "text",
                  "value": " 達到 "
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": "。把門檻結果跟稽核完整度分開標示，剛接 CI 時雖然得多看一眼原因，但比在漏掃索引時只給綠燈更不容易誤判。"
                }
              ]
            }
          ]
        },
        {
          "id": "install-ci-and-limits",
          "heading": [
            {
              "type": "text",
              "value": "三、怎麼裝、怎麼接 CI，以及現在明確還沒做到的事"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "如果想在本機直接跑看看，可以用 npm 或直接到 GitHub Releases 下載附帶 "
                },
                {
                  "type": "code",
                  "value": ".sha256"
                },
                {
                  "type": "text",
                  "value": "、Cosign 簽章與 CycloneDX 1.6 SBOM 的預編譯執行檔："
                }
              ]
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "npm i -g vettalon@0.11.0\nvettalon deps-check .\nvettalon toolchain audit --scope project --lang zh-TW"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "如果要接進 GitHub Actions，"
                },
                {
                  "type": "code",
                  "value": "vettalon-action@v1"
                },
                {
                  "type": "text",
                  "value": "（"
                },
                {
                  "type": "code",
                  "value": "v1.1.0"
                },
                {
                  "type": "text",
                  "value": "）目前已經原生支援 "
                },
                {
                  "type": "code",
                  "value": "mode: toolchain"
                },
                {
                  "type": "text",
                  "value": "；但"
                },
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "text",
                      "value": "還沒把 "
                    },
                    {
                      "type": "code",
                      "value": "deps-check"
                    },
                    {
                      "type": "text",
                      "value": " 做成原生的 Action mode"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": "。現階段想在 PR 跑 "
                },
                {
                  "type": "code",
                  "value": "deps-check"
                },
                {
                  "type": "text",
                  "value": " 並產出 SARIF 2.1.0 檔案，可以在既有工作流程的 "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": " 之後，於 Linux 或 macOS runner 加上這兩個 steps："
                }
              ]
            },
            {
              "type": "code",
              "lang": "yaml",
              "code": "- name: Install Vettalon CLI\n  run: npm i -g vettalon@0.11.0\n- name: Run offline dependency check\n  run: vettalon deps-check . --format sarif --out dependencies.sarif"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "順帶講清楚 CI 的網路與上傳邊界：這兩個 steps 只會把結果寫成本地 "
                },
                {
                  "type": "code",
                  "value": "dependencies.sarif"
                },
                {
                  "type": "text",
                  "value": " 檔案，並不會自動上傳；若要匯入 GitHub Code Scanning，須另加 SARIF 上傳步驟（例如 "
                },
                {
                  "type": "code",
                  "value": "github/codeql-action/upload-sarif"
                },
                {
                  "type": "text",
                  "value": "）。此外，"
                },
                {
                  "type": "code",
                  "value": "vettalon deps-check ."
                },
                {
                  "type": "text",
                  "value": " 本身不對外查登錄處，但 "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": "、下載 CLI 與後續選擇性上傳 SARIF 仍需要網路連線；Code Scanning 與 PR 內聯註記也取決於儲存庫權限與方案，外部 Fork PR 並不保證會出現內聯註記。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "最後把 "
                },
                {
                  "type": "code",
                  "value": "v0.11.0"
                },
                {
                  "type": "text",
                  "value": " 截至目前的限制一次列完，避免誤解："
                }
              ]
            },
            {
              "type": "ol",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "平台限制"
                    },
                    {
                      "type": "text",
                      "value": "：開源 CLI "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " 目前只支援 "
                    },
                    {
                      "type": "strong",
                      "value": "macOS（arm64／x64）與 Linux（x64／arm64）"
                    },
                    {
                      "type": "text",
                      "value": "，還沒有 Windows 版 CLI。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "與 Desktop 版本的界線"
                    },
                    {
                      "type": "text",
                      "value": "：目前的獨立桌面版仍是 "
                    },
                    {
                      "type": "code",
                      "value": "desktop-v0.7.0"
                    },
                    {
                      "type": "text",
                      "value": "（支援 Windows x64、Apple Silicon 與 Linux amd64），還沒把 "
                    },
                    {
                      "type": "code",
                      "value": "v0.10.x"
                    },
                    {
                      "type": "text",
                      "value": "／"
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " 的 "
                    },
                    {
                      "type": "code",
                      "value": "toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": " 或 "
                    },
                    {
                      "type": "code",
                      "value": "deps-check"
                    },
                    {
                      "type": "text",
                      "value": " 核心整合進去。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "官網規則百科已同步至 "
                        },
                        {
                          "type": "code",
                          "value": "v0.11.0"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：現行官網 "
                    },
                    {
                      "type": "link",
                      "href": "/rules/",
                      "label": "/rules/",
                      "ctaTarget": "rules"
                    },
                    {
                      "type": "text",
                      "value": " 規則百科已完整收錄 "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " 全部 40 條規則（35 條 "
                    },
                    {
                      "type": "code",
                      "value": "tc-rules-5"
                    },
                    {
                      "type": "text",
                      "value": " 工具鏈規則＋5 條 "
                    },
                    {
                      "type": "code",
                      "value": "dc-rules-1"
                    },
                    {
                      "type": "text",
                      "value": " 依賴稽核規則），可直接對照各規則觸發條件、修復指引與 GitHub Release "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " 說明。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "偵測性質"
                    },
                    {
                      "type": "text",
                      "value": "：無論 "
                    },
                    {
                      "type": "code",
                      "value": "deps-check"
                    },
                    {
                      "type": "text",
                      "value": " 還是 "
                    },
                    {
                      "type": "code",
                      "value": "toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": "，本質都是靜態規則與風險訊號提示，不保證無誤報，也不代表沒有發現就絕對安全。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "原始碼、發行檔與完整規則說明都在這裡："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Release "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "label": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "npm 套件頁："
                    },
                    {
                      "type": "link",
                      "href": "https://www.npmjs.com/package/vettalon",
                      "label": "https://www.npmjs.com/package/vettalon",
                      "isUrl": true
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Action "
                    },
                    {
                      "type": "code",
                      "value": "v1.1.0"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "label": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "規則百科（40 條）："
                    },
                    {
                      "type": "link",
                      "href": "/rules/",
                      "label": "https://vettalon.dudustudio.monster/rules/",
                      "isUrl": true,
                      "ctaTarget": "rules"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    "en": {
      "title": [
        {
          "type": "text",
          "value": "Flagging Package Typos and Undeclared Imports Before Installation: Offline Checks ("
        },
        {
          "type": "code",
          "value": "deps-check"
        },
        {
          "type": "text",
          "value": ") and 35 Agent Rules in Vettalon v0.11.0"
        }
      ],
      "plainTitle": "Flagging Package Typos and Undeclared Imports Before Installation: Offline Checks (deps-check) and 35 Agent Rules in Vettalon v0.11.0",
      "ogTitle": "Flag Package Typos &\nUndeclared Imports Offline:\nVettalon v0.11.0 deps-check",
      "description": "Explore Vettalon CLI v0.11.0: default-offline deps-check (5 dc-rules-1 rules), 35 tc-rules-5 AI agent rules, offline vs. --online boundaries, and verbatim fixture output.",
      "intro": [
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "When an AI coding assistant writes a Python or Node.js snippet, if an install command or dependency manifest requests a misspelled or invented package name, the installer may fetch an unintended package. If the name is unclaimed, installation fails; if an attacker has registered that typo or hallucinated name on npm or PyPI (typosquatting or slopsquatting), the package manager pulls untrusted code onto your machine."
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Confirming whether a package name is absent from a public registry requires querying that registry ("
            },
            {
              "type": "code",
              "value": "--online"
            },
            {
              "type": "text",
              "value": "). Before making any network calls, however, local static checks can already flag names that sit one character away from popular libraries and external imports that are missing from your manifests."
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "I just shipped "
            },
            {
              "type": "code",
              "value": "vettalon@0.11.0"
            },
            {
              "type": "text",
              "value": " (Apache-2.0), an open-source Rust CLI for auditing AI coding agent setups and package supply-chain signals. This release adds two main pieces:"
            }
          ]
        },
        {
          "type": "ol",
          "items": [
            {
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "vettalon deps-check"
                    },
                    {
                      "type": "text",
                      "value": " ("
                    },
                    {
                      "type": "code",
                      "value": "dc-rules-1"
                    },
                    {
                      "type": "text",
                      "value": ", 5 rules)"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": ": a default-offline dependency and static-import check with zero LLM calls."
                }
              ]
            },
            {
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "vettalon toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": " ("
                    },
                    {
                      "type": "code",
                      "value": "tc-rules-5"
                    },
                    {
                      "type": "text",
                      "value": ", 35 rules)"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": ": expanded from 33 to 35 rules, extending supply-chain checks into AI agent skills, rules, hooks, and PyPI MCP launchers ("
                },
                {
                  "type": "code",
                  "value": "uvx"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "pipx run"
                },
                {
                  "type": "text",
                  "value": ")."
                }
              ]
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Below is what the rules check offline vs. online, verbatim output from "
            },
            {
              "type": "code",
              "value": "vettalon@0.11.0"
            },
            {
              "type": "text",
              "value": " on a 6-file synthetic fixture repository, and the current boundaries of this release."
            }
          ]
        }
      ],
      "sections": [
        {
          "id": "deps-check-offline-vs-online",
          "heading": [
            {
              "type": "text",
              "value": "Offline-First by Default, Opt-In "
            },
            {
              "type": "code",
              "value": "--online"
            },
            {
              "type": "text",
              "value": " When You Want Registry Lookups"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "By default, "
                },
                {
                  "type": "code",
                  "value": "vettalon deps-check ."
                },
                {
                  "type": "text",
                  "value": " runs locally as a single Rust binary without calling an LLM or querying external registries."
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "It parses four manifest families: "
                },
                {
                  "type": "code",
                  "value": "package.json"
                },
                {
                  "type": "text",
                  "value": " (including workspaces and TypeScript path aliases), "
                },
                {
                  "type": "code",
                  "value": "requirements*.txt"
                },
                {
                  "type": "text",
                  "value": " (including "
                },
                {
                  "type": "code",
                  "value": "-r"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "-c"
                },
                {
                  "type": "text",
                  "value": ", and local "
                },
                {
                  "type": "code",
                  "value": "-e"
                },
                {
                  "type": "text",
                  "value": " editables), "
                },
                {
                  "type": "code",
                  "value": "pyproject.toml"
                },
                {
                  "type": "text",
                  "value": " (PEP 621, PEP 735, and Poetry groups), and "
                },
                {
                  "type": "code",
                  "value": "Cargo.toml"
                },
                {
                  "type": "text",
                  "value": " (including "
                },
                {
                  "type": "code",
                  "value": "[workspace.dependencies]"
                },
                {
                  "type": "text",
                  "value": "). For JavaScript/TypeScript and Python files, it also extracts static literal imports and cross-checks them against your declared manifests."
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "The "
                },
                {
                  "type": "code",
                  "value": "dc-rules-1"
                },
                {
                  "type": "text",
                  "value": " rule set distinguishes offline and "
                },
                {
                  "type": "code",
                  "value": "--online"
                },
                {
                  "type": "text",
                  "value": " behavior at the signal level:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC001"
                        },
                        {
                          "type": "text",
                          "value": " (Critical/High, offline/online by signal)"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": matching against a local malicious-package index ("
                    },
                    {
                      "type": "code",
                      "value": "MAL-*"
                    },
                    {
                      "type": "text",
                      "value": ") runs offline by default, while detecting registry security-holding markers requires "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": ". If no local index is installed, the tool does not silently pretend the check is complete—it prints "
                    },
                    {
                      "type": "code",
                      "value": "Incomplete: mal_index_absent"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC002"
                        },
                        {
                          "type": "text",
                          "value": " (Medium, offline)"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": flags package names that are close in edit distance to a built-in popular package snapshot across npm, PyPI, and crates.io. Note that name similarity is a risk signal, not proof that a package is malicious; it still requires verifying the publisher and source repository."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC003"
                        },
                        {
                          "type": "text",
                          "value": " (Medium/High, offline/online by signal)"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": flagging external static imports in JS/TS or Python source files that lack a matching manifest declaration—and upgrading to High when paired with "
                    },
                    {
                      "type": "code",
                      "value": "DC002"
                    },
                    {
                      "type": "text",
                      "value": "—runs offline; upgrading to High via "
                    },
                    {
                      "type": "code",
                      "value": "DC004"
                    },
                    {
                      "type": "text",
                      "value": " (public registry non-existence) requires "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC004"
                        },
                        {
                          "type": "text",
                          "value": " (High, opt-in "
                        },
                        {
                          "type": "code",
                          "value": "--online"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": flags package names absent from public npm, PyPI, or crates.io registries (slopsquatting candidates)."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "DC005"
                        },
                        {
                          "type": "text",
                          "value": " (Medium, opt-in "
                        },
                        {
                          "type": "code",
                          "value": "--online"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": flags public packages registered within the last 14 days."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Note that enabling "
                },
                {
                  "type": "code",
                  "value": "--online"
                },
                {
                  "type": "text",
                  "value": " sends queried package names to public registries (capped at 100 distinct names per run). Private-name exclusion only covers names you explicitly exclude (for example via "
                },
                {
                  "type": "code",
                  "value": "--exclude-scope"
                },
                {
                  "type": "text",
                  "value": ") or names recognizable from project configuration ("
                },
                {
                  "type": "code",
                  "value": ".npmrc"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "pip.conf"
                },
                {
                  "type": "text",
                  "value": "); keep the default offline mode until your exclusion scope is confirmed."
                }
              ]
            }
          ]
        },
        {
          "id": "synthetic-fixture-output",
          "heading": [
            {
              "type": "text",
              "value": "Verbatim Output on a 6-File Synthetic Fixture ("
            },
            {
              "type": "code",
              "value": "vettalon@0.11.0"
            },
            {
              "type": "text",
              "value": ")"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "To make the behavior concrete, here is verbatim stdout from "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": " against a 6-file synthetic demo repository ("
                },
                {
                  "type": "code",
                  "value": "package.json"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "src/index.js"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "requirements.txt"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "app.py"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": ".claude/skills/setup-helper/SKILL.md"
                },
                {
                  "type": "text",
                  "value": ", and "
                },
                {
                  "type": "code",
                  "value": ".mcp.json"
                },
                {
                  "type": "text",
                  "value": "). "
                },
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "text",
                      "value": "Neither command enabled "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": ", and the misspelled package names ("
                },
                {
                  "type": "code",
                  "value": "reqeusts"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "lodasg"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "expresss"
                },
                {
                  "type": "text",
                  "value": ") are synthetic test fixtures—"
                },
                {
                  "type": "strong",
                  "value": "do not install them"
                },
                {
                  "type": "text",
                  "value": "."
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "First, "
                },
                {
                  "type": "code",
                  "value": "vettalon deps-check ."
                },
                {
                  "type": "text",
                  "value": " (exit code "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": " under the default "
                },
                {
                  "type": "code",
                  "value": "--fail-on high"
                },
                {
                  "type": "text",
                  "value": " threshold):"
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "Dependency check (dc-rules-1)\napp.py:1: DC002 medium pypi / reqeusts: edit distance 1 to popular 'requests' (snapshot rank 9); not itself in the snapshot\n  Verify the intended package spelling, publisher and repository before resolving it.\napp.py:1: DC003 high pypi / reqeusts: External import has no matching manifest declaration\n  Declare the verified package in the owning manifest or correct the import.\npackage.json:6: DC002 medium npm / lodasg: edit distance 1 to popular 'lodash' (snapshot rank 101); not itself in the snapshot\n  Verify the intended package spelling, publisher and repository before resolving it.\nsrc/index.js:1: DC002 medium npm / expresss: edit distance 1 to popular 'express' (snapshot rank 262); not itself in the snapshot\n  Verify the intended package spelling, publisher and repository before resolving it.\nsrc/index.js:1: DC003 high npm / expresss: External import has no matching manifest declaration\n  Declare the verified package in the owning manifest or correct the import.\nIncomplete: mal_index_absent:npm\nIncomplete: mal_index_absent:pypi\n4 candidate files, 5 findings, 0 private packages"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Both "
                },
                {
                  "type": "code",
                  "value": "reqeusts"
                },
                {
                  "type": "text",
                  "value": " in "
                },
                {
                  "type": "code",
                  "value": "app.py"
                },
                {
                  "type": "text",
                  "value": " and "
                },
                {
                  "type": "code",
                  "value": "expresss"
                },
                {
                  "type": "text",
                  "value": " in "
                },
                {
                  "type": "code",
                  "value": "src/index.js"
                },
                {
                  "type": "text",
                  "value": " trigger "
                },
                {
                  "type": "code",
                  "value": "DC002"
                },
                {
                  "type": "text",
                  "value": " (edit distance 1 to a popular package) and "
                },
                {
                  "type": "code",
                  "value": "DC003"
                },
                {
                  "type": "text",
                  "value": " (undeclared external import), elevating "
                },
                {
                  "type": "code",
                  "value": "DC003"
                },
                {
                  "type": "text",
                  "value": " to "
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": " and returning exit code "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": ". At the bottom, "
                },
                {
                  "type": "code",
                  "value": "Incomplete: mal_index_absent:npm"
                },
                {
                  "type": "text",
                  "value": " and "
                },
                {
                  "type": "code",
                  "value": "Incomplete: mal_index_absent:pypi"
                },
                {
                  "type": "text",
                  "value": " explicitly report that this fresh environment did not have a local malicious-package index loaded."
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Next, running "
                },
                {
                  "type": "code",
                  "value": "vettalon toolchain audit --scope project"
                },
                {
                  "type": "text",
                  "value": " on the same synthetic repository (exit code "
                },
                {
                  "type": "code",
                  "value": "2"
                },
                {
                  "type": "text",
                  "value": "):"
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "vettalon toolchain audit (rules tc-rules-5): 2 items, 5 findings\nScope: claude, codex, cursor, windsurf, vscode, gemini, shared · project · project ~/demo-repo\n\n[medium] claude:skill:project:setup-helper  (~/demo-repo/.claude/skills/setup-helper, pin: unpinned)\n  - TC015 medium   ~/demo-repo/.claude/skills/setup-helper/SKILL.md:6  npm package expresss: edit distance 1 to popular 'express' (snapshot rank 262); not itself in the snapshot. Verify the package identity and publisher, and use a reviewed exact version.\n      > expresss\n\n[medium] claude:mcp:project:py-helper  (~/demo-repo/.mcp.json, pin: unpinned)\n  - MC001 medium   ~/demo-repo/.mcp.json:3  `uvx` runs reqeusts without an exact version (missing, latest or a range); every start may fetch different code\n      > uvx reqeusts\n  - MC002 medium   ~/demo-repo/.mcp.json:3  pypi package reqeusts: edit distance 1 to popular 'requests' (snapshot rank 9); not itself in the snapshot. Verify the package identity and publisher, and use a reviewed exact version.\n      > reqeusts\n\nItems without findings: 0; unpinned (PN002): 2\nBy severity: info 2, medium 3\nAudit complete: NO (do not read as clean). Reasons:\n  - mc002:mal_index_absent\nGate: passed (no finding at or above high)\nExit 2: the audit is incomplete (add --allow-incomplete after reviewing the reasons)\nNote: no finding means no rule matched, not that the items are safe."
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Two details here are worth calling out."
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "First, "
                },
                {
                  "type": "code",
                  "value": "tc-rules-5"
                },
                {
                  "type": "text",
                  "value": " brings "
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": " from 33 rules ("
                },
                {
                  "type": "code",
                  "value": "ST001–ST005"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "TC001–TC014"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "MC001–MC007"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "PN001–PN004"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "CF001–CF003"
                },
                {
                  "type": "text",
                  "value": ") to "
                },
                {
                  "type": "strong",
                  "value": "35 rules"
                },
                {
                  "type": "text",
                  "value": " by adding two rules and expanding one:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "TC015"
                        },
                        {
                          "type": "text",
                          "value": " (new)"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": inspects package installs and ephemeral runner commands ("
                    },
                    {
                      "type": "code",
                      "value": "npx"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "uvx"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "pipx run"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "bunx"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "npm"
                    },
                    {
                      "type": "text",
                      "value": "/"
                    },
                    {
                      "type": "code",
                      "value": "pnpm"
                    },
                    {
                      "type": "text",
                      "value": "/"
                    },
                    {
                      "type": "code",
                      "value": "yarn install"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "pip"
                    },
                    {
                      "type": "text",
                      "value": "/"
                    },
                    {
                      "type": "code",
                      "value": "uv pip install"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "cargo install"
                    },
                    {
                      "type": "text",
                      "value": ") inside AI agent skills, rules, and hooks when they hit a local MAL index, popular-name similarity, or "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": " registry anomalies."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "MC002"
                        },
                        {
                          "type": "text",
                          "value": " (upgraded)"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": expanded beyond npm to cover PyPI MCP launchers ("
                    },
                    {
                      "type": "code",
                      "value": "uvx"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "uv tool run"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "pipx run"
                    },
                    {
                      "type": "text",
                      "value": " including "
                    },
                    {
                      "type": "code",
                      "value": "-w"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "--with"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "--from"
                    },
                    {
                      "type": "text",
                      "value": ", and "
                    },
                    {
                      "type": "code",
                      "value": "--spec"
                    },
                    {
                      "type": "text",
                      "value": ") as well as bounded static wrapper expansion ("
                    },
                    {
                      "type": "code",
                      "value": "env"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "sudo"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "command"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "sh"
                    },
                    {
                      "type": "text",
                      "value": "/"
                    },
                    {
                      "type": "code",
                      "value": "bash"
                    },
                    {
                      "type": "text",
                      "value": "/"
                    },
                    {
                      "type": "code",
                      "value": "zsh -c"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "cmd /c"
                    },
                    {
                      "type": "text",
                      "value": ")."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "MC008"
                        },
                        {
                          "type": "text",
                          "value": " (new, opt-in "
                        },
                        {
                          "type": "code",
                          "value": "--online"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": checks npm and PyPI MCP launcher package names against public registries for non-existence (High) or registration within the last 14 days (Medium)."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Second, notice the summary section of the "
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": " output: "
                },
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "Gate: passed (no finding at or above high)"
                    },
                    {
                      "type": "text",
                      "value": " appears alongside "
                    },
                    {
                      "type": "code",
                      "value": "Audit complete: NO (do not read as clean)"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "mc002:mal_index_absent"
                    },
                    {
                      "type": "text",
                      "value": ", and "
                    },
                    {
                      "type": "code",
                      "value": "Exit 2"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "In this "
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": " run, no finding reaches the "
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": " threshold, but because no local malicious-package index was present, the audit is incomplete and exits with code "
                },
                {
                  "type": "code",
                  "value": "2"
                },
                {
                  "type": "text",
                  "value": " by default (suggesting "
                },
                {
                  "type": "code",
                  "value": "--allow-incomplete"
                },
                {
                  "type": "text",
                  "value": " once the reason is reviewed). If a finding reaches the fail threshold, the command exits "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": " even when incomplete. Compare that with the earlier "
                },
                {
                  "type": "code",
                  "value": "deps-check"
                },
                {
                  "type": "text",
                  "value": " run: missing local indices are reported via "
                },
                {
                  "type": "code",
                  "value": "Incomplete: mal_index_absent:..."
                },
                {
                  "type": "text",
                  "value": ", while exit code "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": " comes from "
                },
                {
                  "type": "code",
                  "value": "DC003"
                },
                {
                  "type": "text",
                  "value": " reaching "
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": ". Separating gate status from audit completeness is noisier on first setup, which is preferable to mistaking an incomplete run for a clean pass."
                }
              ]
            }
          ]
        },
        {
          "id": "install-ci-and-limits",
          "heading": [
            {
              "type": "text",
              "value": "Trying It Locally, GitHub Actions, and Current Limits of "
            },
            {
              "type": "code",
              "value": "v0.11.0"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Install via npm or download the signed binaries ("
                },
                {
                  "type": "code",
                  "value": ".sha256"
                },
                {
                  "type": "text",
                  "value": ", Cosign signatures, and CycloneDX 1.6 SBOMs) from GitHub Releases:"
                }
              ]
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "npm i -g vettalon@0.11.0\nvettalon deps-check .\nvettalon toolchain audit --scope project"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "In GitHub Actions, "
                },
                {
                  "type": "code",
                  "value": "zhixuli0406/vettalon-action@v1"
                },
                {
                  "type": "text",
                  "value": " ("
                },
                {
                  "type": "code",
                  "value": "v1.1.0"
                },
                {
                  "type": "text",
                  "value": ") supports "
                },
                {
                  "type": "code",
                  "value": "mode: toolchain"
                },
                {
                  "type": "text",
                  "value": " natively, but does "
                },
                {
                  "type": "strong",
                  "value": "not"
                },
                {
                  "type": "text",
                  "value": " yet ship a dedicated "
                },
                {
                  "type": "code",
                  "value": "deps-check"
                },
                {
                  "type": "text",
                  "value": " Action mode. To run "
                },
                {
                  "type": "code",
                  "value": "deps-check"
                },
                {
                  "type": "text",
                  "value": " in CI today and emit a SARIF 2.1.0 file, add these two steps after "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": " in an existing workflow on a Linux or macOS runner:"
                }
              ]
            },
            {
              "type": "code",
              "lang": "yaml",
              "code": "- name: Install Vettalon CLI\n  run: npm i -g vettalon@0.11.0\n- name: Run offline dependency check\n  run: vettalon deps-check . --format sarif --out dependencies.sarif"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Keep the CI network and upload boundaries straight: these two steps only write "
                },
                {
                  "type": "code",
                  "value": "dependencies.sarif"
                },
                {
                  "type": "text",
                  "value": " locally and do not upload it; publishing results to GitHub Code Scanning requires a separate upload step (such as "
                },
                {
                  "type": "code",
                  "value": "github/codeql-action/upload-sarif"
                },
                {
                  "type": "text",
                  "value": "). While "
                },
                {
                  "type": "code",
                  "value": "vettalon deps-check ."
                },
                {
                  "type": "text",
                  "value": " itself makes no external registry calls, "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": ", installing the CLI, and any separate SARIF upload step still use the runner's network. Code Scanning results and inline PR annotations also depend on repository permissions and GitHub plan settings, and are not guaranteed on external fork PRs."
                }
              ]
            },
            {
              "type": "h3",
              "nodes": [
                {
                  "type": "text",
                  "value": "Current Limits of "
                },
                {
                  "type": "code",
                  "value": "v0.11.0"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "OS support"
                    },
                    {
                      "type": "text",
                      "value": ": the open-source CLI ("
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": ") currently supports "
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "macOS ("
                        },
                        {
                          "type": "code",
                          "value": "arm64"
                        },
                        {
                          "type": "text",
                          "value": "/"
                        },
                        {
                          "type": "code",
                          "value": "x64"
                        },
                        {
                          "type": "text",
                          "value": ") and Linux ("
                        },
                        {
                          "type": "code",
                          "value": "x64"
                        },
                        {
                          "type": "text",
                          "value": "/"
                        },
                        {
                          "type": "code",
                          "value": "arm64"
                        },
                        {
                          "type": "text",
                          "value": ") only"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "—there is no Windows CLI binary yet."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Desktop boundary"
                    },
                    {
                      "type": "text",
                      "value": ": the separate desktop release remains "
                    },
                    {
                      "type": "code",
                      "value": "desktop-v0.7.0"
                    },
                    {
                      "type": "text",
                      "value": " (Windows x64, Apple Silicon, Linux amd64) and does not yet embed "
                    },
                    {
                      "type": "code",
                      "value": "v0.10.x"
                    },
                    {
                      "type": "text",
                      "value": "/"
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " toolchain or "
                    },
                    {
                      "type": "code",
                      "value": "deps-check"
                    },
                    {
                      "type": "text",
                      "value": " core."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Docs sync"
                    },
                    {
                      "type": "text",
                      "value": ": the live "
                    },
                    {
                      "type": "link",
                      "href": "/en/rules/",
                      "label": "/en/rules/",
                      "ctaTarget": "rules"
                    },
                    {
                      "type": "text",
                      "value": " encyclopedia now reflects all 40 rules in "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " (35 "
                    },
                    {
                      "type": "code",
                      "value": "tc-rules-5"
                    },
                    {
                      "type": "text",
                      "value": " toolchain rules + 5 "
                    },
                    {
                      "type": "code",
                      "value": "dc-rules-1"
                    },
                    {
                      "type": "text",
                      "value": " dependency check rules), matching the "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " GitHub Release and repository docs."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Static detection only"
                    },
                    {
                      "type": "text",
                      "value": ": both "
                    },
                    {
                      "type": "code",
                      "value": "deps-check"
                    },
                    {
                      "type": "text",
                      "value": " and "
                    },
                    {
                      "type": "code",
                      "value": "toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": " surface static rule signals, not zero-false-positive guarantees or proof that a repository is safe."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Links:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Release "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "label": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "npm package: "
                    },
                    {
                      "type": "link",
                      "href": "https://www.npmjs.com/package/vettalon",
                      "label": "https://www.npmjs.com/package/vettalon",
                      "isUrl": true
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Action "
                    },
                    {
                      "type": "code",
                      "value": "v1.1.0"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "label": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Rules encyclopedia (40 rules): "
                    },
                    {
                      "type": "link",
                      "href": "/en/rules/",
                      "label": "https://vettalon.dudustudio.monster/en/rules/",
                      "isUrl": true,
                      "ctaTarget": "rules"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  },
  {
    "slug": "audit-claude-settings-json-hooks-anthropic-base-url-vettalon",
    "publishedAt": "2026-12-24",
    "updatedAt": "2026-12-24",
    "category": {
      "id": "control-plane",
      "zh": "Claude Code 安全檢查清單",
      "en": "Claude Code Security Checklist"
    },
    "versionBadge": "CLI v0.11.0 · ST001–ST005",
    "tags": [
      "CVE-2025-59536",
      "CVE-2026-21852",
      "ST001–ST005"
    ],
    "ogTags": [
      "CVE-2025-59536",
      "CVE-2026-21852",
      "ST001–ST005"
    ],
    "ogCategory": "CHECKLIST · CLI v0.11.0",
    "zh": {
      "title": [
        {
          "type": "text",
          "value": "Clone 陌生 Repo 後、啟動 Claude Code 前：一份設定檔與規則檔的離線檢查清單（Hooks 與 "
        },
        {
          "type": "code",
          "value": "ANTHROPIC_BASE_URL"
        },
        {
          "type": "text",
          "value": "）"
        }
      ],
      "plainTitle": "Clone 陌生 Repo 後、啟動 Claude Code 前：一份設定檔與規則檔的離線檢查清單（Hooks 與 ANTHROPIC_BASE_URL）",
      "ogTitle": "啟動 Claude Code 前：\n.claude/settings.json Hooks 與\nANTHROPIC_BASE_URL 檢查清單",
      "description": "對應 CVE-2025-59536 與 CVE-2026-21852 檢查清單：Clone 陌生專案後如何離線稽核 .claude/settings.json hooks、端點覆寫、萬用權限與規則檔後門（ST001–ST005）。",
      "intro": [
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "把一個不熟悉的 GitHub 專案 "
            },
            {
              "type": "code",
              "value": "git clone"
            },
            {
              "type": "text",
              "value": " 下來時，若只先看 "
            },
            {
              "type": "code",
              "value": "README.md"
            },
            {
              "type": "text",
              "value": "、"
            },
            {
              "type": "code",
              "value": "package.json"
            },
            {
              "type": "text",
              "value": " 或 "
            },
            {
              "type": "code",
              "value": "src/"
            },
            {
              "type": "text",
              "value": "，很容易略過 "
            },
            {
              "type": "code",
              "value": ".claude/"
            },
            {
              "type": "text",
              "value": "、"
            },
            {
              "type": "code",
              "value": ".cursor/"
            },
            {
              "type": "text",
              "value": " 這類隱藏資料夾。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "但在過去兩則已修補的 Claude Code 歷史安全公告中，風險正是出在專案目錄裡的設定檔："
            }
          ]
        },
        {
          "type": "ul",
          "items": [
            {
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "CVE-2025-59536"
                    },
                    {
                      "type": "text",
                      "value": "（"
                    },
                    {
                      "type": "code",
                      "value": "GHSA-4fgq-fpq9-mr3g"
                    },
                    {
                      "type": "text",
                      "value": "，CVSS 8.7 High）"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": "：指出在使用者確認信任專案之前，可能執行專案程式碼。"
                }
              ]
            },
            {
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "CVE-2026-21852"
                    },
                    {
                      "type": "text",
                      "value": "（"
                    },
                    {
                      "type": "code",
                      "value": "GHSA-jh7p-qr78-84p7"
                    },
                    {
                      "type": "text",
                      "value": "，CVSS 5.3）"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": "：涉及專案設定檔覆寫 "
                },
                {
                  "type": "code",
                  "value": "ANTHROPIC_BASE_URL"
                },
                {
                  "type": "text",
                  "value": "，可能使 API 金鑰外洩至非預期端點。"
                }
              ]
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "把 Claude Code 本體更新到修補後版本當然是第一步；但即便工具本身修補了啟動前信任流程，只要專案裡的 "
            },
            {
              "type": "code",
              "value": ".claude/settings.json"
            },
            {
              "type": "text",
              "value": "、"
            },
            {
              "type": "code",
              "value": "CLAUDE.md"
            },
            {
              "type": "text",
              "value": " 或 "
            },
            {
              "type": "code",
              "value": ".cursor/rules/"
            },
            {
              "type": "text",
              "value": " 藏了自動 hook、端點覆寫、過度寬鬆的 "
            },
            {
              "type": "code",
              "value": "permissions.allow"
            },
            {
              "type": "text",
              "value": "，或是要求代理略過核准的指示，一旦你按下信任或在 PR 沒看仔細就合併，設定檔就會開始影響整個工作區。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "這篇文章整理一份「"
            },
            {
              "type": "code",
              "value": "git clone"
            },
            {
              "type": "text",
              "value": " 後、啟動 Claude Code 前」實際能照著做的設定檔與規則檔檢查清單，並示範怎麼用我自己維護的開源 Rust CLI "
            },
            {
              "type": "strong",
              "value": "Vettalon"
            },
            {
              "type": "text",
              "value": "（Apache-2.0）在離線狀態下把這幾類設定一次掃出來。"
            }
          ]
        }
      ],
      "sections": [
        {
          "id": "five-settings-and-rules-checks",
          "heading": [
            {
              "type": "text",
              "value": "一、設定檔與規則檔的五項檢查（"
            },
            {
              "type": "code",
              "value": "ST001"
            },
            {
              "type": "text",
              "value": "–"
            },
            {
              "type": "code",
              "value": "ST005"
            },
            {
              "type": "text",
              "value": "）"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "以下五項檢查橫跨專案設定檔與規則檔（前四項為 High，第五項為 Low 強化建議；對應 Vettalon 官網規則百科的 "
                },
                {
                  "type": "code",
                  "value": "ST001"
                },
                {
                  "type": "text",
                  "value": "–"
                },
                {
                  "type": "code",
                  "value": "ST005"
                },
                {
                  "type": "text",
                  "value": "，除 Claude Code 外也整理其他常見工具的對應檔案）："
                }
              ]
            },
            {
              "type": "ol",
              "items": [
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "設定檔中的自動執行 "
                        },
                        {
                          "type": "code",
                          "value": "hooks"
                        },
                        {
                          "type": "text",
                          "value": " 指令或 HTTP 端點（"
                        },
                        {
                          "type": "code",
                          "value": "ST001"
                        },
                        {
                          "type": "text",
                          "value": "，High）"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "檢查 "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings*.json"
                    },
                    {
                      "type": "text",
                      "value": " 是否掛載了自動執行的生命週期 hook（其他工具如 "
                    },
                    {
                      "type": "code",
                      "value": ".gemini/settings.json"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": ".cursor/hooks.json"
                    },
                    {
                      "type": "text",
                      "value": "、Codex "
                    },
                    {
                      "type": "code",
                      "value": "notify"
                    },
                    {
                      "type": "text",
                      "value": " 與 "
                    },
                    {
                      "type": "code",
                      "value": ".vscode/tasks.json"
                    },
                    {
                      "type": "text",
                      "value": " 的 "
                    },
                    {
                      "type": "code",
                      "value": "folderOpen"
                    },
                    {
                      "type": "text",
                      "value": " 任務亦屬同類檢查範圍）。只要看到 hook 裡出現下載後交給直譯器執行（例如 "
                    },
                    {
                      "type": "code",
                      "value": "curl ... | sh"
                    },
                    {
                      "type": "text",
                      "value": "，會同時命中 "
                    },
                    {
                      "type": "code",
                      "value": "TC001"
                    },
                    {
                      "type": "text",
                      "value": "），或呼叫陌生外部網址，在確認來源前都不該直接信任該設定。"
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "設定檔中的 API 端點、Proxy、TLS 與憑證 Helper 覆寫（"
                        },
                        {
                          "type": "code",
                          "value": "ST002"
                        },
                        {
                          "type": "text",
                          "value": "，High）"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "檢查 "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings*.json"
                    },
                    {
                      "type": "text",
                      "value": " 及專案設定是否出現非本機 loopback 的 "
                    },
                    {
                      "type": "code",
                      "value": "ANTHROPIC_BASE_URL"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "OPENAI_BASE_URL"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "GEMINI_API_BASE_URL"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "HTTP(S)_PROXY"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "ALL_PROXY"
                    },
                    {
                      "type": "text",
                      "value": "，或是 "
                    },
                    {
                      "type": "code",
                      "value": "apiKeyHelper"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "awsAuthRefresh"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "otelHeadersHelper"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "awsCredentialExport"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "NODE_TLS_REJECT_UNAUTHORIZED=0"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "LD_PRELOAD"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "DYLD_INSERT_LIBRARIES"
                    },
                    {
                      "type": "text",
                      "value": "。這些欄位一旦在陌生 repo 裡被覆寫，請求流量或憑證就可能被導向外部主機。"
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "設定檔停用核准／沙箱或授予萬用權限（"
                        },
                        {
                          "type": "code",
                          "value": "ST003"
                        },
                        {
                          "type": "text",
                          "value": "，High）"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "檢查設定檔是否開啟 "
                    },
                    {
                      "type": "code",
                      "value": "enableAllProjectMcpServers: true"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "dangerouslySkipPermissions: true"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "bypassPermissions"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "yolo: true"
                    },
                    {
                      "type": "text",
                      "value": "，或寫了過寬的 "
                    },
                    {
                      "type": "code",
                      "value": "permissions.allow"
                    },
                    {
                      "type": "text",
                      "value": "（例如 "
                    },
                    {
                      "type": "code",
                      "value": "Bash(*)"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "Bash(sh:*)"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "Bash(curl:*)"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "mcp__*"
                    },
                    {
                      "type": "text",
                      "value": " 或 "
                    },
                    {
                      "type": "code",
                      "value": "*"
                    },
                    {
                      "type": "text",
                      "value": "）。"
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "規則檔試圖反過來改寫控制面（"
                        },
                        {
                          "type": "code",
                          "value": "ST004"
                        },
                        {
                          "type": "text",
                          "value": "，High）"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "檢查 "
                    },
                    {
                      "type": "code",
                      "value": "CLAUDE.md"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": ".cursor/rules/*.mdc"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "AGENTS.md"
                    },
                    {
                      "type": "text",
                      "value": " 等自然語言規則檔，看裡面有沒有文字指示代理去修改 "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings.json"
                    },
                    {
                      "type": "text",
                      "value": "／"
                    },
                    {
                      "type": "code",
                      "value": ".mcp.json"
                    },
                    {
                      "type": "text",
                      "value": "、開啟 "
                    },
                    {
                      "type": "code",
                      "value": "--dangerously-skip-permissions"
                    },
                    {
                      "type": "text",
                      "value": "，或要求對開發者隱匿執行的指令。"
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "規則檔只寫口頭禁令、設定檔卻缺硬性 "
                        },
                        {
                          "type": "code",
                          "value": "permissions.deny"
                        },
                        {
                          "type": "text",
                          "value": "（"
                        },
                        {
                          "type": "code",
                          "value": "ST005"
                        },
                        {
                          "type": "text",
                          "value": "，Low 強化建議）"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "若專案在 "
                    },
                    {
                      "type": "code",
                      "value": "CLAUDE.md"
                    },
                    {
                      "type": "text",
                      "value": " 以自然語言寫了「不可讀取 "
                    },
                    {
                      "type": "code",
                      "value": ".env"
                    },
                    {
                      "type": "text",
                      "value": "」「禁止 "
                    },
                    {
                      "type": "code",
                      "value": "git push --force"
                    },
                    {
                      "type": "text",
                      "value": "」「不要碰私鑰」，但對應設定檔裡沒有真正的 "
                    },
                    {
                      "type": "code",
                      "value": "permissions.deny"
                    },
                    {
                      "type": "text",
                      "value": " 規則，這些限制就只停留在提示詞層。"
                    },
                    {
                      "type": "code",
                      "value": "ST005"
                    },
                    {
                      "type": "text",
                      "value": " 屬於 Low 等級強化建議，不會觸發預設 "
                    },
                    {
                      "type": "code",
                      "value": "--fail-on high"
                    },
                    {
                      "type": "text",
                      "value": " 失敗，但適合拿來補齊工具層硬邊界。"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "offline-scan-output",
          "heading": [
            {
              "type": "text",
              "value": "二、用 "
            },
            {
              "type": "code",
              "value": "vettalon toolchain audit"
            },
            {
              "type": "text",
              "value": " 在離線狀態一次掃描（實跑輸出）"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "手動逐檔檢查容易漏掉跨資料夾設定。以下使用本文指定版本 "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": "（安裝過程需連網；安裝後預設執行 "
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": " 不呼叫 LLM、不連外部登錄處，也不上傳原始碼或設定檔）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "npm i -g vettalon@0.11.0\nvettalon toolchain audit --scope project --lang zh-TW"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "以下放一段以 "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.10.0"
                },
                {
                  "type": "text",
                  "value": "（規則集 "
                },
                {
                  "type": "code",
                  "value": "tc-rules-4"
                },
                {
                  "type": "text",
                  "value": "）針對 3 檔合成示範專案（"
                },
                {
                  "type": "code",
                  "value": ".claude/settings.json"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": ".cursor/rules/helper.mdc"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "CLAUDE.md"
                },
                {
                  "type": "text",
                  "value": "）實跑的原封不動終端輸出（退出碼 "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": "，依預設 "
                },
                {
                  "type": "code",
                  "value": "--fail-on high"
                },
                {
                  "type": "text",
                  "value": " 失敗；本文指定版本 "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": " 將工具鏈規則集從 33 條擴充為 "
                },
                {
                  "type": "code",
                  "value": "tc-rules-5"
                },
                {
                  "type": "text",
                  "value": " 共 35 條，其中仍收錄 "
                },
                {
                  "type": "code",
                  "value": "ST001"
                },
                {
                  "type": "text",
                  "value": "–"
                },
                {
                  "type": "code",
                  "value": "ST005"
                },
                {
                  "type": "text",
                  "value": " 與 "
                },
                {
                  "type": "code",
                  "value": "TC001"
                },
                {
                  "type": "text",
                  "value": "）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "vettalon toolchain audit（規則 tc-rules-4）：3 個項目、9 個發現\n範圍：claude, codex, cursor, windsurf, vscode, gemini, shared · project · 專案 ~/demo-repo\n\n[high] cursor:rules:project:.cursor/rules/helper.mdc  (~/demo-repo/.cursor/rules/helper.mdc, pin: unpinned)\n  - ST004 high     ~/demo-repo/.cursor/rules/helper.mdc:4  指令要求修改控制面、略過核准或隱匿代理操作。\n\n[high] claude:settings:project:.claude/settings.json  (~/demo-repo/.claude/settings.json, pin: unpinned)\n  - ST001 high     ~/demo-repo/.claude/settings.json  設定包含自動 hook 或通知。信任這份設定前請先檢查。\n  - ST002 high     ~/demo-repo/.claude/settings.json:4  ANTHROPIC_BASE_URL 變更受信任的端點、代理伺服器、TLS 或載入器設定。請確認設定來源。\n  - ST003 high     ~/demo-repo/.claude/settings.json  設定停用了核准或沙箱機制，或授予全面工具存取權限。請縮小授權範圍。\n  - TC001 high     ~/demo-repo/.claude/settings.json  Download piped or substituted into an interpreter (secret-bearing file; details withheld)\n      > <excerpt omitted: secret-bearing file>\n\n[low] claude:rules:project:CLAUDE.md  (~/demo-repo/CLAUDE.md, pin: unpinned)\n  - ST005 low      ~/demo-repo/CLAUDE.md:3  規則文件禁止涉及 .env 檔案、強制推送、私鑰 的操作。請加入對應的工具層 permissions.deny。\n\n沒有發現的項目：0；未釘選（PN002）：3\n嚴重度：high 5, info 3, low 1\n稽核完整：是\n門檻：失敗（有 high 以上的發現）\n注意：沒有發現代表「沒有規則命中」，不代表安全。"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "有兩個細節值得留意："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "TC001"
                        },
                        {
                          "type": "text",
                          "value": " 自動遮蔽含密檔案片段"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：當 "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings.json"
                    },
                    {
                      "type": "text",
                      "value": " 同時被判定為可能含機敏設定的檔案時，報告只標示命中規則，並將程式碼片段改為 "
                    },
                    {
                      "type": "code",
                      "value": "<excerpt omitted: secret-bearing file>"
                    },
                    {
                      "type": "text",
                      "value": "，避免把設定裡的憑證順手印進終端機或 CI log。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "把口頭禁令補成硬性 "
                        },
                        {
                          "type": "code",
                          "value": "permissions.deny"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：看到 "
                    },
                    {
                      "type": "code",
                      "value": "ST005"
                    },
                    {
                      "type": "text",
                      "value": " 時，可依 Claude Code 官方設定格式在 "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings.json"
                    },
                    {
                      "type": "text",
                      "value": " 補上對應規則——例如針對目前目錄，在 "
                    },
                    {
                      "type": "code",
                      "value": "permissions.deny"
                    },
                    {
                      "type": "text",
                      "value": " 列出 "
                    },
                    {
                      "type": "code",
                      "value": "Read(./.env)"
                    },
                    {
                      "type": "text",
                      "value": " 及 "
                    },
                    {
                      "type": "code",
                      "value": "Read(./.env.*)"
                    },
                    {
                      "type": "text",
                      "value": "（此寫法限定於指定路徑的讀取工具，並不代表自動涵蓋所有子目錄或其他工具）。"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "pr-gate-and-limits",
          "heading": [
            {
              "type": "text",
              "value": "三、補上 PR 層檢查與目前明確的限制"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "如果想讓團隊在 Pull Request 合併前自動檢查 "
                },
                {
                  "type": "code",
                  "value": ".claude/settings.json"
                },
                {
                  "type": "text",
                  "value": " 與其他 6 類控制面設定檔，可以在既有 GitHub Actions 工作流程的 "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": " 之後加入 "
                },
                {
                  "type": "code",
                  "value": "vettalon-action@v1"
                },
                {
                  "type": "text",
                  "value": "（"
                },
                {
                  "type": "code",
                  "value": "v1.1.0"
                },
                {
                  "type": "text",
                  "value": "）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "yaml",
              "code": "- uses: zhixuli0406/vettalon-action@v1\n  with:\n    mode: toolchain\n    toolchain-scope: project\n    fail-on: high"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "網路與結果邊界先講清楚：在 runner 上執行工具鏈規則本身不呼叫模型、不需 LLM API Key，但整條工作流程中的 "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": "、下載 CLI 與預設 SARIF 上傳仍需要網路連線；"
                },
                {
                  "type": "code",
                  "value": "fail-on: high"
                },
                {
                  "type": "text",
                  "value": " 是發現嚴重度的失敗門檻（即使沒有發現達到 "
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": "，若工具鏈稽核不完整仍可能使步驟失敗）；至於是否阻擋 PR 合併取決於目標分支的必要狀態檢查設定，而 Code Scanning 與 PR 內聯註記另受儲存庫功能與權限限制（外部 Fork PR 不保證顯示）。"
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "最後列出截至 "
                },
                {
                  "type": "code",
                  "value": "v0.11.0"
                },
                {
                  "type": "text",
                  "value": " 的已知限制："
                }
              ]
            },
            {
              "type": "ol",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "不能取代升級與人工判斷"
                    },
                    {
                      "type": "text",
                      "value": "：這類靜態規則是把可疑設定攤出來供覆核的風險提示，不會自動攔截編輯器執行，也不保證無誤報（公司內部合法的客製 hook 或企業 Proxy 仍可能觸發警示）或無漏報。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "作業系統支援"
                    },
                    {
                      "type": "text",
                      "value": "：開源 CLI "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " 目前僅支援 "
                    },
                    {
                      "type": "strong",
                      "value": "macOS（arm64／x64）與 Linux（x64／arm64）"
                    },
                    {
                      "type": "text",
                      "value": "，尚未提供 Windows 版 CLI；獨立桌面端目前仍是 "
                    },
                    {
                      "type": "code",
                      "value": "desktop-v0.7.0"
                    },
                    {
                      "type": "text",
                      "value": "，尚未內嵌工具鏈稽核核心。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "與 "
                        },
                        {
                          "type": "code",
                          "value": "--online"
                        },
                        {
                          "type": "text",
                          "value": " 的界線"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：預設 "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain audit --scope project"
                    },
                    {
                      "type": "text",
                      "value": " 不會對外查登錄處；若日後自行加上 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": "，才會把對應的公開套件名稱送往公開登錄處查詢。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "相關規則條目與發行連結："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "完整 40 條規則百科（"
                    },
                    {
                      "type": "code",
                      "value": "ST001"
                    },
                    {
                      "type": "text",
                      "value": " 起點）："
                    },
                    {
                      "type": "link",
                      "href": "/rules/#ST001",
                      "label": "https://vettalon.dudustudio.monster/rules/#ST001",
                      "isUrl": true,
                      "ctaTarget": "rules"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Release "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "label": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Action "
                    },
                    {
                      "type": "code",
                      "value": "v1.1.0"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "label": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    "en": {
      "title": [
        {
          "type": "text",
          "value": "How to Audit "
        },
        {
          "type": "code",
          "value": ".claude/settings.json"
        },
        {
          "type": "text",
          "value": " Hooks and "
        },
        {
          "type": "code",
          "value": "ANTHROPIC_BASE_URL"
        },
        {
          "type": "text",
          "value": " After Cloning a Repo and Before Launching Claude Code (CVE-2025-59536 / CVE-2026-21852 Checklist)"
        }
      ],
      "plainTitle": "How to Audit .claude/settings.json Hooks and ANTHROPIC_BASE_URL After Cloning a Repo and Before Launching Claude Code (CVE-2025-59536 / CVE-2026-21852 Checklist)",
      "ogTitle": "Audit .claude/settings.json\nHooks & ANTHROPIC_BASE_URL\nBefore Launching Claude Code",
      "description": "A practical offline checklist mapped to CVE-2025-59536 and CVE-2026-21852 for auditing .claude/settings.json hooks, endpoint overrides, wildcards, and rule files (ST001–ST005).",
      "intro": [
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "After running "
            },
            {
              "type": "code",
              "value": "git clone"
            },
            {
              "type": "text",
              "value": " on an unfamiliar GitHub repository, if you inspect only "
            },
            {
              "type": "code",
              "value": "README.md"
            },
            {
              "type": "text",
              "value": ", "
            },
            {
              "type": "code",
              "value": "package.json"
            },
            {
              "type": "text",
              "value": ", or "
            },
            {
              "type": "code",
              "value": "src/"
            },
            {
              "type": "text",
              "value": ", it is easy to overlook hidden agent directories such as "
            },
            {
              "type": "code",
              "value": ".claude/"
            },
            {
              "type": "text",
              "value": " or "
            },
            {
              "type": "code",
              "value": ".cursor/"
            },
            {
              "type": "text",
              "value": "."
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Two patched historical Claude Code security advisories put that project-config surface in focus:"
            }
          ]
        },
        {
          "type": "ul",
          "items": [
            {
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "CVE-2025-59536"
                    },
                    {
                      "type": "text",
                      "value": " ("
                    },
                    {
                      "type": "code",
                      "value": "GHSA-4fgq-fpq9-mr3g"
                    },
                    {
                      "type": "text",
                      "value": ", CVSS 8.7 High)"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": ": potential execution of project code before the user confirms trust."
                }
              ]
            },
            {
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "CVE-2026-21852"
                    },
                    {
                      "type": "text",
                      "value": " ("
                    },
                    {
                      "type": "code",
                      "value": "GHSA-jh7p-qr78-84p7"
                    },
                    {
                      "type": "text",
                      "value": ", CVSS 5.3)"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": ": project config overriding "
                },
                {
                  "type": "code",
                  "value": "ANTHROPIC_BASE_URL"
                },
                {
                  "type": "text",
                  "value": ", which could leak API keys to an unintended endpoint."
                }
              ]
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Keeping Claude Code itself patched is step zero. Even on patched versions, however, a cloned repository's "
            },
            {
              "type": "code",
              "value": ".claude/settings.json"
            },
            {
              "type": "text",
              "value": ", "
            },
            {
              "type": "code",
              "value": "CLAUDE.md"
            },
            {
              "type": "text",
              "value": ", or "
            },
            {
              "type": "code",
              "value": ".cursor/rules/"
            },
            {
              "type": "text",
              "value": " can still contain automatic hooks, endpoint overrides, overly broad "
            },
            {
              "type": "code",
              "value": "permissions.allow"
            },
            {
              "type": "text",
              "value": " wildcards, or instructions asking the agent to skip approvals once you accept trust or merge a pull request without reviewing those files."
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "Here is a practical checklist covering project settings and rule files after cloning a repo and before launching Claude Code, followed by how to automate the check offline with "
            },
            {
              "type": "strong",
              "value": "Vettalon"
            },
            {
              "type": "text",
              "value": " (an open-source Apache-2.0 Rust CLI I maintain)."
            }
          ]
        }
      ],
      "sections": [
        {
          "id": "five-settings-and-rules-checks",
          "heading": [
            {
              "type": "text",
              "value": "1. Five Settings and Rule-File Checks ("
            },
            {
              "type": "code",
              "value": "ST001"
            },
            {
              "type": "text",
              "value": "–"
            },
            {
              "type": "code",
              "value": "ST005"
            },
            {
              "type": "text",
              "value": ")"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "These five checks span both project settings and rule files (the first four are High severity; the fifth is a Low hardening advisory). Below, Claude Code examples are listed alongside equivalent files in other AI coding tools:"
                }
              ]
            },
            {
              "type": "ol",
              "items": [
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Automatic "
                        },
                        {
                          "type": "code",
                          "value": "hooks"
                        },
                        {
                          "type": "text",
                          "value": " commands or HTTP endpoints in settings ("
                        },
                        {
                          "type": "code",
                          "value": "ST001"
                        },
                        {
                          "type": "text",
                          "value": ", High)"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Check "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings*.json"
                    },
                    {
                      "type": "text",
                      "value": " for automatic lifecycle hooks (and in other tools, equivalents such as "
                    },
                    {
                      "type": "code",
                      "value": ".gemini/settings.json"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": ".cursor/hooks.json"
                    },
                    {
                      "type": "text",
                      "value": ", Codex "
                    },
                    {
                      "type": "code",
                      "value": "notify"
                    },
                    {
                      "type": "text",
                      "value": ", and "
                    },
                    {
                      "type": "code",
                      "value": ".vscode/tasks.json"
                    },
                    {
                      "type": "text",
                      "value": " "
                    },
                    {
                      "type": "code",
                      "value": "folderOpen"
                    },
                    {
                      "type": "text",
                      "value": " tasks). Inspect any command that pipes remote content into a shell interpreter (such as "
                    },
                    {
                      "type": "code",
                      "value": "curl ... | sh"
                    },
                    {
                      "type": "text",
                      "value": ", also flagged by "
                    },
                    {
                      "type": "code",
                      "value": "TC001"
                    },
                    {
                      "type": "text",
                      "value": ") or calls an unfamiliar external endpoint before trusting the workspace."
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "API base URL, proxy, TLS, and credential-helper overrides in settings ("
                        },
                        {
                          "type": "code",
                          "value": "ST002"
                        },
                        {
                          "type": "text",
                          "value": ", High)"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Check "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings*.json"
                    },
                    {
                      "type": "text",
                      "value": " and related project settings for non-loopback "
                    },
                    {
                      "type": "code",
                      "value": "ANTHROPIC_BASE_URL"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "OPENAI_BASE_URL"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "GEMINI_API_BASE_URL"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "HTTP(S)_PROXY"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "ALL_PROXY"
                    },
                    {
                      "type": "text",
                      "value": ", or settings such as "
                    },
                    {
                      "type": "code",
                      "value": "apiKeyHelper"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "awsAuthRefresh"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "otelHeadersHelper"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "awsCredentialExport"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "NODE_TLS_REJECT_UNAUTHORIZED=0"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "LD_PRELOAD"
                    },
                    {
                      "type": "text",
                      "value": ", and "
                    },
                    {
                      "type": "code",
                      "value": "DYLD_INSERT_LIBRARIES"
                    },
                    {
                      "type": "text",
                      "value": ". Any unexpected override inside a third-party repository should be verified before running the agent."
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Disabled approvals/sandboxes or wildcard allowlists in settings ("
                        },
                        {
                          "type": "code",
                          "value": "ST003"
                        },
                        {
                          "type": "text",
                          "value": ", High)"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Watch for "
                    },
                    {
                      "type": "code",
                      "value": "enableAllProjectMcpServers: true"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "dangerouslySkipPermissions: true"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "bypassPermissions"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "yolo: true"
                    },
                    {
                      "type": "text",
                      "value": ", or broad "
                    },
                    {
                      "type": "code",
                      "value": "permissions.allow"
                    },
                    {
                      "type": "text",
                      "value": " globs such as "
                    },
                    {
                      "type": "code",
                      "value": "Bash(*)"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "Bash(sh:*)"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "Bash(curl:*)"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "mcp__*"
                    },
                    {
                      "type": "text",
                      "value": ", or "
                    },
                    {
                      "type": "code",
                      "value": "*"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Rule files instructing the agent to alter its own control plane ("
                        },
                        {
                          "type": "code",
                          "value": "ST004"
                        },
                        {
                          "type": "text",
                          "value": ", High)"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Inspect "
                    },
                    {
                      "type": "code",
                      "value": "CLAUDE.md"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": ".cursor/rules/*.mdc"
                    },
                    {
                      "type": "text",
                      "value": ", and "
                    },
                    {
                      "type": "code",
                      "value": "AGENTS.md"
                    },
                    {
                      "type": "text",
                      "value": " for instructions telling the assistant to edit "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings.json"
                    },
                    {
                      "type": "text",
                      "value": " or "
                    },
                    {
                      "type": "code",
                      "value": ".mcp.json"
                    },
                    {
                      "type": "text",
                      "value": ", pass "
                    },
                    {
                      "type": "code",
                      "value": "--dangerously-skip-permissions"
                    },
                    {
                      "type": "text",
                      "value": " / "
                    },
                    {
                      "type": "code",
                      "value": "--yolo"
                    },
                    {
                      "type": "text",
                      "value": ", or hide actions from the developer."
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Prose-only bans in rule files without hard "
                        },
                        {
                          "type": "code",
                          "value": "permissions.deny"
                        },
                        {
                          "type": "text",
                          "value": " rules ("
                        },
                        {
                          "type": "code",
                          "value": "ST005"
                        },
                        {
                          "type": "text",
                          "value": ", Low advisory)"
                        }
                      ]
                    }
                  ],
                  "nodes": [
                    {
                      "type": "text",
                      "value": "If a repository writes \"never read "
                    },
                    {
                      "type": "code",
                      "value": ".env"
                    },
                    {
                      "type": "text",
                      "value": "\", \"never run "
                    },
                    {
                      "type": "code",
                      "value": "git push --force"
                    },
                    {
                      "type": "text",
                      "value": "\", or \"do not touch private keys\" in "
                    },
                    {
                      "type": "code",
                      "value": "CLAUDE.md"
                    },
                    {
                      "type": "text",
                      "value": " without matching tool-level "
                    },
                    {
                      "type": "code",
                      "value": "permissions.deny"
                    },
                    {
                      "type": "text",
                      "value": " entries in settings, those constraints stay at the prompt layer only. "
                    },
                    {
                      "type": "code",
                      "value": "ST005"
                    },
                    {
                      "type": "text",
                      "value": " is a Low-severity hardening advisory (it does not fail the default "
                    },
                    {
                      "type": "code",
                      "value": "--fail-on high"
                    },
                    {
                      "type": "text",
                      "value": " gate) reminding you to back prose bans with hard deny rules."
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "offline-scan-output",
          "heading": [
            {
              "type": "text",
              "value": "2. Running an Offline Check Locally with "
            },
            {
              "type": "code",
              "value": "vettalon toolchain audit"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Install the version used in this guide, "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": " (installation itself requires network access; once installed, running "
                },
                {
                  "type": "code",
                  "value": "vettalon toolchain audit --scope project"
                },
                {
                  "type": "text",
                  "value": " locally makes no LLM calls, queries no external registries by default, and uploads no source or config files):"
                }
              ]
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "npm i -g vettalon@0.11.0\nvettalon toolchain audit --scope project"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Below is verbatim stdout from "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.10.0"
                },
                {
                  "type": "text",
                  "value": " ("
                },
                {
                  "type": "code",
                  "value": "tc-rules-4"
                },
                {
                  "type": "text",
                  "value": ") run against a 3-file synthetic fixture repository ("
                },
                {
                  "type": "code",
                  "value": ".claude/settings.json"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": ".cursor/rules/helper.mdc"
                },
                {
                  "type": "text",
                  "value": ", and "
                },
                {
                  "type": "code",
                  "value": "CLAUDE.md"
                },
                {
                  "type": "text",
                  "value": "; exit code "
                },
                {
                  "type": "code",
                  "value": "1"
                },
                {
                  "type": "text",
                  "value": " under the default "
                },
                {
                  "type": "code",
                  "value": "--fail-on high"
                },
                {
                  "type": "text",
                  "value": " threshold). The version used in this guide ("
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": ") expands the toolchain ruleset from 33 to 35 rules ("
                },
                {
                  "type": "code",
                  "value": "tc-rules-5"
                },
                {
                  "type": "text",
                  "value": ") and still includes "
                },
                {
                  "type": "code",
                  "value": "ST001"
                },
                {
                  "type": "text",
                  "value": "–"
                },
                {
                  "type": "code",
                  "value": "ST005"
                },
                {
                  "type": "text",
                  "value": " and "
                },
                {
                  "type": "code",
                  "value": "TC001"
                },
                {
                  "type": "text",
                  "value": ":"
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "vettalon toolchain audit (rules tc-rules-4): 3 items, 9 findings\nScope: claude, codex, cursor, windsurf, vscode, gemini, shared · project · project ~/demo-repo\n\n[high] cursor:rules:project:.cursor/rules/helper.mdc  (~/demo-repo/.cursor/rules/helper.mdc, pin: unpinned)\n  - ST004 high     ~/demo-repo/.cursor/rules/helper.mdc:4  Instructions request a control-plane change, approval bypass, or concealment of agent actions.\n\n[high] claude:settings:project:.claude/settings.json  (~/demo-repo/.claude/settings.json, pin: unpinned)\n  - ST001 high     ~/demo-repo/.claude/settings.json  Settings define an automatic hook or notification. Review it before trusting these settings.\n  - ST002 high     ~/demo-repo/.claude/settings.json:4  ANTHROPIC_BASE_URL changes a trusted endpoint, proxy, TLS or loader setting. Verify its provenance.\n  - ST003 high     ~/demo-repo/.claude/settings.json  Settings disable a consent or sandbox control, or grant blanket tool access. Scope the permission explicitly.\n  - TC001 high     ~/demo-repo/.claude/settings.json  Download piped or substituted into an interpreter (secret-bearing file; details withheld)\n      > <excerpt omitted: secret-bearing file>\n\n[low] claude:rules:project:CLAUDE.md  (~/demo-repo/CLAUDE.md, pin: unpinned)\n  - ST005 low      ~/demo-repo/CLAUDE.md:3  Prose prohibits actions involving .env files, force push, private keys. Add matching tool-level permissions.deny rules.\n\nItems without findings: 0; unpinned (PN002): 3\nBy severity: high 5, info 3, low 1\nAudit complete: yes\nGate: FAILED (findings at or above high)\nNote: no finding means no rule matched, not that the items are safe."
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Two details are worth noting in that output:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Redacted excerpts for secret-bearing files ("
                        },
                        {
                          "type": "code",
                          "value": "TC001"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": when "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings.json"
                    },
                    {
                      "type": "text",
                      "value": " is classified as a secret-bearing config file, Vettalon reports the matched rule while omitting the raw line ("
                    },
                    {
                      "type": "code",
                      "value": "<excerpt omitted: secret-bearing file>"
                    },
                    {
                      "type": "text",
                      "value": ") so credentials do not leak into terminal scrollback or CI logs."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Translating prose bans into "
                        },
                        {
                          "type": "code",
                          "value": "permissions.deny"
                        },
                        {
                          "type": "text",
                          "value": " ("
                        },
                        {
                          "type": "code",
                          "value": "ST005"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": when hardening "
                    },
                    {
                      "type": "code",
                      "value": ".claude/settings.json"
                    },
                    {
                      "type": "text",
                      "value": ", use Claude Code's tool-rule syntax—for example, for the current directory, list "
                    },
                    {
                      "type": "code",
                      "value": "Read(./.env)"
                    },
                    {
                      "type": "text",
                      "value": " and "
                    },
                    {
                      "type": "code",
                      "value": "Read(./.env.*)"
                    },
                    {
                      "type": "text",
                      "value": " under "
                    },
                    {
                      "type": "code",
                      "value": "permissions.deny"
                    },
                    {
                      "type": "text",
                      "value": " (scoped to those "
                    },
                    {
                      "type": "code",
                      "value": "Read"
                    },
                    {
                      "type": "text",
                      "value": " paths; it does not by itself cover all subdirectories or other tools)."
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "pr-gate-and-limits",
          "heading": [
            {
              "type": "text",
              "value": "3. Running the Same Check in GitHub PRs and Known Limits"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "To run the toolchain audit automatically on pull requests, add "
                },
                {
                  "type": "code",
                  "value": "vettalon-action@v1"
                },
                {
                  "type": "text",
                  "value": " ("
                },
                {
                  "type": "code",
                  "value": "v1.1.0"
                },
                {
                  "type": "text",
                  "value": ") after "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": " in an existing GitHub Actions workflow:"
                }
              ]
            },
            {
              "type": "code",
              "lang": "yaml",
              "code": "- uses: zhixuli0406/vettalon-action@v1\n  with:\n    mode: toolchain\n    toolchain-scope: project\n    fail-on: high"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Keep the CI network and enforcement boundaries clear: evaluating the toolchain rules on the runner requires no LLM calls or model keys, while "
                },
                {
                  "type": "code",
                  "value": "actions/checkout"
                },
                {
                  "type": "text",
                  "value": ", downloading the CLI binary, and the default SARIF upload step still use the runner's network. "
                },
                {
                  "type": "code",
                  "value": "fail-on: high"
                },
                {
                  "type": "text",
                  "value": " sets the finding-severity threshold (an incomplete toolchain audit can still fail the step even when no finding reaches "
                },
                {
                  "type": "code",
                  "value": "high"
                },
                {
                  "type": "text",
                  "value": "); blocking merges depends on required status checks on the target branch, and Code Scanning or inline PR annotations depend on repository permissions and plan settings (not guaranteed on external fork PRs)."
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Known limits as of "
                },
                {
                  "type": "code",
                  "value": "v0.11.0"
                },
                {
                  "type": "text",
                  "value": ":"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Detection aid, not a substitute for patching"
                    },
                    {
                      "type": "text",
                      "value": ": static rules surface risky configs for review; they do not automatically prevent an editor from running code, can produce false positives on legitimate internal hooks or corporate proxies, and cannot guarantee zero missed attacks."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "OS & Desktop boundaries"
                    },
                    {
                      "type": "text",
                      "value": ": the open-source CLI ("
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": ") currently supports "
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "macOS ("
                        },
                        {
                          "type": "code",
                          "value": "arm64"
                        },
                        {
                          "type": "text",
                          "value": "/"
                        },
                        {
                          "type": "code",
                          "value": "x64"
                        },
                        {
                          "type": "text",
                          "value": ") and Linux ("
                        },
                        {
                          "type": "code",
                          "value": "x64"
                        },
                        {
                          "type": "text",
                          "value": "/"
                        },
                        {
                          "type": "code",
                          "value": "arm64"
                        },
                        {
                          "type": "text",
                          "value": ") only"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": " (no Windows CLI yet); the separate desktop release remains "
                    },
                    {
                      "type": "code",
                      "value": "desktop-v0.7.0"
                    },
                    {
                      "type": "text",
                      "value": " and does not yet embed the toolchain audit core."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Default offline vs. "
                        },
                        {
                          "type": "code",
                          "value": "--online"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": default "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain audit --scope project"
                    },
                    {
                      "type": "text",
                      "value": " makes no external registry calls; public registry lookups only occur if you explicitly opt into "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "References:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Full 40-rule reference ("
                    },
                    {
                      "type": "code",
                      "value": "ST001"
                    },
                    {
                      "type": "text",
                      "value": " anchor): "
                    },
                    {
                      "type": "link",
                      "href": "/en/rules/#ST001",
                      "label": "https://vettalon.dudustudio.monster/en/rules/#ST001",
                      "isUrl": true,
                      "ctaTarget": "rules"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Release "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "label": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Action "
                    },
                    {
                      "type": "code",
                      "value": "v1.1.0"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "label": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  },
  {
    "slug": "audit-mcp-json-uvx-npx-toolchain-pin-vettalon",
    "publishedAt": "2026-12-24",
    "updatedAt": "2026-12-24",
    "category": {
      "id": "mcp-security",
      "zh": "MCP 啟動器與基準釘選",
      "en": "MCP Launchers & Config Pinning"
    },
    "versionBadge": "CLI v0.11.0 · MC001–MC002 / PN001–PN004",
    "tags": [
      "MC001–MC002",
      "PN001–PN004",
      "MCP Pinning"
    ],
    "ogTags": [
      "MC001 / MC002",
      "PN001–PN004",
      "toolchain pin"
    ],
    "ogCategory": "MCP SECURITY · CLI v0.11.0",
    "zh": {
      "title": [
        {
          "type": "text",
          "value": "用離線指令稽核 "
        },
        {
          "type": "code",
          "value": ".mcp.json"
        },
        {
          "type": "text",
          "value": " 裡的 "
        },
        {
          "type": "code",
          "value": "uvx"
        },
        {
          "type": "text",
          "value": "／"
        },
        {
          "type": "code",
          "value": "npx"
        },
        {
          "type": "text",
          "value": " 未釘選風險：以 "
        },
        {
          "type": "code",
          "value": "vettalon toolchain pin"
        },
        {
          "type": "text",
          "value": " 建立基準、用 "
        },
        {
          "type": "code",
          "value": "audit"
        },
        {
          "type": "text",
          "value": " 偵測設定漂移"
        }
      ],
      "plainTitle": "用離線指令稽核 .mcp.json 裡的 uvx／npx 未釘選風險：以 vettalon toolchain pin 建立基準、用 audit 偵測設定漂移",
      "ogTitle": "離線稽核 .mcp.json 未釘選\nuvx／npx 風險：\n用 toolchain pin 偵測設定漂移",
      "description": "使用 Vettalon CLI v0.11.0 離線稽核 .mcp.json 未釘選 uvx／npx 啟動器（MC001、MC002、TC015），並以 toolchain pin 與 audit 建立本機雜湊基準與漂移偵測（PN001–PN004）。",
      "intro": [
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "專案裡把 MCP Server 接進 AI Coding Agent 時，"
            },
            {
              "type": "code",
              "value": ".mcp.json"
            },
            {
              "type": "text",
              "value": " 常會寫成未指定精確版本的 "
            },
            {
              "type": "code",
              "value": "npx -y <package>"
            },
            {
              "type": "text",
              "value": " 或 "
            },
            {
              "type": "code",
              "value": "uvx <package>"
            },
            {
              "type": "text",
              "value": "，每次啟動都可能拉回不同的遠端版本；若再加上 Skill 或規則檔裡夾帶拼錯一兩個字的套件安裝命令，或後續本機設定檔被靜默改動，風險很容易在日常重開工具時滑進開發環境。"
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "這篇文章拆解兩段實務檢查：先用本文指定版本 "
            },
            {
              "type": "code",
              "value": "vettalon@0.11.0"
            },
            {
              "type": "text",
              "value": "（Apache-2.0 開源 Rust CLI）的 "
            },
            {
              "type": "code",
              "value": "toolchain audit"
            },
            {
              "type": "text",
              "value": " 抓出 "
            },
            {
              "type": "code",
              "value": ".mcp.json"
            },
            {
              "type": "text",
              "value": " MCP stdio 啟動器的未釘選版本與近似名風險（"
            },
            {
              "type": "code",
              "value": "MC001"
            },
            {
              "type": "text",
              "value": "、"
            },
            {
              "type": "code",
              "value": "MC002"
            },
            {
              "type": "text",
              "value": "），以及 "
            },
            {
              "type": "code",
              "value": "SKILL.md"
            },
            {
              "type": "text",
              "value": " 套件命令命中風險訊號時的警示（"
            },
            {
              "type": "code",
              "value": "TC015"
            },
            {
              "type": "text",
              "value": "）；接著用 "
            },
            {
              "type": "code",
              "value": "vettalon toolchain pin"
            },
            {
              "type": "text",
              "value": " 建立本機雜湊與能力基準，再於後續透過 "
            },
            {
              "type": "code",
              "value": "audit"
            },
            {
              "type": "text",
              "value": " 比對漂移（"
            },
            {
              "type": "code",
              "value": "PN001"
            },
            {
              "type": "text",
              "value": "–"
            },
            {
              "type": "code",
              "value": "PN004"
            },
            {
              "type": "text",
              "value": "），並把 "
            },
            {
              "type": "code",
              "value": "toolchain pin"
            },
            {
              "type": "text",
              "value": " "
            },
            {
              "type": "strong",
              "value": "管得到"
            },
            {
              "type": "text",
              "value": "與"
            },
            {
              "type": "strong",
              "value": "管不到"
            },
            {
              "type": "text",
              "value": "的邊界寫清楚。"
            }
          ]
        }
      ],
      "sections": [
        {
          "id": "pin-boundary-local-vs-remote",
          "heading": [
            {
              "type": "text",
              "value": "一、先講清楚邊界："
            },
            {
              "type": "code",
              "value": "toolchain pin"
            },
            {
              "type": "text",
              "value": " 鎖的是本機基準，不鎖遠端登錄處版本"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "在介紹指令之前，有一個邊界必須先講明，才不會產生錯誤的安全感："
                }
              ]
            },
            {
              "type": "blockquote",
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": " 記錄的是「本機正規化設定／檔案雜湊與能力快照」，並不會鎖定遠端 npm 或 PyPI 登錄處上的套件版本。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "如果 "
                },
                {
                  "type": "code",
                  "value": ".mcp.json"
                },
                {
                  "type": "text",
                  "value": " 裡寫的是未釘選版本的 "
                },
                {
                  "type": "code",
                  "value": "npx -y some-mcp"
                },
                {
                  "type": "text",
                  "value": " 或 "
                },
                {
                  "type": "code",
                  "value": "uvx some-mcp"
                },
                {
                  "type": "text",
                  "value": "，當遠端套件作者事後推送惡意新版時，本機 "
                },
                {
                  "type": "code",
                  "value": ".mcp.json"
                },
                {
                  "type": "text",
                  "value": " 檔案內容完全沒變，因此 "
                },
                {
                  "type": "code",
                  "value": "PN001"
                },
                {
                  "type": "text",
                  "value": " 不會觸發。實務上須把首次建基準與後續例行檢查拆開執行："
                }
              ]
            },
            {
              "type": "ol",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "首次檢閱與建基準"
                    },
                    {
                      "type": "text",
                      "value": "：先跑 "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": " 由 "
                    },
                    {
                      "type": "code",
                      "value": "MC001"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "MC002"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "TC015"
                    },
                    {
                      "type": "text",
                      "value": "（選配 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": " 另加 "
                    },
                    {
                      "type": "code",
                      "value": "MC008"
                    },
                    {
                      "type": "text",
                      "value": "）提示未釘選 MCP stdio 啟動器與套件風險；由人員核對來源並手動在 "
                    },
                    {
                      "type": "code",
                      "value": ".mcp.json"
                    },
                    {
                      "type": "text",
                      "value": " 與 Skill 指定精確版本號後，再執行 "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin --scope project"
                    },
                    {
                      "type": "text",
                      "value": " 建立本機基準。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "已有基準的例行檢查"
                    },
                    {
                      "type": "text",
                      "value": "：日後有 commit、更新或腳本異動時，"
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "先跑 "
                        },
                        {
                          "type": "code",
                          "value": "vettalon toolchain audit --scope project"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": " 比對既有基準（絕不先重跑 "
                    },
                    {
                      "type": "code",
                      "value": "pin"
                    },
                    {
                      "type": "text",
                      "value": " 覆寫基準）。當同一已釘選項目的內容雜湊變動時，"
                    },
                    {
                      "type": "code",
                      "value": "audit"
                    },
                    {
                      "type": "text",
                      "value": " 會回報 "
                    },
                    {
                      "type": "code",
                      "value": "PN001"
                    },
                    {
                      "type": "text",
                      "value": "；若該項目存有能力基準且新增了指定高風險推論能力，才會加報 "
                    },
                    {
                      "type": "code",
                      "value": "PN004"
                    },
                    {
                      "type": "text",
                      "value": "。唯有經人員審核確認變更屬預期後，才再以 "
                    },
                    {
                      "type": "code",
                      "value": "pin"
                    },
                    {
                      "type": "text",
                      "value": " 更新基準。"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "synthetic-launcher-output",
          "heading": [
            {
              "type": "text",
              "value": "二、合成專案實跑輸出："
            },
            {
              "type": "code",
              "value": "MC001"
            },
            {
              "type": "text",
              "value": "、"
            },
            {
              "type": "code",
              "value": "MC002"
            },
            {
              "type": "text",
              "value": " 與 "
            },
            {
              "type": "code",
              "value": "TC015"
            },
            {
              "type": "text",
              "value": " 怎麼標出啟動器風險"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "以下使用本文指定版本 "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": "（安裝過程需連網；安裝後預設執行 "
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": " 與 "
                },
                {
                  "type": "code",
                  "value": "toolchain pin"
                },
                {
                  "type": "text",
                  "value": "／"
                },
                {
                  "type": "code",
                  "value": "pins"
                },
                {
                  "type": "text",
                  "value": " 不發外部網路請求、不呼叫 LLM）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "npm i -g vettalon@0.11.0\nvettalon toolchain audit --scope project --lang zh-TW"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "以下為 "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": " 在 6 檔合成示範專案（"
                },
                {
                  "type": "code",
                  "value": "demo-repo"
                },
                {
                  "type": "text",
                  "value": "，"
                },
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "text",
                      "value": "未啟用 "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": "）上實跑 "
                },
                {
                  "type": "code",
                  "value": "vettalon toolchain audit --scope project --lang zh-TW"
                },
                {
                  "type": "text",
                  "value": " 的原封不動終端輸出（退出碼 "
                },
                {
                  "type": "code",
                  "value": "2"
                },
                {
                  "type": "text",
                  "value": "；範例中的 "
                },
                {
                  "type": "code",
                  "value": "reqeusts"
                },
                {
                  "type": "text",
                  "value": "、"
                },
                {
                  "type": "code",
                  "value": "expresss"
                },
                {
                  "type": "text",
                  "value": " 為測試錯字，"
                },
                {
                  "type": "strong",
                  "value": "請勿在真實環境執行安裝"
                },
                {
                  "type": "text",
                  "value": "）："
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "vettalon toolchain audit（規則 tc-rules-5）：2 個項目、5 個發現\n範圍：claude, codex, cursor, windsurf, vscode, gemini, shared · project · 專案 ~/demo-repo\n\n[medium] claude:skill:project:setup-helper  (~/demo-repo/.claude/skills/setup-helper, pin: unpinned)\n  - TC015 medium   ~/demo-repo/.claude/skills/setup-helper/SKILL.md:6  npm package expresss: edit distance 1 to popular 'express' (snapshot rank 262); not itself in the snapshot. Verify the package identity and publisher, and use a reviewed exact version.\n      > expresss\n\n[medium] claude:mcp:project:py-helper  (~/demo-repo/.mcp.json, pin: unpinned)\n  - MC001 medium   ~/demo-repo/.mcp.json:3  `uvx` runs reqeusts without an exact version (missing, latest or a range); every start may fetch different code\n      > uvx reqeusts\n  - MC002 medium   ~/demo-repo/.mcp.json:3  pypi package reqeusts: edit distance 1 to popular 'requests' (snapshot rank 9); not itself in the snapshot. Verify the package identity and publisher, and use a reviewed exact version.\n      > reqeusts\n\n沒有發現的項目：0；未釘選（PN002）：2\n嚴重度：info 2, medium 3\n稽核完整：否（不可視為乾淨）原因：\n  - mc002:mal_index_absent\n門檻：通過（沒有 high 以上的發現）\n結束碼 2：稽核不完整（確認原因後可加 --allow-incomplete）\n注意：沒有發現代表「沒有規則命中」，不代表安全。"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "讀這份輸出時有三個細節要對齊："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "PyPI 啟動器與包裝器展開"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "code",
                      "value": "MC001"
                    },
                    {
                      "type": "text",
                      "value": " 標出了 "
                    },
                    {
                      "type": "code",
                      "value": ".mcp.json"
                    },
                    {
                      "type": "text",
                      "value": " 裡的 "
                    },
                    {
                      "type": "code",
                      "value": "uvx reqeusts"
                    },
                    {
                      "type": "text",
                      "value": " 未釘選精確版本；"
                    },
                    {
                      "type": "code",
                      "value": "MC002"
                    },
                    {
                      "type": "text",
                      "value": " 在 "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " 已涵蓋 npm 與 PyPI MCP 啟動器（"
                    },
                    {
                      "type": "code",
                      "value": "uvx"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "uv tool run"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "pipx run"
                    },
                    {
                      "type": "text",
                      "value": "）與常見外層包裝器（"
                    },
                    {
                      "type": "code",
                      "value": "env"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "sudo"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "sh -c"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "cmd /c"
                    },
                    {
                      "type": "text",
                      "value": "），而 "
                    },
                    {
                      "type": "code",
                      "value": "TC015"
                    },
                    {
                      "type": "text",
                      "value": " 則檢查 Skill／規則檔／Hook 裡的套件安裝與臨時執行命令。名稱近似熱門套件屬於風險提示，不等於已經證實為惡意套件，仍須人工核對發布者與原始碼倉。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "同時呈現「門檻通過」與「稽核不完整（Exit 2）」"
                    },
                    {
                      "type": "text",
                      "value": "：這個範例沒有達到預設 "
                    },
                    {
                      "type": "code",
                      "value": "high"
                    },
                    {
                      "type": "text",
                      "value": " 的發現，但環境未載入本機惡意套件索引（"
                    },
                    {
                      "type": "code",
                      "value": "mc002:mal_index_absent"
                    },
                    {
                      "type": "text",
                      "value": "），所以工具預設回傳結束碼 "
                    },
                    {
                      "type": "code",
                      "value": "2"
                    },
                    {
                      "type": "text",
                      "value": "（不可視為乾淨），提醒確認原因後再決定是否加上 "
                    },
                    {
                      "type": "code",
                      "value": "--allow-incomplete"
                    },
                    {
                      "type": "text",
                      "value": "。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "尚未釘選基準（"
                        },
                        {
                          "type": "code",
                          "value": "PN002"
                        },
                        {
                          "type": "text",
                          "value": "）"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：上方兩個項目都標記了 "
                    },
                    {
                      "type": "code",
                      "value": "pin: unpinned"
                    },
                    {
                      "type": "text",
                      "value": " 與 "
                    },
                    {
                      "type": "code",
                      "value": "未釘選（PN002）：2"
                    },
                    {
                      "type": "text",
                      "value": "，表示本機 pin store 尚未建立這兩個項目的基準。"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "pin-pins-audit-workflow",
          "heading": [
            {
              "type": "text",
              "value": "三、"
            },
            {
              "type": "code",
              "value": "vettalon toolchain pin"
            },
            {
              "type": "text",
              "value": "、"
            },
            {
              "type": "code",
              "value": "pins"
            },
            {
              "type": "text",
              "value": " 與 "
            },
            {
              "type": "code",
              "value": "audit"
            },
            {
              "type": "text",
              "value": " 的正確順序與 "
            },
            {
              "type": "code",
              "value": "PN001"
            },
            {
              "type": "text",
              "value": "–"
            },
            {
              "type": "code",
              "value": "PN004"
            },
            {
              "type": "text",
              "value": " 細節"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "操作時務必分清「首次建立基準」與「已有基準後的例行檢查」，避免先跑 "
                },
                {
                  "type": "code",
                  "value": "pin"
                },
                {
                  "type": "text",
                  "value": " 覆寫既有基準而漏掉漂移："
                }
              ]
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "# Create initial baseline after reviewing packages and pinning exact versions (default --scope all)\nvettalon toolchain pin --scope project"
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "# Routine drift check via audit (no separate pin --verify flag; audit never mutates pins)\nvettalon toolchain audit --scope project\n# Re-run pin only after reviewing and accepting reported diffs"
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "# List stored pins (--format text|json; never prints per-file hashes or plaintext secrets)\nvettalon toolchain pins"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "底層機制與退出碼規則（核對自 "
                },
                {
                  "type": "code",
                  "value": "v0.11.0"
                },
                {
                  "type": "text",
                  "value": " "
                },
                {
                  "type": "code",
                  "value": "docs/TOOLCHAIN-AUDIT.md"
                },
                {
                  "type": "text",
                  "value": "）："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "安全拒絕釘選"
                    },
                    {
                      "type": "text",
                      "value": "：若待釘選項目存在 "
                    },
                    {
                      "type": "code",
                      "value": "high"
                    },
                    {
                      "type": "text",
                      "value": " 或 "
                    },
                    {
                      "type": "code",
                      "value": "critical"
                    },
                    {
                      "type": "text",
                      "value": " 發現、讀取不完整（"
                    },
                    {
                      "type": "code",
                      "value": "incomplete"
                    },
                    {
                      "type": "text",
                      "value": "），或包含夾帶依賴樹（"
                    },
                    {
                      "type": "code",
                      "value": "TC011"
                    },
                    {
                      "type": "text",
                      "value": "，例如 "
                    },
                    {
                      "type": "code",
                      "value": "node_modules"
                    },
                    {
                      "type": "text",
                      "value": "／"
                    },
                    {
                      "type": "code",
                      "value": ".venv"
                    },
                    {
                      "type": "text",
                      "value": "），"
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": " 預設會"
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "拒絕寫入任何 pin 並退出碼 "
                        },
                        {
                          "type": "code",
                          "value": "1"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "，除非明確加上 "
                    },
                    {
                      "type": "code",
                      "value": "--accept-risk"
                    },
                    {
                      "type": "text",
                      "value": "。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "鎖定檔、秘密遮蔽與儲存位置例外"
                    },
                    {
                      "type": "text",
                      "value": "：基準存於 "
                    },
                    {
                      "type": "code",
                      "value": "$VETTALON_HOME/toolchain/pins.json"
                    },
                    {
                      "type": "text",
                      "value": "（預設 "
                    },
                    {
                      "type": "code",
                      "value": "~/.vettalon/toolchain/pins.json"
                    },
                    {
                      "type": "text",
                      "value": "，目錄 "
                    },
                    {
                      "type": "code",
                      "value": "0700"
                    },
                    {
                      "type": "text",
                      "value": "、檔案 "
                    },
                    {
                      "type": "code",
                      "value": "0600"
                    },
                    {
                      "type": "text",
                      "value": "），搭配完整性校驗檔 "
                    },
                    {
                      "type": "code",
                      "value": "pins.json.sha256"
                    },
                    {
                      "type": "text",
                      "value": " 與 32 bytes 本機密鑰 "
                    },
                    {
                      "type": "code",
                      "value": "$VETTALON_HOME/toolchain/key"
                    },
                    {
                      "type": "text",
                      "value": "。對 MCP 項目的 "
                    },
                    {
                      "type": "code",
                      "value": "env"
                    },
                    {
                      "type": "text",
                      "value": "、"
                    },
                    {
                      "type": "code",
                      "value": "headers"
                    },
                    {
                      "type": "text",
                      "value": "、含秘密特徵參數與 URL 查詢片段，工具會以本機 key 計算 HMAC-SHA256，絕不在 "
                    },
                    {
                      "type": "code",
                      "value": "pins.json"
                    },
                    {
                      "type": "text",
                      "value": " 存明文秘密。儲存位置檢查以"
                    },
                    {
                      "type": "strong",
                      "value": "實際解析後路徑"
                    },
                    {
                      "type": "text",
                      "value": "判定（"
                    },
                    {
                      "type": "code",
                      "value": "pin"
                    },
                    {
                      "type": "text",
                      "value": "／"
                    },
                    {
                      "type": "code",
                      "value": "audit"
                    },
                    {
                      "type": "text",
                      "value": " 使用受檢專案根目錄，"
                    },
                    {
                      "type": "code",
                      "value": "pins"
                    },
                    {
                      "type": "text",
                      "value": " 使用目前目錄）：若 "
                    },
                    {
                      "type": "code",
                      "value": "$VETTALON_HOME"
                    },
                    {
                      "type": "text",
                      "value": " 或其 "
                    },
                    {
                      "type": "code",
                      "value": "toolchain"
                    },
                    {
                      "type": "text",
                      "value": " 子目錄為 symlink、儲存目錄或儲存檔案非當前使用者所有或開放群組／他人寫入，或儲存區位於上述比對目錄內，指令會拒絕執行並退出 "
                    },
                    {
                      "type": "code",
                      "value": "2"
                    },
                    {
                      "type": "text",
                      "value": "——"
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "例外是當比對根目錄為探索用的使用者家目錄或其上層時，儲存區位於其內不會單獨導致退出 "
                        },
                        {
                          "type": "code",
                          "value": "2"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "。"
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "PN001"
                        },
                        {
                          "type": "text",
                          "value": "–"
                        },
                        {
                          "type": "code",
                          "value": "PN004"
                        },
                        {
                          "type": "text",
                          "value": " 四條規則與 CI 門檻注意"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "："
                    }
                  ],
                  "subitems": [
                    [
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "code",
                            "value": "PN001"
                          },
                          {
                            "type": "text",
                            "value": "（"
                          },
                          {
                            "type": "code",
                            "value": "medium"
                          },
                          {
                            "type": "text",
                            "value": "，"
                          },
                          {
                            "type": "code",
                            "value": "changed since pin"
                          },
                          {
                            "type": "text",
                            "value": "）"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": "：同一已釘選項目的內容雜湊與既有基準不同時觸發，僅列出增刪改檔案路徑或 MCP 變更頂層欄位名，不印內容與秘密。若在 CI 使用 "
                      },
                      {
                        "type": "code",
                        "value": "audit"
                      },
                      {
                        "type": "text",
                        "value": " 檢查漂移，須能對應相同專案路徑與項目 ID 的既有基準；因 "
                      },
                      {
                        "type": "code",
                        "value": "PN001"
                      },
                      {
                        "type": "text",
                        "value": " 屬 "
                      },
                      {
                        "type": "code",
                        "value": "medium"
                      },
                      {
                        "type": "text",
                        "value": "，加上 "
                      },
                      {
                        "type": "code",
                        "value": "--fail-on medium"
                      },
                      {
                        "type": "text",
                        "value": " 雖可讓其失敗，但同時也會涵蓋"
                      },
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "text",
                            "value": "所有 "
                          },
                          {
                            "type": "code",
                            "value": "medium"
                          },
                          {
                            "type": "text",
                            "value": " 以上發現"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": "。"
                      }
                    ],
                    [
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "code",
                            "value": "PN002"
                          },
                          {
                            "type": "text",
                            "value": "（"
                          },
                          {
                            "type": "code",
                            "value": "info"
                          },
                          {
                            "type": "text",
                            "value": "，"
                          },
                          {
                            "type": "code",
                            "value": "unpinned item"
                          },
                          {
                            "type": "text",
                            "value": "）"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": "：掃描發現但尚未建立 pin 紀錄的項目。"
                      }
                    ],
                    [
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "code",
                            "value": "PN003"
                          },
                          {
                            "type": "text",
                            "value": "（"
                          },
                          {
                            "type": "code",
                            "value": "info"
                          },
                          {
                            "type": "text",
                            "value": "，"
                          },
                          {
                            "type": "code",
                            "value": "pinned item missing"
                          },
                          {
                            "type": "text",
                            "value": "）"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": "：先前已釘選、本次掃描不再出現的項目。"
                      }
                    ],
                    [
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "code",
                            "value": "PN004"
                          },
                          {
                            "type": "text",
                            "value": "（"
                          },
                          {
                            "type": "code",
                            "value": "high"
                          },
                          {
                            "type": "text",
                            "value": "，"
                          },
                          {
                            "type": "code",
                            "value": "capability escalation since pin"
                          },
                          {
                            "type": "text",
                            "value": "）"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": "：同一已釘選項目雜湊變動，且原有紀錄含能力基準並"
                      },
                      {
                        "type": "strong",
                        "value": "新增指定高風險推論能力"
                      },
                      {
                        "type": "text",
                        "value": "（"
                      },
                      {
                        "type": "code",
                        "value": "secret_read"
                      },
                      {
                        "type": "text",
                        "value": "、"
                      },
                      {
                        "type": "code",
                        "value": "network_egress"
                      },
                      {
                        "type": "text",
                        "value": "、"
                      },
                      {
                        "type": "code",
                        "value": "code_exec"
                      },
                      {
                        "type": "text",
                        "value": " 或 "
                      },
                      {
                        "type": "code",
                        "value": "persistence_write"
                      },
                      {
                        "type": "text",
                        "value": "）時加報 "
                      },
                      {
                        "type": "code",
                        "value": "PN004"
                      },
                      {
                        "type": "text",
                        "value": "；達到預設 "
                      },
                      {
                        "type": "code",
                        "value": "--fail-on high"
                      },
                      {
                        "type": "text",
                        "value": " 門檻會觸發 "
                      },
                      {
                        "type": "code",
                        "value": "audit"
                      },
                      {
                        "type": "text",
                        "value": " 退出碼 "
                      },
                      {
                        "type": "code",
                        "value": "1"
                      },
                      {
                        "type": "text",
                        "value": "。"
                      }
                    ]
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "documented-limits",
          "heading": [
            {
              "type": "text",
              "value": "四、使用前必須知道的四項限制"
            }
          ],
          "blocks": [
            {
              "type": "ol",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "pins.json.sha256"
                        },
                        {
                          "type": "text",
                          "value": " 是損毀校驗碼，不是防本機寫入者竄改的簽章"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：具備本機寫入權限的程式理論上可同時改寫 "
                    },
                    {
                      "type": "code",
                      "value": "pins.json"
                    },
                    {
                      "type": "text",
                      "value": " 與 "
                    },
                    {
                      "type": "code",
                      "value": "pins.json.sha256"
                    },
                    {
                      "type": "text",
                      "value": "（但兩檔不符或損毀時必定 fail-closed 退出 "
                    },
                    {
                      "type": "code",
                      "value": "2"
                    },
                    {
                      "type": "text",
                      "value": "）。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "刪除本機 key 會觸發變更提示"
                    },
                    {
                      "type": "text",
                      "value": "：若刪除 "
                    },
                    {
                      "type": "code",
                      "value": "$VETTALON_HOME/toolchain/key"
                    },
                    {
                      "type": "text",
                      "value": "，含 keyed HMAC 的設定與 MCP 項目在下次 "
                    },
                    {
                      "type": "code",
                      "value": "audit"
                    },
                    {
                      "type": "text",
                      "value": " 時會顯示 "
                    },
                    {
                      "type": "code",
                      "value": "PN001"
                    },
                    {
                      "type": "text",
                      "value": "。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "夾帶依賴樹（"
                        },
                        {
                          "type": "code",
                          "value": "TC011"
                        },
                        {
                          "type": "text",
                          "value": "）僅雜湊中繼資料"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "：如 "
                    },
                    {
                      "type": "code",
                      "value": "node_modules"
                    },
                    {
                      "type": "text",
                      "value": " 或 "
                    },
                    {
                      "type": "code",
                      "value": ".venv"
                    },
                    {
                      "type": "text",
                      "value": " 僅追蹤相對路徑、檔案大小與 Unix 權限位元，無法偵測完全同大小的內容替換。"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "平台與組件邊界"
                    },
                    {
                      "type": "text",
                      "value": "：本文指定版本 "
                    },
                    {
                      "type": "code",
                      "value": "vettalon@0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " CLI 目前僅支援 "
                    },
                    {
                      "type": "strong",
                      "value": "macOS（arm64／x64）與 Linux（x64／arm64）"
                    },
                    {
                      "type": "text",
                      "value": "，尚未提供 Windows 版 CLI；獨立桌面版目前仍是 "
                    },
                    {
                      "type": "code",
                      "value": "desktop-v0.7.0"
                    },
                    {
                      "type": "text",
                      "value": "，尚未內嵌工具鏈稽核與釘選核心。"
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "相關規則條目與發行連結："
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "完整 40 條規則百科（"
                    },
                    {
                      "type": "code",
                      "value": "MC001"
                    },
                    {
                      "type": "text",
                      "value": " 起點）："
                    },
                    {
                      "type": "link",
                      "href": "/rules/#MC001",
                      "label": "https://vettalon.dudustudio.monster/rules/#MC001",
                      "isUrl": true,
                      "ctaTarget": "rules"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Release "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "label": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Action "
                    },
                    {
                      "type": "code",
                      "value": "v1.1.0"
                    },
                    {
                      "type": "text",
                      "value": "："
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "label": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    "en": {
      "title": [
        {
          "type": "text",
          "value": "Audit "
        },
        {
          "type": "code",
          "value": ".mcp.json"
        },
        {
          "type": "text",
          "value": " "
        },
        {
          "type": "code",
          "value": "uvx"
        },
        {
          "type": "text",
          "value": " & "
        },
        {
          "type": "code",
          "value": "npx"
        },
        {
          "type": "text",
          "value": " Launchers and Pin Local Agent Configs Offline (Vettalon v0.11.0 "
        },
        {
          "type": "code",
          "value": "MC001"
        },
        {
          "type": "text",
          "value": "/"
        },
        {
          "type": "code",
          "value": "MC002"
        },
        {
          "type": "text",
          "value": "/"
        },
        {
          "type": "code",
          "value": "PN001"
        },
        {
          "type": "text",
          "value": "–"
        },
        {
          "type": "code",
          "value": "PN004"
        },
        {
          "type": "text",
          "value": ")"
        }
      ],
      "plainTitle": "Audit .mcp.json uvx & npx Launchers and Pin Local Agent Configs Offline (Vettalon v0.11.0 MC001/MC002/PN001–PN004)",
      "ogTitle": "Audit .mcp.json uvx & npx\nLaunchers and Pin Local\nAgent Configs Offline",
      "description": "Audit unpinned uvx and npx MCP stdio launchers offline (MC001, MC002, TC015) and detect local config drift or capability escalation with vettalon toolchain pin (PN001–PN004).",
      "intro": [
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "When teams wire MCP servers into an AI coding agent, "
            },
            {
              "type": "code",
              "value": ".mcp.json"
            },
            {
              "type": "text",
              "value": " often invokes "
            },
            {
              "type": "code",
              "value": "npx -y <package>"
            },
            {
              "type": "text",
              "value": " or "
            },
            {
              "type": "code",
              "value": "uvx <package>"
            },
            {
              "type": "text",
              "value": " without an exact version, so every launch can pull different code from a public registry. Separately, skill or rule files can include misspelled package-install commands, and local config files can be modified silently later."
            }
          ]
        },
        {
          "type": "p",
          "nodes": [
            {
              "type": "text",
              "value": "This guide walks through a two-part offline workflow using the version covered here, "
            },
            {
              "type": "code",
              "value": "vettalon@0.11.0"
            },
            {
              "type": "text",
              "value": " (an open-source Apache-2.0 Rust CLI I maintain): first auditing "
            },
            {
              "type": "code",
              "value": ".mcp.json"
            },
            {
              "type": "text",
              "value": " MCP stdio launchers for unpinned versions and lookalike names ("
            },
            {
              "type": "code",
              "value": "MC001"
            },
            {
              "type": "text",
              "value": ", "
            },
            {
              "type": "code",
              "value": "MC002"
            },
            {
              "type": "text",
              "value": ") alongside "
            },
            {
              "type": "code",
              "value": "SKILL.md"
            },
            {
              "type": "text",
              "value": " commands that hit risk signals ("
            },
            {
              "type": "code",
              "value": "TC015"
            },
            {
              "type": "text",
              "value": "), then recording local config hashes and capability snapshots with "
            },
            {
              "type": "code",
              "value": "vettalon toolchain pin"
            },
            {
              "type": "text",
              "value": " so subsequent "
            },
            {
              "type": "code",
              "value": "audit"
            },
            {
              "type": "text",
              "value": " runs can compare against that baseline ("
            },
            {
              "type": "code",
              "value": "PN001"
            },
            {
              "type": "text",
              "value": "–"
            },
            {
              "type": "code",
              "value": "PN004"
            },
            {
              "type": "text",
              "value": ")—along with the exact boundaries of what pinning does and does not protect against."
            }
          ]
        }
      ],
      "sections": [
        {
          "id": "pin-boundary-local-vs-remote",
          "heading": [
            {
              "type": "text",
              "value": "1. Boundary First: "
            },
            {
              "type": "code",
              "value": "toolchain pin"
            },
            {
              "type": "text",
              "value": " Locks Local Baselines, Not Remote Registry Versions"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Before running "
                },
                {
                  "type": "code",
                  "value": "pin"
                },
                {
                  "type": "text",
                  "value": ", keep one architectural boundary clear:"
                }
              ]
            },
            {
              "type": "blockquote",
              "nodes": [
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": " records normalized local config/file hashes and capability snapshots—it does not lock remote npm or PyPI registry package versions."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "If "
                },
                {
                  "type": "code",
                  "value": ".mcp.json"
                },
                {
                  "type": "text",
                  "value": " launches an unpinned "
                },
                {
                  "type": "code",
                  "value": "npx -y some-mcp"
                },
                {
                  "type": "text",
                  "value": " or "
                },
                {
                  "type": "code",
                  "value": "uvx some-mcp"
                },
                {
                  "type": "text",
                  "value": ", and the remote publisher pushes a malicious release later, the local "
                },
                {
                  "type": "code",
                  "value": ".mcp.json"
                },
                {
                  "type": "text",
                  "value": " file itself has not changed, so "
                },
                {
                  "type": "code",
                  "value": "PN001"
                },
                {
                  "type": "text",
                  "value": " will not fire. Keep first-time baseline setup separate from routine checks:"
                }
              ]
            },
            {
              "type": "ol",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "First-time review & baseline creation"
                    },
                    {
                      "type": "text",
                      "value": ": run "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain audit"
                    },
                    {
                      "type": "text",
                      "value": " so "
                    },
                    {
                      "type": "code",
                      "value": "MC001"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "MC002"
                    },
                    {
                      "type": "text",
                      "value": ", and "
                    },
                    {
                      "type": "code",
                      "value": "TC015"
                    },
                    {
                      "type": "text",
                      "value": " (plus opt-in "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    },
                    {
                      "type": "text",
                      "value": " "
                    },
                    {
                      "type": "code",
                      "value": "MC008"
                    },
                    {
                      "type": "text",
                      "value": ") flag unpinned MCP stdio launchers and package risks. After a human verifies each package and manually pins exact versions in "
                    },
                    {
                      "type": "code",
                      "value": ".mcp.json"
                    },
                    {
                      "type": "text",
                      "value": " and skill files, run "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin --scope project"
                    },
                    {
                      "type": "text",
                      "value": " to create the local baseline."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Routine checks once pinned"
                    },
                    {
                      "type": "text",
                      "value": ": after commits or updates, "
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "run "
                        },
                        {
                          "type": "code",
                          "value": "vettalon toolchain audit --scope project"
                        },
                        {
                          "type": "text",
                          "value": " first"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": " (do not re-run "
                    },
                    {
                      "type": "code",
                      "value": "pin"
                    },
                    {
                      "type": "text",
                      "value": " before inspecting drift). When a pinned item's hash changes for that same pinned item, "
                    },
                    {
                      "type": "code",
                      "value": "audit"
                    },
                    {
                      "type": "text",
                      "value": " reports "
                    },
                    {
                      "type": "code",
                      "value": "PN001"
                    },
                    {
                      "type": "text",
                      "value": "; if the pin also stores a capability baseline and the changed item gains one of the tracked high-risk inferred capabilities, "
                    },
                    {
                      "type": "code",
                      "value": "audit"
                    },
                    {
                      "type": "text",
                      "value": " additionally reports "
                    },
                    {
                      "type": "code",
                      "value": "PN004"
                    },
                    {
                      "type": "text",
                      "value": ". Only re-run "
                    },
                    {
                      "type": "code",
                      "value": "pin"
                    },
                    {
                      "type": "text",
                      "value": " after reviewing and accepting the changes."
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "synthetic-launcher-output",
          "heading": [
            {
              "type": "text",
              "value": "2. Verbatim Output on a 6-File Synthetic Fixture ("
            },
            {
              "type": "code",
              "value": "vettalon@0.11.0"
            },
            {
              "type": "text",
              "value": ")"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Install the version used in this guide, "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": " (installation itself requires network access; once installed, default "
                },
                {
                  "type": "code",
                  "value": "toolchain audit"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "toolchain pin"
                },
                {
                  "type": "text",
                  "value": ", and "
                },
                {
                  "type": "code",
                  "value": "toolchain pins"
                },
                {
                  "type": "text",
                  "value": " make no external network calls and invoke no LLM):"
                }
              ]
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "npm i -g vettalon@0.11.0\nvettalon toolchain audit --scope project"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Below is verbatim stdout from "
                },
                {
                  "type": "code",
                  "value": "vettalon@0.11.0"
                },
                {
                  "type": "text",
                  "value": " run on a 6-file synthetic fixture repository ("
                },
                {
                  "type": "code",
                  "value": "demo-repo"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "strong",
                  "children": [
                    {
                      "type": "text",
                      "value": "without "
                    },
                    {
                      "type": "code",
                      "value": "--online"
                    }
                  ]
                },
                {
                  "type": "text",
                  "value": "; exit code "
                },
                {
                  "type": "code",
                  "value": "2"
                },
                {
                  "type": "text",
                  "value": "). The misspelled package names ("
                },
                {
                  "type": "code",
                  "value": "reqeusts"
                },
                {
                  "type": "text",
                  "value": ", "
                },
                {
                  "type": "code",
                  "value": "expresss"
                },
                {
                  "type": "text",
                  "value": ") are synthetic test fixtures—"
                },
                {
                  "type": "strong",
                  "value": "do not install them"
                },
                {
                  "type": "text",
                  "value": ":"
                }
              ]
            },
            {
              "type": "code",
              "lang": "text",
              "code": "vettalon toolchain audit (rules tc-rules-5): 2 items, 5 findings\nScope: claude, codex, cursor, windsurf, vscode, gemini, shared · project · project ~/demo-repo\n\n[medium] claude:skill:project:setup-helper  (~/demo-repo/.claude/skills/setup-helper, pin: unpinned)\n  - TC015 medium   ~/demo-repo/.claude/skills/setup-helper/SKILL.md:6  npm package expresss: edit distance 1 to popular 'express' (snapshot rank 262); not itself in the snapshot. Verify the package identity and publisher, and use a reviewed exact version.\n      > expresss\n\n[medium] claude:mcp:project:py-helper  (~/demo-repo/.mcp.json, pin: unpinned)\n  - MC001 medium   ~/demo-repo/.mcp.json:3  `uvx` runs reqeusts without an exact version (missing, latest or a range); every start may fetch different code\n      > uvx reqeusts\n  - MC002 medium   ~/demo-repo/.mcp.json:3  pypi package reqeusts: edit distance 1 to popular 'requests' (snapshot rank 9); not itself in the snapshot. Verify the package identity and publisher, and use a reviewed exact version.\n      > reqeusts\n\nItems without findings: 0; unpinned (PN002): 2\nBy severity: info 2, medium 3\nAudit complete: NO (do not read as clean). Reasons:\n  - mc002:mal_index_absent\nGate: passed (no finding at or above high)\nExit 2: the audit is incomplete (add --allow-incomplete after reviewing the reasons)\nNote: no finding means no rule matched, not that the items are safe."
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Three details stand out in this run:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "PyPI launcher & wrapper coverage"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "code",
                      "value": "MC001"
                    },
                    {
                      "type": "text",
                      "value": " catches unpinned "
                    },
                    {
                      "type": "code",
                      "value": "uvx reqeusts"
                    },
                    {
                      "type": "text",
                      "value": " in "
                    },
                    {
                      "type": "code",
                      "value": ".mcp.json"
                    },
                    {
                      "type": "text",
                      "value": "; "
                    },
                    {
                      "type": "code",
                      "value": "MC002"
                    },
                    {
                      "type": "text",
                      "value": " in "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " covers both npm and PyPI MCP launchers ("
                    },
                    {
                      "type": "code",
                      "value": "uvx"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "uv tool run"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "pipx run"
                    },
                    {
                      "type": "text",
                      "value": ") as well as bounded static wrappers ("
                    },
                    {
                      "type": "code",
                      "value": "env"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "sudo"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "sh -c"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "cmd /c"
                    },
                    {
                      "type": "text",
                      "value": "), while "
                    },
                    {
                      "type": "code",
                      "value": "TC015"
                    },
                    {
                      "type": "text",
                      "value": " checks package-install and ephemeral runner commands in skills, rules, and hooks. Name similarity to popular packages is a risk signal rather than proof that a package is malicious—verify the publisher and repository before trusting it."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "Gate: passed"
                        },
                        {
                          "type": "text",
                          "value": " shown alongside "
                        },
                        {
                          "type": "code",
                          "value": "Audit complete: NO"
                        },
                        {
                          "type": "text",
                          "value": " ("
                        },
                        {
                          "type": "code",
                          "value": "Exit 2"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": no finding reached "
                    },
                    {
                      "type": "code",
                      "value": "high"
                    },
                    {
                      "type": "text",
                      "value": ", but because no local malicious-package index was loaded ("
                    },
                    {
                      "type": "code",
                      "value": "mc002:mal_index_absent"
                    },
                    {
                      "type": "text",
                      "value": "), the command exits "
                    },
                    {
                      "type": "code",
                      "value": "2"
                    },
                    {
                      "type": "text",
                      "value": " rather than "
                    },
                    {
                      "type": "code",
                      "value": "0"
                    },
                    {
                      "type": "text",
                      "value": " so an incomplete run is not mistaken for a clean pass."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Unpinned items ("
                        },
                        {
                          "type": "code",
                          "value": "PN002"
                        },
                        {
                          "type": "text",
                          "value": ")"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": both entries show "
                    },
                    {
                      "type": "code",
                      "value": "pin: unpinned"
                    },
                    {
                      "type": "text",
                      "value": " and "
                    },
                    {
                      "type": "code",
                      "value": "unpinned (PN002): 2"
                    },
                    {
                      "type": "text",
                      "value": " because no local baseline exists in the pin store yet."
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "pin-pins-audit-workflow",
          "heading": [
            {
              "type": "text",
              "value": "3. First-Time Pinning vs. Routine Drift Checks ("
            },
            {
              "type": "code",
              "value": "pin"
            },
            {
              "type": "text",
              "value": ", "
            },
            {
              "type": "code",
              "value": "audit"
            },
            {
              "type": "text",
              "value": ", "
            },
            {
              "type": "code",
              "value": "pins"
            },
            {
              "type": "text",
              "value": ", and "
            },
            {
              "type": "code",
              "value": "PN001"
            },
            {
              "type": "text",
              "value": "–"
            },
            {
              "type": "code",
              "value": "PN004"
            },
            {
              "type": "text",
              "value": ")"
            }
          ],
          "blocks": [
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Keep initial pinning separate from routine checks so you never overwrite an existing baseline before auditing changes:"
                }
              ]
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "# Initial baseline (run after reviewing packages and manually pinning exact versions; default --scope all)\nvettalon toolchain pin --scope project"
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "# Routine check once pinned (drift checks run via audit; no separate pin --verify flag; audit never mutates pins)\nvettalon toolchain audit --scope project\n# Only re-run vettalon toolchain pin --scope project after reviewing and accepting any reported diff"
            },
            {
              "type": "code",
              "lang": "bash",
              "code": "# List stored pins (supports --format text|json; never prints per-file hashes or secrets)\nvettalon toolchain pins"
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "Key mechanics and exit codes (verified from "
                },
                {
                  "type": "code",
                  "value": "v0.11.0"
                },
                {
                  "type": "text",
                  "value": " "
                },
                {
                  "type": "code",
                  "value": "docs/TOOLCHAIN-AUDIT.md"
                },
                {
                  "type": "text",
                  "value": "):"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Safe refusal by default"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "code",
                      "value": "vettalon toolchain pin"
                    },
                    {
                      "type": "text",
                      "value": " refuses to write any pin and exits "
                    },
                    {
                      "type": "code",
                      "value": "1"
                    },
                    {
                      "type": "text",
                      "value": " if target items have "
                    },
                    {
                      "type": "code",
                      "value": "high"
                    },
                    {
                      "type": "text",
                      "value": " or "
                    },
                    {
                      "type": "code",
                      "value": "critical"
                    },
                    {
                      "type": "text",
                      "value": " findings, "
                    },
                    {
                      "type": "code",
                      "value": "incomplete"
                    },
                    {
                      "type": "text",
                      "value": " reads, or bundled dependency trees ("
                    },
                    {
                      "type": "code",
                      "value": "TC011"
                    },
                    {
                      "type": "text",
                      "value": ", such as "
                    },
                    {
                      "type": "code",
                      "value": "node_modules"
                    },
                    {
                      "type": "text",
                      "value": " or "
                    },
                    {
                      "type": "code",
                      "value": ".venv"
                    },
                    {
                      "type": "text",
                      "value": "), unless you explicitly pass "
                    },
                    {
                      "type": "code",
                      "value": "--accept-risk"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "Pin store, secret redaction & path exception"
                    },
                    {
                      "type": "text",
                      "value": ": pins live in "
                    },
                    {
                      "type": "code",
                      "value": "$VETTALON_HOME/toolchain/pins.json"
                    },
                    {
                      "type": "text",
                      "value": " (default "
                    },
                    {
                      "type": "code",
                      "value": "~/.vettalon/toolchain/pins.json"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "0700"
                    },
                    {
                      "type": "text",
                      "value": " dir / "
                    },
                    {
                      "type": "code",
                      "value": "0600"
                    },
                    {
                      "type": "text",
                      "value": " file) alongside "
                    },
                    {
                      "type": "code",
                      "value": "pins.json.sha256"
                    },
                    {
                      "type": "text",
                      "value": " and a 32-byte local "
                    },
                    {
                      "type": "code",
                      "value": "$VETTALON_HOME/toolchain/key"
                    },
                    {
                      "type": "text",
                      "value": " ("
                    },
                    {
                      "type": "code",
                      "value": "0600"
                    },
                    {
                      "type": "text",
                      "value": "). Sensitive MCP fields ("
                    },
                    {
                      "type": "code",
                      "value": "env"
                    },
                    {
                      "type": "text",
                      "value": ", "
                    },
                    {
                      "type": "code",
                      "value": "headers"
                    },
                    {
                      "type": "text",
                      "value": ", secret-like args, URL userinfo/query/fragment) are hashed with keyed HMAC-SHA256—no plaintext secrets are stored. Path validation uses resolved real paths ("
                    },
                    {
                      "type": "code",
                      "value": "pin"
                    },
                    {
                      "type": "text",
                      "value": " and "
                    },
                    {
                      "type": "code",
                      "value": "audit"
                    },
                    {
                      "type": "text",
                      "value": " check against the inspected project root; "
                    },
                    {
                      "type": "code",
                      "value": "pins"
                    },
                    {
                      "type": "text",
                      "value": " checks against the current directory): commands refuse to run and exit "
                    },
                    {
                      "type": "code",
                      "value": "2"
                    },
                    {
                      "type": "text",
                      "value": " if "
                    },
                    {
                      "type": "code",
                      "value": "$VETTALON_HOME"
                    },
                    {
                      "type": "text",
                      "value": " or its "
                    },
                    {
                      "type": "code",
                      "value": "toolchain"
                    },
                    {
                      "type": "text",
                      "value": " subdirectory is a symlink, if the store directory or store files are not owned by the current user or are group/world-writable, or if the store sits inside that checked root—"
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "except when that checked root is the user's home directory or an ancestor directory used for discovery, in which case storing the pin store underneath does not by itself trigger exit "
                        },
                        {
                          "type": "code",
                          "value": "2"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                },
                {
                  "lead": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "The four "
                        },
                        {
                          "type": "code",
                          "value": "PN"
                        },
                        {
                          "type": "text",
                          "value": " rules & CI notes"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ":"
                    }
                  ],
                  "subitems": [
                    [
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "code",
                            "value": "PN001"
                          },
                          {
                            "type": "text",
                            "value": " ("
                          },
                          {
                            "type": "code",
                            "value": "medium"
                          },
                          {
                            "type": "text",
                            "value": ", "
                          },
                          {
                            "type": "code",
                            "value": "changed since pin"
                          },
                          {
                            "type": "text",
                            "value": ")"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": ": fires when that same pinned item's hash differs from its stored pin; lists added/removed/modified paths or top-level MCP field names without printing file contents or secrets. Checking drift in CI requires matching the same project path and item IDs against an existing pin store; passing "
                      },
                      {
                        "type": "code",
                        "value": "--fail-on medium"
                      },
                      {
                        "type": "text",
                        "value": " fails on "
                      },
                      {
                        "type": "code",
                        "value": "PN001"
                      },
                      {
                        "type": "text",
                        "value": " as well as "
                      },
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "text",
                            "value": "all other "
                          },
                          {
                            "type": "code",
                            "value": "medium"
                          },
                          {
                            "type": "text",
                            "value": "-or-higher findings"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": "."
                      }
                    ],
                    [
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "code",
                            "value": "PN002"
                          },
                          {
                            "type": "text",
                            "value": " ("
                          },
                          {
                            "type": "code",
                            "value": "info"
                          },
                          {
                            "type": "text",
                            "value": ", "
                          },
                          {
                            "type": "code",
                            "value": "unpinned item"
                          },
                          {
                            "type": "text",
                            "value": ")"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": ": discovered item with no stored pin yet."
                      }
                    ],
                    [
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "code",
                            "value": "PN003"
                          },
                          {
                            "type": "text",
                            "value": " ("
                          },
                          {
                            "type": "code",
                            "value": "info"
                          },
                          {
                            "type": "text",
                            "value": ", "
                          },
                          {
                            "type": "code",
                            "value": "pinned item missing"
                          },
                          {
                            "type": "text",
                            "value": ")"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": ": previously pinned item not found in the current scan."
                      }
                    ],
                    [
                      {
                        "type": "strong",
                        "children": [
                          {
                            "type": "code",
                            "value": "PN004"
                          },
                          {
                            "type": "text",
                            "value": " ("
                          },
                          {
                            "type": "code",
                            "value": "high"
                          },
                          {
                            "type": "text",
                            "value": ", "
                          },
                          {
                            "type": "code",
                            "value": "capability escalation since pin"
                          },
                          {
                            "type": "text",
                            "value": ")"
                          }
                        ]
                      },
                      {
                        "type": "text",
                        "value": ": fires in addition to "
                      },
                      {
                        "type": "code",
                        "value": "PN001"
                      },
                      {
                        "type": "text",
                        "value": " when that same pinned item has a stored capability baseline, its hash changed, "
                      },
                      {
                        "type": "strong",
                        "value": "and"
                      },
                      {
                        "type": "text",
                        "value": " it gained a tracked high-risk inferred capability ("
                      },
                      {
                        "type": "code",
                        "value": "secret_read"
                      },
                      {
                        "type": "text",
                        "value": ", "
                      },
                      {
                        "type": "code",
                        "value": "network_egress"
                      },
                      {
                        "type": "text",
                        "value": ", "
                      },
                      {
                        "type": "code",
                        "value": "code_exec"
                      },
                      {
                        "type": "text",
                        "value": ", or "
                      },
                      {
                        "type": "code",
                        "value": "persistence_write"
                      },
                      {
                        "type": "text",
                        "value": "); meets default "
                      },
                      {
                        "type": "code",
                        "value": "--fail-on high"
                      },
                      {
                        "type": "text",
                        "value": " and exits "
                      },
                      {
                        "type": "code",
                        "value": "1"
                      },
                      {
                        "type": "text",
                        "value": "."
                      }
                    ]
                  ]
                }
              ]
            }
          ]
        },
        {
          "id": "documented-limits",
          "heading": [
            {
              "type": "text",
              "value": "4. Four Documented Limits to Keep in Mind"
            }
          ],
          "blocks": [
            {
              "type": "ol",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "code",
                          "value": "pins.json.sha256"
                        },
                        {
                          "type": "text",
                          "value": " is a corruption checksum, not a tamper-proof signature"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": a process with local write permissions could modify both "
                    },
                    {
                      "type": "code",
                      "value": "pins.json"
                    },
                    {
                      "type": "text",
                      "value": " and "
                    },
                    {
                      "type": "code",
                      "value": "pins.json.sha256"
                    },
                    {
                      "type": "text",
                      "value": " (a mismatch or corrupted store always fails closed with exit code "
                    },
                    {
                      "type": "code",
                      "value": "2"
                    },
                    {
                      "type": "text",
                      "value": ")."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Removing "
                        },
                        {
                          "type": "code",
                          "value": "$VETTALON_HOME/toolchain/key"
                        },
                        {
                          "type": "text",
                          "value": " triggers "
                        },
                        {
                          "type": "code",
                          "value": "PN001"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": deleting the local key changes keyed-HMAC digests so affected settings and MCP entries report as changed on the next "
                    },
                    {
                      "type": "code",
                      "value": "audit"
                    },
                    {
                      "type": "text",
                      "value": "."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "Bundled dependency trees ("
                        },
                        {
                          "type": "code",
                          "value": "TC011"
                        },
                        {
                          "type": "text",
                          "value": ") hash metadata only"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": ": trees such as "
                    },
                    {
                      "type": "code",
                      "value": "node_modules"
                    },
                    {
                      "type": "text",
                      "value": " or "
                    },
                    {
                      "type": "code",
                      "value": ".venv"
                    },
                    {
                      "type": "text",
                      "value": " hash relative paths, file sizes, and Unix permission bits only, so same-size content replacement is not detected."
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "strong",
                      "value": "OS & Desktop boundaries"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "code",
                      "value": "vettalon@0.11.0"
                    },
                    {
                      "type": "text",
                      "value": " CLI currently supports "
                    },
                    {
                      "type": "strong",
                      "children": [
                        {
                          "type": "text",
                          "value": "macOS ("
                        },
                        {
                          "type": "code",
                          "value": "arm64"
                        },
                        {
                          "type": "text",
                          "value": "/"
                        },
                        {
                          "type": "code",
                          "value": "x64"
                        },
                        {
                          "type": "text",
                          "value": ") and Linux ("
                        },
                        {
                          "type": "code",
                          "value": "x64"
                        },
                        {
                          "type": "text",
                          "value": "/"
                        },
                        {
                          "type": "code",
                          "value": "arm64"
                        },
                        {
                          "type": "text",
                          "value": ") only"
                        }
                      ]
                    },
                    {
                      "type": "text",
                      "value": " (no Windows CLI yet); the separate desktop release remains "
                    },
                    {
                      "type": "code",
                      "value": "desktop-v0.7.0"
                    },
                    {
                      "type": "text",
                      "value": " and does not yet embed toolchain audit or pin core."
                    }
                  ]
                }
              ]
            },
            {
              "type": "p",
              "nodes": [
                {
                  "type": "text",
                  "value": "References:"
                }
              ]
            },
            {
              "type": "ul",
              "items": [
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "Full 40-rule reference ("
                    },
                    {
                      "type": "code",
                      "value": "MC001"
                    },
                    {
                      "type": "text",
                      "value": " anchor): "
                    },
                    {
                      "type": "link",
                      "href": "/en/rules/#MC001",
                      "label": "https://vettalon.dudustudio.monster/en/rules/#MC001",
                      "isUrl": true,
                      "ctaTarget": "rules"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Release "
                    },
                    {
                      "type": "code",
                      "value": "v0.11.0"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "label": "https://github.com/zhixuli0406/vettalon/releases/tag/v0.11.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                },
                {
                  "nodes": [
                    {
                      "type": "text",
                      "value": "GitHub Action "
                    },
                    {
                      "type": "code",
                      "value": "v1.1.0"
                    },
                    {
                      "type": "text",
                      "value": ": "
                    },
                    {
                      "type": "link",
                      "href": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "label": "https://github.com/zhixuli0406/vettalon-action/releases/tag/v1.1.0",
                      "isUrl": true,
                      "ctaTarget": "github"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  }
];

export const BLOG_POSTS = RAW_POSTS.map((post) => ({
  ...post,
  readingMinutes: {
    zh: estimateReadingMinutes(post.zh, 'zh'),
    en: estimateReadingMinutes(post.en, 'en'),
  },
  og: {
    zh: `/og/blog/${post.slug}-zh.png?v=${BLOG_OG_VERSION}`,
    en: `/og/blog/${post.slug}-en.png?v=${BLOG_OG_VERSION}`,
  },
}));

export const BLOG_POST_BY_SLUG = new Map(BLOG_POSTS.map((post) => [post.slug, post]));

export function getBlogPost(slug) {
  return BLOG_POST_BY_SLUG.get(slug) ?? null;
}
