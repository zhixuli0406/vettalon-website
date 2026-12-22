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
        <p className="eyebrow">
          {en ? '01 / 7 AI coding agent control planes' : '01 / 7 大 AI Agent 控制面覆蓋'}
        </p>
        <h2 className="sect__title" id="agents-title">
          {en
            ? 'Every config surface audited in one offline pass.'
            : '單次離線指令，完整掃描七大 Agent 控制面。'}
        </h2>
        <p className="sect__lead">
          {en
            ? 'Discovers skills, plugins, MCP servers, workspace/user instruction files, and settings hooks across seven coding-agent ecosystems with symlink containment and fail-closed limits.'
            : '原生發現七大 AI Coding Agent 生態系的 skills、plugins、MCP 伺服器、規則檔與設定檔 hooks／自動任務，內建符號連結隔離與 fail-closed 上限防護。'}
        </p>
      </header>

      <div className="agent-grid">
        {AGENTS.map((agent) => {
          const isWide = agent.id === 'shared';
          return (
            <article className={`agent-card${isWide ? ' agent-card--wide' : ''}`} key={agent.id}>
              <div className="agent-card__primary">
                <div className="agent-card__head">
                  <div>
                    <p className="agent-card__id mono">{`--agent ${agent.id}`}</p>
                    <h3>{en ? agent.nameEn : agent.nameZh}</h3>
                  </div>
                  <a
                    className="agent-card__link"
                    href={`${rulesBase}?agent=${agent.id}`}
                    aria-label={en ? `Filter rules for ${agent.nameEn}` : `篩選 ${agent.nameZh} 對應規則`}
                  >
                    {en ? 'Rules' : '對應規則'}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
                <p className="agent-card__focus">{en ? agent.focusEn : agent.focusZh}</p>
              </div>

              <div className="agent-card__details">
                <ul className="agent-card__kinds" aria-label={en ? 'Supported item kinds' : '支援項目種類'}>
                  {agent.kinds.map((kind) => (
                    <li key={kind} className="mono">{kind}</li>
                  ))}
                </ul>

                <ul className="agent-card__files mono" aria-label={en ? 'Scanned files' : '實際掃描檔案'}>
                  {agent.files.map((filePath) => (
                    <li key={filePath}>{filePath}</li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
