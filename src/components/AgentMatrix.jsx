import { ArrowUpRight } from 'lucide-react';
import { useLocale } from '../locale.js';
import { pagePath } from '../i18n.js';
import { AGENTS } from '../data/agents.js';

export default function AgentMatrix() {
  const locale = useLocale();
  const en = locale === 'en';
  const rulesBase = pagePath(locale, 'rules');

  return (
    <section className="sect agent-matrix" id="agents" aria-labelledby="agents-title">
      <header className="sect__head">
        <h2 className="sect__title" id="agents-title">
          {en
            ? 'Audit seven AI coding agent control planes in one offline pass.'
            : '單次離線指令，檢查七大 AI Agent 控制面。'}
        </h2>
        <p className="sect__lead">
          {en
            ? 'Discovers skills, plugins, MCP servers, workspace or user instruction files, and settings hooks across seven coding-agent ecosystems with symlink containment and fail-closed limits.'
            : '原生探索七大 AI Coding Agent 生態系的 skills、plugins、MCP 伺服器、規則檔與設定檔 hooks，內建符號連結隔離與 fail-closed 上限防護。'}
        </p>
      </header>

      <div className="table-scroll agent-table-wrap">
        <table className="data-table agent-table">
          <caption className="sr-only">
            {en
              ? 'Seven AI coding agent control planes scanned by vettalon toolchain audit'
              : 'vettalon toolchain audit 涵蓋的七大 AI Coding Agent 控制面與掃描檔案對照表'}
          </caption>
          <thead>
            <tr>
              <th scope="col">{en ? 'Agent & CLI flag' : 'Agent 與 CLI 參數'}</th>
              <th scope="col">{en ? 'Surfaces' : '項目類型'}</th>
              <th scope="col">{en ? 'Scanned config files & audit focus' : '掃描檔案與檢查重點'}</th>
              <th scope="col">{en ? 'Rules' : '對應規則'}</th>
            </tr>
          </thead>
          <tbody>
            {AGENTS.map((agent) => (
              <tr key={agent.id}>
                <th scope="row" className="agent-table__name">
                  <span className="agent-table__title">{en ? agent.nameEn : agent.nameZh}</span>
                  <code className="agent-table__flag mono">{`--agent ${agent.id}`}</code>
                </th>
                <td className="agent-table__kinds mono">
                  {agent.kinds.join(', ')}
                </td>
                <td className="agent-table__scope">
                  <p className="agent-table__focus">{en ? agent.focusEn : agent.focusZh}</p>
                  <ul className="agent-table__files mono" aria-label={en ? 'Scanned files' : '實際掃描檔案'}>
                    {agent.files.map((filePath) => (
                      <li key={filePath}>{filePath}</li>
                    ))}
                  </ul>
                </td>
                <td className="agent-table__action">
                  <a
                    className="link"
                    href={`${rulesBase}?agent=${agent.id}`}
                    aria-label={en ? `Filter rules for ${agent.nameEn}` : `篩選 ${agent.nameZh} 對應規則`}
                  >
                    {en ? 'Rules' : '查看規則'}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
