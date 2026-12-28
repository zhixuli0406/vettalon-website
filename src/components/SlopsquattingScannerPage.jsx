import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useLocale } from '../locale.js';
import { pagePath } from '../i18n.js';
import { trackEvent } from '../analytics.js';
import { copyText, selectNodeText } from '../utils/copyText.js';
import {
  SLOPSQUATTING_COPY,
  SLOPSQUATTING_INSTALL_CMD,
  SLOPSQUATTING_RELEASE_URL,
} from '../data/slopsquattingScanner.js';
import { BlogCodeBlock, BlogInlineText } from './BlogRichText.jsx';

function DepsFlowSvg({ diagram }) {
  const { leftCol, rightCol } = diagram;
  return (
    <figure className="scanner-flow-figure">
      <svg
        className="scanner-flow-svg"
        viewBox="0 0 1080 392"
        role="img"
        aria-label={diagram.ariaLabel}
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>{diagram.svgTitle}</title>
        <desc>{diagram.ariaLabel}</desc>

        {/* Left column container: Default offline (solid border, CLI after install only) */}
        <rect
          x="8"
          y="8"
          width="516"
          height="376"
          className="scanner-svg__lane scanner-svg__lane--offline"
        />
        <rect x="8" y="8" width="516" height="4" className="scanner-svg__bar-offline" />
        <text x="24" y="34" className="scanner-svg__lane-title scanner-svg__mono">
          {leftCol.badge}
        </text>

        {/* Left Step 1 */}
        <rect x="24" y="50" width="484" height="76" className="scanner-svg__box" />
        <text x="38" y="74" className="scanner-svg__box-title">{leftCol.step1Title}</text>
        <text x="38" y="96" className="scanner-svg__box-code scanner-svg__mono">{leftCol.step1Line1}</text>
        <text x="38" y="114" className="scanner-svg__box-text">{leftCol.step1Line2}</text>

        {/* Connector Left 1 -> 2 */}
        <line x1="266" y1="126" x2="266" y2="152" className="scanner-svg__conn-offline" />
        <polyline points="260,145 266,153 272,145" className="scanner-svg__arrow-offline" />

        {/* Left Step 2 */}
        <rect x="24" y="156" width="484" height="82" className="scanner-svg__box scanner-svg__box--accent" />
        <text x="38" y="180" className="scanner-svg__box-title">{leftCol.step2Title}</text>
        <text x="38" y="203" className="scanner-svg__box-text">{leftCol.step2Line1}</text>
        <text x="38" y="224" className="scanner-svg__box-muted">{leftCol.step2Line2}</text>

        {/* Connector Left 2 -> 3 */}
        <line x1="266" y1="238" x2="266" y2="264" className="scanner-svg__conn-offline" />
        <polyline points="260,257 266,265 272,257" className="scanner-svg__arrow-offline" />

        {/* Left Step 3 */}
        <rect x="24" y="268" width="484" height="98" className="scanner-svg__box" />
        <text x="38" y="292" className="scanner-svg__box-title">{leftCol.step3Title}</text>
        <text x="38" y="314" className="scanner-svg__box-code scanner-svg__mono">{leftCol.step3Line1}</text>
        <rect x="38" y="328" width="456" height="26" className="scanner-svg__pill-offline" />
        <text x="50" y="346" className="scanner-svg__pill-text-offline scanner-svg__mono">
          {leftCol.step3Badge}
        </text>

        {/* Right column container: Opt-in --online (dashed border, off by default) */}
        <rect
          x="556"
          y="8"
          width="516"
          height="376"
          strokeDasharray="7 5"
          className="scanner-svg__lane scanner-svg__lane--online"
        />
        <rect x="556" y="8" width="516" height="4" className="scanner-svg__bar-online" />
        <text x="572" y="34" className="scanner-svg__lane-title-online scanner-svg__mono">
          {rightCol.badge}
        </text>

        {/* Right Step 1 */}
        <rect x="572" y="50" width="484" height="94" strokeDasharray="5 4" className="scanner-svg__box" />
        <text x="586" y="74" className="scanner-svg__box-title">{rightCol.step1Title}</text>
        <text x="586" y="96" className="scanner-svg__box-text">{rightCol.step1Line1}</text>
        <text x="586" y="114" className="scanner-svg__box-code scanner-svg__mono">{rightCol.step1Line2}</text>
        <text x="586" y="132" className="scanner-svg__box-muted">{rightCol.step1Line3}</text>

        {/* Connector Right 1 -> 2 */}
        <line
          x1="814"
          y1="144"
          x2="814"
          y2="168"
          strokeDasharray="4 4"
          className="scanner-svg__conn-online"
        />
        <polyline points="808,161 814,169 820,161" className="scanner-svg__arrow-online" />

        {/* Right Step 2 */}
        <rect x="572" y="172" width="484" height="72" strokeDasharray="5 4" className="scanner-svg__box scanner-svg__box--online" />
        <text x="586" y="196" className="scanner-svg__box-title">{rightCol.step2Title}</text>
        <text x="586" y="216" className="scanner-svg__box-code scanner-svg__mono">{rightCol.step2Line1}</text>
        <text x="586" y="234" className="scanner-svg__box-muted">{rightCol.step2Line2}</text>

        {/* Connector Right 2 -> 3 */}
        <line
          x1="814"
          y1="244"
          x2="814"
          y2="264"
          strokeDasharray="4 4"
          className="scanner-svg__conn-online"
        />
        <polyline points="808,257 814,265 820,257" className="scanner-svg__arrow-online" />

        {/* Right Step 3 */}
        <rect x="572" y="268" width="484" height="98" strokeDasharray="5 4" className="scanner-svg__box" />
        <text x="586" y="292" className="scanner-svg__box-title">{rightCol.step3Title}</text>
        <text x="586" y="314" className="scanner-svg__box-text">{rightCol.step3Line1}</text>
        <rect x="586" y="328" width="456" height="26" className="scanner-svg__pill-online" />
        <text x="598" y="346" className="scanner-svg__pill-text-online scanner-svg__mono">
          {rightCol.step3Badge}
        </text>

        {/* Optional bridge elbow rendered above lanes so arrowhead clearly enters Right Step 1 */}
        <path
          d="M 508 197 L 540 197 L 540 97 L 570 97"
          fill="none"
          strokeDasharray="5 4"
          className="scanner-svg__conn-online"
        />
        <polyline points="562,91 570,97 562,103" className="scanner-svg__arrow-online" />
      </svg>

      <figcaption className="scanner-flow__mobile-summary">
        <div className="scanner-flow-cards">
          {diagram.mobileNotes.map((note, idx) => (
            <div
              key={idx}
              className={`scanner-flow-card${idx === 1 ? ' scanner-flow-card--online' : ''}`}
            >
              <h3>{note.title}</h3>
              <p>
                <BlogInlineText nodes={note.body} />
              </p>
            </div>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

export default function SlopsquattingScannerPage() {
  const locale = useLocale();
  const copy = SLOPSQUATTING_COPY[locale] ?? SLOPSQUATTING_COPY.zh;
  const [installStatus, setInstallStatus] = useState('idle');
  const installCodeRef = useRef(null);

  const handleCopyInstall = async () => {
    const copied = await copyText(SLOPSQUATTING_INSTALL_CMD);
    if (!copied) {
      selectNodeText(installCodeRef.current);
      setInstallStatus('failed');
      window.setTimeout(() => setInstallStatus((prev) => (prev === 'failed' ? 'idle' : prev)), 4000);
      return;
    }
    setInstallStatus('copied');
    trackEvent('cta_copy_install', { source: 'slopsquatting_landing', locale });
    window.setTimeout(() => setInstallStatus((prev) => (prev === 'copied' ? 'idle' : prev)), 2200);
  };

  return (
    <div className="scanner-page">
      {/* Section 1: Obsidian Hero Stage (Direction C) */}
      <section
        className="hero-stage v3-dot-grid scanner-hero"
        data-hero-stage="true"
        data-qa-hero="true"
        aria-labelledby="scanner-hero-title"
      >
        <div className="scanner-hero__in">
          <p className="scanner-hero__eyebrow mono">{copy.hero.eyebrow}</p>
          <h1 id="scanner-hero-title" className="scanner-hero__title">
            {copy.hero.h1}
          </h1>
          <p className="scanner-hero__lead">
            <BlogInlineText nodes={copy.hero.lead} />
          </p>

          <div className="scanner-hero__actions">
            <button
              type="button"
              className="btn btn--primary scanner-hero__cta-copy"
              data-qa-primary-cta="true"
              onClick={handleCopyInstall}
              aria-label={`${copy.hero.primaryCtaLabel}: ${SLOPSQUATTING_INSTALL_CMD}`}
            >
              <code ref={installCodeRef} className="mono">
                {SLOPSQUATTING_INSTALL_CMD}
              </code>
              <span className="scanner-hero__cta-badge">
                {installStatus === 'copied' ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                <span>
                  {installStatus === 'copied'
                    ? copy.hero.copyDone
                    : installStatus === 'failed'
                      ? copy.hero.copyFail
                      : copy.hero.primaryCtaLabel}
                </span>
              </span>
            </button>

            <a
              className="btn btn--secondary scanner-hero__cta-gh"
              href={SLOPSQUATTING_RELEASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('cta_github_repo', { source: 'slopsquatting_landing', locale })}
            >
              <span>{copy.hero.secondaryCta}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          {installStatus === 'failed' && (
            <p className="copy-feedback copy-feedback--error" role="status" aria-live="polite">
              {copy.hero.copyFailHint}
            </p>
          )}
        </div>
      </section>

      {/* Section 2: Native HTML Comparison Table (Surgical White Interior) */}
      <section className="sect scanner-sect" id="capabilities" aria-labelledby="scanner-table-title">
        <header className="sect__head">
          <h2 className="sect__title" id="scanner-table-title">
            <BlogInlineText nodes={copy.table.heading} />
          </h2>
          <p className="sect__lead">
            <BlogInlineText nodes={copy.table.lead} />
          </p>
        </header>

        <div className="table-scroll" tabIndex={0}>
          <table className="data-table scanner-table">
            <thead>
              <tr>
                {copy.table.headers.map((header, idx) => (
                  <th key={idx} scope="col">
                    <BlogInlineText nodes={header} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {copy.table.rows.map((row, rowIdx) => (
                <tr key={rowIdx}>
                  <th scope="row">
                    <BlogInlineText nodes={row[0]} />
                  </th>
                  <td>
                    <BlogInlineText nodes={row[1]} />
                  </td>
                  <td>
                    <BlogInlineText nodes={row[2]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: CLI Default Offline vs. --online Two-Layer Inline SVG */}
      <section className="sect scanner-sect" id="offline-online-flow" aria-labelledby="scanner-flow-title">
        <header className="sect__head">
          <h2 className="sect__title" id="scanner-flow-title">
            <BlogInlineText nodes={copy.diagram.heading} />
          </h2>
          <p className="sect__lead">
            <BlogInlineText nodes={copy.diagram.lead} />
          </p>
        </header>

        <DepsFlowSvg diagram={copy.diagram} />
      </section>

      {/* Section 4: Local & GitHub Actions Quickstart */}
      <section className="sect scanner-sect" id="quickstart" aria-labelledby="scanner-quickstart-title">
        <header className="sect__head">
          <h2 className="sect__title" id="scanner-quickstart-title">
            {copy.quickstart.heading}
          </h2>
        </header>

        <div className="scanner-quickstart">
          <div className="scanner-quickstart__block">
            <h3 className="scanner-quickstart__sub">{copy.quickstart.localTitle}</h3>
            <BlogCodeBlock lang="bash" code={copy.quickstart.bashCode} locale={locale} />
          </div>

          <div className="scanner-quickstart__block">
            <h3 className="scanner-quickstart__sub">
              <BlogInlineText nodes={copy.quickstart.ciTitle} />
            </h3>
            <blockquote className="blog-quote scanner-quickstart__note">
              <p>
                <BlogInlineText nodes={copy.quickstart.ciNote} />
              </p>
            </blockquote>
            <BlogCodeBlock lang="yaml" code={copy.quickstart.yamlCode} locale={locale} />
          </div>

          <div className="scanner-quickstart__links">
            <a className="btn btn--secondary btn--sm" href={pagePath(locale, 'rules')}>
              {copy.quickstart.nextLinks.rules}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a className="btn btn--secondary btn--sm" href={pagePath(locale, 'blog')}>
              {copy.quickstart.nextLinks.blog}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Section 5: Visible Bilingual FAQ & Explicit Boundaries */}
      <section className="sect scanner-sect scanner-faq" id="faq" aria-labelledby="scanner-faq-title">
        <header className="sect__head">
          <h2 className="sect__title" id="scanner-faq-title">
            {copy.faq.heading}
          </h2>
        </header>

        <dl className="scanner-faq__list">
          {copy.faq.items.map((item, idx) => (
            <div className="scanner-faq__item" key={idx}>
              <dt className="scanner-faq__q">
                <BlogInlineText nodes={item.q} />
              </dt>
              <dd className="scanner-faq__a">
                <BlogInlineText nodes={item.a} />
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
