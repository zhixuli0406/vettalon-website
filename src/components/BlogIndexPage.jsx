import { ArrowUpRight } from 'lucide-react';
import { useLocale } from '../locale.js';
import { pagePath } from '../i18n.js';
import { BLOG_INDEX_META, BLOG_POSTS } from '../data/blogPosts.js';
import { BlogInlineText } from './BlogRichText.jsx';

export default function BlogIndexPage() {
  const locale = useLocale();
  const en = locale === 'en';
  const meta = BLOG_INDEX_META[locale] ?? BLOG_INDEX_META.zh;

  return (
    <div className="blog-shell">
      <header className="subpage-stage v3-dot-grid" data-hero-stage="true" data-qa-hero="true">
        <div className="subpage-stage__in blog-index__head">
          <h1 id="blog-index-title" className="blog-index__title">
            {meta.title}
          </h1>
          <p className="blog-index__lead">{meta.lead}</p>
          <div className="subpage-stage__actions">
            <a className="btn btn--primary btn--sm" data-qa-primary-cta="true" href={pagePath(locale, 'rules')}>
              {en ? 'Browse 40 Rules' : '瀏覽 40 條規則'}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <section className="blog-index" aria-labelledby="blog-index-title">
        <div className="blog-grid">
          {BLOG_POSTS.map((post) => {
            const item = post[locale] ?? post.zh;
            const minutes = post.readingMinutes[locale] ?? post.readingMinutes.zh;
            const href = pagePath(locale, `blog/${post.slug}`);

            return (
              <article className="blog-card v3-panel" key={post.slug}>
                <a className="blog-card__hit" href={href}>
                  <div className="blog-card__meta mono">
                    <time dateTime={post.publishedAt} className="num">
                      {post.publishedAt}
                    </time>
                    <span className="blog-card__cat">{post.category[locale]}</span>
                    <span className="blog-card__read num">
                      {en ? `${minutes} min read` : `約 ${minutes} 分鐘`}
                    </span>
                  </div>

                  <h2 className="blog-card__title">
                    <BlogInlineText nodes={item.title} />
                  </h2>

                  <p className="blog-card__summary">{item.description}</p>

                  <div className="blog-card__foot">
                    <div className="blog-card__tags mono">
                      <span className="blog-tag blog-tag--version">{post.versionBadge}</span>
                      {post.tags
                        .filter((tag) => tag !== 'tc-rules-4')
                        .map((tag) => (
                          <span className="blog-tag" key={tag}>
                            {tag}
                          </span>
                        ))}
                    </div>
                    <span className="blog-card__cta" aria-hidden="true">
                      {en ? 'Read article' : '閱讀全文'}
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                </a>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
