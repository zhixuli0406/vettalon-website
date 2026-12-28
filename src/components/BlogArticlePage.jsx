import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, Copy } from 'lucide-react';
import { useLocale } from '../locale.js';
import { GITHUB, pagePath } from '../i18n.js';
import { getBlogPost } from '../data/blogPosts.js';
import { trackEvent } from '../analytics.js';
import { copyText, selectNodeText } from '../utils/copyText.js';
import { BlogBlocks, BlogInlineText } from './BlogRichText.jsx';

const CLI_INSTALL_CMD = 'npm i -g vettalon@0.17.0';

export default function BlogArticlePage({ slug }) {
  const locale = useLocale();
  const en = locale === 'en';
  const post = getBlogPost(slug);
  const [activeId, setActiveId] = useState('');
  const [cliCopyStatus, setCliCopyStatus] = useState('idle');

  const item = post ? post[locale] ?? post.zh : null;
  const sections = useMemo(() => (item ? item.sections : []), [item]);
  const firstSectionId = sections[0]?.id ?? '';

  // Notify cookieless blog-metrics.js on mount, slug/locale transitions, and unmount.
  useEffect(() => {
    if (!post || typeof window === 'undefined') return undefined;
    const langCode = en ? 'en' : 'zh-TW';
    if (window.__vettalonBlogMetrics && typeof window.__vettalonBlogMetrics.sync === 'function') {
      window.__vettalonBlogMetrics.sync();
    } else {
      window.dispatchEvent(new CustomEvent('vettalon:blog-mount', { detail: { slug: post.slug, lang: langCode } }));
    }
    return () => {
      if (window.__vettalonBlogMetrics && typeof window.__vettalonBlogMetrics.destroy === 'function') {
        window.__vettalonBlogMetrics.destroy();
      } else {
        window.dispatchEvent(new CustomEvent('vettalon:blog-unmount', { detail: { slug: post.slug } }));
      }
    };
  }, [post, en]);

  // Track the currently visible section heading for the desktop sticky TOC.
  useEffect(() => {
    if (!sections.length || typeof window === 'undefined') return undefined;
    setActiveId(firstSectionId);

    const headingElements = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);
    if (!headingElements.length) return undefined;

    const updateFromScroll = () => {
      const offset = 128;
      let current = headingElements[0].id;
      for (const el of headingElements) {
        if (el.getBoundingClientRect().top <= offset) {
          current = el.id;
        }
      }
      setActiveId(current);
    };

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length > 0) {
            setActiveId(visible[0].target.id);
          } else {
            updateFromScroll();
          }
        },
        { rootMargin: '-96px 0px -65% 0px', threshold: 0 },
      );
      for (const el of headingElements) observer.observe(el);
      window.addEventListener('scroll', updateFromScroll, { passive: true });
      return () => {
        observer.disconnect();
        window.removeEventListener('scroll', updateFromScroll);
      };
    }

    window.addEventListener('scroll', updateFromScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateFromScroll);
  }, [sections, firstSectionId]);

  if (!post || !item) {
    return (
      <section className="blog-not-found">
        <p className="blog-not-found__code mono">404 · NOT FOUND</p>
        <h1>{en ? 'Article not found' : '找不到這篇技術文章'}</h1>
        <p>
          {en
            ? 'The requested article path does not match any published Vettalon blog post.'
            : '指定的文章網址不在目前公開發布的 Vettalon 技術文章清單中。'}
        </p>
        <a className="btn btn--secondary btn--sm" href={pagePath(locale, 'blog')}>
          <ArrowLeft size={15} aria-hidden="true" />
          {en ? 'Back to Blog' : '返回技術文章列表'}
        </a>
      </section>
    );
  }

  const minutes = post.readingMinutes[locale] ?? post.readingMinutes.zh;
  const blogIndexHref = pagePath(locale, 'blog');
  const rulesHref = pagePath(locale, 'rules');

  const handleCopyCli = async (event) => {
    const codeNode = event?.currentTarget?.closest?.('.blog-code')?.querySelector?.('code') ?? null;
    const copied = await copyText(CLI_INSTALL_CMD);
    if (!copied) {
      selectNodeText(codeNode);
      setCliCopyStatus('failed');
      window.setTimeout(() => setCliCopyStatus((prev) => (prev === 'failed' ? 'idle' : prev)), 4000);
      return;
    }
    setCliCopyStatus('copied');
    trackEvent('blog_cli_copy_install', { source: 'blog_cta', locale, slug: post.slug });
    window.setTimeout(() => setCliCopyStatus((prev) => (prev === 'copied' ? 'idle' : prev)), 2000);
  };

  return (
    <article
      className="blog-article-shell"
      data-blog-article={post.slug}
      data-blog-slug={post.slug}
      data-blog-lang={en ? 'en' : 'zh-TW'}
    >
      <header className="subpage-stage v3-dot-grid" data-hero-stage="true" data-qa-hero="true">
        <div className="subpage-stage__in blog-article__head">
          <a className="blog-back" href={blogIndexHref}>
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{en ? 'All technical articles' : '返回技術文章列表'}</span>
          </a>

          <div className="blog-article__meta mono">
            <span className="blog-card__cat">{post.category[locale]}</span>
            <time dateTime={post.publishedAt} className="num">
              {post.publishedAt}
            </time>
            <span className="num">{en ? `${minutes} min read` : `約 ${minutes} 分鐘閱讀`}</span>
            <span className="blog-tag blog-tag--version">{post.versionBadge}</span>
          </div>

          <h1 className="blog-article__title">
            <BlogInlineText nodes={item.title} />
          </h1>

          <div className="blog-article__tags mono">
            {post.tags.map((tag) => (
              <span className="blog-tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </header>

      <div className="blog-article-page">

      {post.notice && (
        <aside className="blog-notice" aria-label={en ? 'Version context note' : '版本更新提示'}>
          <p className="blog-notice__label">{en ? 'Version note' : '版本脈絡說明'}</p>
          <p>
            <BlogInlineText nodes={post.notice[locale]} />
          </p>
        </aside>
      )}

      {sections.length > 0 && (
        <details className="blog-toc-mobile">
          <summary className="blog-toc-mobile__summary mono">
            {en ? `Table of contents (${sections.length} sections)` : `文章目錄（共 ${sections.length} 節）`}
          </summary>
          <ol className="blog-toc__list">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>
                  <BlogInlineText nodes={section.heading} />
                </a>
              </li>
            ))}
          </ol>
        </details>
      )}

      <div className="blog-layout">
        <div className="blog-prose">
          <div className="blog-prose__content" data-blog-body="true">
            <div className="blog-prose__intro">
              <BlogBlocks blocks={item.intro} locale={locale} />
            </div>

            {sections.map((section) => (
              <section className="blog-section" id={section.id} key={section.id}>
                <h2>
                  <BlogInlineText nodes={section.heading} />
                </h2>
                <BlogBlocks blocks={section.blocks} locale={locale} />
              </section>
            ))}

            {/* Sentinel placed at 90% of article body height, isolated from CTA and site footer height. */}
            <span className="blog-sentinel-90" data-blog-sentinel="90" aria-hidden="true" />
          </div>

          <section className="blog-cta" aria-labelledby="blog-cta-title">
            <h2 id="blog-cta-title">
              {en ? 'Run Vettalon locally or inspect the rules' : '在本機實跑 Vettalon 或查閱完整規則百科'}
            </h2>
            <p className="blog-cta__lead">
              {en
                ? 'Install the latest public Apache-2.0 Vettalon CLI (v0.17.0; macOS & Linux, no Windows CLI build) to try these checks locally—individual articles above retain their original version baselines. Default toolchain audit and deps-check run offline with zero LLM calls.'
                : '安裝最新公開版 Apache-2.0 Vettalon CLI（v0.17.0，支援 macOS & Linux，不含 Windows CLI；各篇正文維持其原始範例版本基準）。預設 toolchain audit 與 deps-check 皆於本機離線執行、零 LLM 呼叫。'}
            </p>

            <div className="blog-cta__install">
              <div className="blog-code">
                <div className="blog-code__bar">
                  <span className="blog-code__lang mono">CLI v0.17.0 · macOS &amp; Linux</span>
                  <button
                    type="button"
                    className="blog-code__copy"
                    onClick={handleCopyCli}
                    aria-label={en ? 'Copy CLI install command' : '複製 CLI 安裝指令'}
                  >
                    {cliCopyStatus === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    <span>
                      {cliCopyStatus === 'copied'
                        ? (en ? 'Copied' : '已複製')
                        : cliCopyStatus === 'failed'
                          ? (en ? 'Copy failed — select manually' : '複製失敗，請手動選取')
                          : (en ? 'Copy' : '複製')}
                    </span>
                  </button>
                </div>
                <pre className="blog-code__pre mono" tabIndex={0}>
                  <code>{CLI_INSTALL_CMD}</code>
                </pre>
                {cliCopyStatus === 'failed' && (
                  <p className="copy-feedback copy-feedback--error" role="status" aria-live="polite">
                    {en
                      ? 'Automatic copy is blocked by this browser. The command is selected so you can copy it manually.'
                      : '目前瀏覽器封鎖自動複製；已為你選取指令，請直接手動複製。'}
                  </p>
                )}
              </div>
            </div>

            <div className="blog-cta__actions">
              <a className="btn btn--primary btn--sm" href={rulesHref} data-blog-cta="rules">
                {en ? 'Browse 40 Rules Encyclopedia' : '瀏覽 40 條規則百科'}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                className="btn btn--secondary btn--sm"
                href={GITHUB}
                data-blog-cta="github"
                target="_blank"
                rel="noopener noreferrer"
              >
                {en ? 'Inspect GitHub Repository' : '檢視 GitHub 開源倉'}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>

            <p className="blog-cta__disclaimer">
              {en
                ? 'Static detection notice (AS-IS): Vettalon rules and examples are provided as-is to surface risky configurations for human review. Static checks may produce false positives on legitimate internal tooling and cannot guarantee catching every attack.'
                : '靜態偵測免責說明（AS-IS）：本文與 Vettalon 規則依「現狀」提供，目的為列出可疑設定供人工覆核；靜態規則可能對內部合法設定產生誤報，亦不保證涵蓋所有未知攻擊手法。'}
            </p>
          </section>
        </div>

        {sections.length > 0 && (
          <aside className="blog-toc-desktop" aria-label={en ? 'On this page' : '文章目錄'}>
            <p className="blog-toc__title">{en ? 'On this page' : '本頁目錄'}</p>
            <ol className="blog-toc__list">
              {sections.map((section) => {
                const isActive = activeId === section.id;
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className={isActive ? 'is-active' : undefined}
                      aria-current={isActive ? 'location' : undefined}
                    >
                      <BlogInlineText nodes={section.heading} />
                    </a>
                  </li>
                );
              })}
            </ol>
          </aside>
        )}
      </div>
      </div>
    </article>
  );
}
