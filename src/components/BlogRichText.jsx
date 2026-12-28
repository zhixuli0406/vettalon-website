import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { copyText, selectNodeText } from '../utils/copyText.js';

// Pure-React renderer for pre-structured blog AST nodes.
// Zero runtime markdown regex parsing and zero raw HTML injection.

function isExternalHref(href) {
  return typeof href === 'string' && (href.startsWith('https://') || href.startsWith('http://'));
}

function renderInlineNodes(nodes, keyPrefix = 'n') {
  if (!nodes) return null;
  if (typeof nodes === 'string') return nodes;
  if (!Array.isArray(nodes)) return null;

  return nodes.map((node, index) => {
    if (!node) return null;
    const key = `${keyPrefix}-${index}`;

    if (node.type === 'text') {
      return node.value;
    }

    if (node.type === 'code') {
      const isShortToken =
        typeof node.value === 'string' &&
        node.value.length <= 22 &&
        !node.value.includes('/') &&
        !node.value.includes('*');
      const className = node.plain
        ? `inline-code-plain mono${isShortToken ? ' inline-code--nowrap' : ''}`
        : `inline-code mono${isShortToken ? ' inline-code--nowrap' : ''}`;
      return (
        <code className={className} key={key}>
          {node.value}
        </code>
      );
    }

    if (node.type === 'strong') {
      return (
        <strong key={key}>
          {node.children ? renderInlineNodes(node.children, `${key}-s`) : node.value}
        </strong>
      );
    }

    if (node.type === 'link') {
      const external = isExternalHref(node.href);
      return (
        <a
          key={key}
          href={node.href}
          className={node.isUrl ? 'blog-link blog-link--url' : 'blog-link'}
          data-blog-cta={node.ctaTarget || undefined}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
        >
          {typeof node.label === 'string' ? node.label : renderInlineNodes(node.label, `${key}-l`)}
          {external && <ArrowUpRight size={13} aria-hidden="true" />}
        </a>
      );
    }

    return null;
  });
}

export function BlogInlineText({ nodes }) {
  return <>{renderInlineNodes(nodes, 'inline')}</>;
}

const LANG_LABELS = {
  sh: 'shell',
  bash: 'bash',
  yaml: 'yaml',
  text: 'output',
  markdown: 'markdown',
  json: 'json',
};

export function BlogCodeBlock({ lang = 'text', code, locale = 'zh' }) {
  const [copyStatus, setCopyStatus] = useState('idle');
  const en = locale === 'en';
  const label = LANG_LABELS[lang] || lang;

  const handleCopy = async (event) => {
    const codeNode = event?.currentTarget?.closest?.('.blog-code')?.querySelector?.('code') ?? null;
    const ok = await copyText(code);
    if (!ok) {
      selectNodeText(codeNode);
      setCopyStatus('failed');
      window.setTimeout(() => setCopyStatus((prev) => (prev === 'failed' ? 'idle' : prev)), 4000);
      return;
    }
    setCopyStatus('copied');
    window.setTimeout(() => setCopyStatus((prev) => (prev === 'copied' ? 'idle' : prev)), 2000);
  };

  return (
    <div className="blog-code">
      <div className="blog-code__bar">
        <span className="blog-code__lang mono">{label}</span>
        <button
          type="button"
          className="blog-code__copy"
          onClick={handleCopy}
          aria-label={en ? `Copy ${label} snippet` : `複製 ${label} 程式碼`}
        >
          {copyStatus === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          <span>
            {copyStatus === 'copied'
              ? (en ? 'Copied' : '已複製')
              : copyStatus === 'failed'
                ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                : (en ? 'Copy' : '複製')}
          </span>
        </button>
      </div>
      <pre className="blog-code__pre mono" tabIndex={0}>
        <code>{code}</code>
      </pre>
      {copyStatus === 'failed' && (
        <p className="copy-feedback copy-feedback--error" role="status" aria-live="polite">
          {en
            ? 'Automatic copy is blocked by this browser. The snippet is selected so you can copy it manually.'
            : '目前瀏覽器封鎖自動複製；已為你選取程式碼，請直接手動複製。'}
        </p>
      )}
    </div>
  );
}

export function BlogTable({ headers = [], rows = [], numericColumns = [] }) {
  const numericSet = new Set(numericColumns);
  return (
    <div className="table-scroll" tabIndex={0}>
      <table className="blog-table">
        <thead>
          <tr>
            {headers.map((header, idx) => (
              <th key={idx} scope="col" className={numericSet.has(idx) ? 'num' : undefined}>
                <BlogInlineText nodes={header} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx}>
              {row.map((cell, colIdx) => (
                <td key={colIdx} className={numericSet.has(colIdx) ? 'num' : undefined}>
                  <BlogInlineText nodes={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderListItem(item, index) {
  return (
    <li key={index}>
      {item.lead && (
        <p className="blog-list__lead">
          <BlogInlineText nodes={item.lead} />
        </p>
      )}
      {item.nodes && (
        item.lead || item.subitems ? (
          <p>
            <BlogInlineText nodes={item.nodes} />
          </p>
        ) : (
          <BlogInlineText nodes={item.nodes} />
        )
      )}
      {item.subitems && item.subitems.length > 0 && (
        <ul className="blog-sublist">
          {item.subitems.map((sub, subIdx) => (
            <li key={subIdx}>
              <BlogInlineText nodes={sub} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function BlogBlocks({ blocks = [], locale = 'zh' }) {
  return blocks.map((block, index) => {
    if (block.type === 'p') {
      return (
        <p key={index}>
          <BlogInlineText nodes={block.nodes} />
        </p>
      );
    }
    if (block.type === 'h3') {
      return (
        <h3 key={index} className="blog-prose__h3">
          <BlogInlineText nodes={block.nodes} />
        </h3>
      );
    }
    if (block.type === 'blockquote') {
      return (
        <blockquote key={index} className="blog-quote">
          <p>
            <BlogInlineText nodes={block.nodes} />
          </p>
        </blockquote>
      );
    }
    if (block.type === 'ul') {
      return (
        <ul key={index} className="blog-list">
          {block.items.map(renderListItem)}
        </ul>
      );
    }
    if (block.type === 'ol') {
      return (
        <ol key={index} className="blog-list blog-list--ordered">
          {block.items.map(renderListItem)}
        </ol>
      );
    }
    if (block.type === 'code') {
      return <BlogCodeBlock key={index} lang={block.lang} code={block.code} locale={locale} />;
    }
    if (block.type === 'table') {
      return (
        <BlogTable
          key={index}
          headers={block.headers}
          rows={block.rows}
          numericColumns={block.numericColumns}
        />
      );
    }
    return null;
  });
}
