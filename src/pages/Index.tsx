import { CarbonIcon, type CarbonIconName } from '@/components/landing/CarbonIcon';
import { ForgeLoader } from '@/components/landing/ForgeLoader';
import '@/design-system/forge-v2.css';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';
const EMBED_CODE = '<script src="https://cdn.forgeagent.in/widget.js" data-agent="support-v2"></script>';

type ThemeName = 'light' | 'dark';

const traceCases = [
  {
    short: 'Refund policy',
    question: 'What happens if a customer cancels after an annual renewal?',
    sources: [
      {
        id: '01',
        title: 'billing-policy.md',
        meta: 'POLICY / §4.2',
        score: '0.94',
        excerpt: 'Annual subscriptions may be refunded when the request is submitted within 14 days of renewal.',
      },
      {
        id: '02',
        title: 'support-playbook.pdf',
        meta: 'OPERATIONS / P.18',
        score: '0.86',
        excerpt: 'Eligible renewal refund requests can be routed directly to billing without manager escalation.',
      },
      {
        id: '03',
        title: 'pricing-faq.txt',
        meta: 'FAQ / 06',
        score: '0.72',
        excerpt: 'Monthly plans remain active until the end of the current paid billing period.',
      },
    ],
    answer: [
      { text: 'They can request a refund within 14 days of the annual renewal.', citations: ['01'] },
      { text: ' If the request is eligible, support can route it directly to billing without escalation.', citations: ['02'] },
    ],
  },
  {
    short: 'Data residency',
    question: 'Where is workspace data stored for European customers?',
    sources: [
      {
        id: '01',
        title: 'security-overview.pdf',
        meta: 'SECURITY / P.07',
        score: '0.96',
        excerpt: 'European workspaces are provisioned in the Frankfurt region by default.',
      },
      {
        id: '02',
        title: 'dpa-2026.md',
        meta: 'LEGAL / §3.1',
        score: '0.91',
        excerpt: 'Customer content and vector indexes remain in the selected processing region.',
      },
      {
        id: '03',
        title: 'subprocessors.csv',
        meta: 'REGISTER / 11',
        score: '0.79',
        excerpt: 'Infrastructure processing: Supabase EU Central; model inference subject to provider routing.',
      },
    ],
    answer: [
      { text: 'European workspaces are provisioned in Frankfurt by default.', citations: ['01'] },
      { text: ' Customer content and vector indexes stay in the selected processing region.', citations: ['02'] },
    ],
  },
  {
    short: 'Team access',
    question: 'Can an editor invite new members to a workspace?',
    sources: [
      {
        id: '01',
        title: 'roles-and-access.md',
        meta: 'PRODUCT / §2.4',
        score: '0.97',
        excerpt: 'Only workspace owners and administrators can invite or remove members.',
      },
      {
        id: '02',
        title: 'admin-guide.pdf',
        meta: 'GUIDE / P.12',
        score: '0.88',
        excerpt: 'Editors can create and update agents but cannot change workspace membership.',
      },
      {
        id: '03',
        title: 'audit-events.json',
        meta: 'SCHEMA / MEMBERS',
        score: '0.68',
        excerpt: 'member.invited events record the initiating administrator and assigned role.',
      },
    ],
    answer: [
      { text: 'No. Invitations are limited to workspace owners and administrators.', citations: ['01'] },
      { text: ' Editors can manage agents, but not workspace membership.', citations: ['02'] },
    ],
  },
] as const;

const pipeline: Array<{ icon: CarbonIconName; title: string; copy: string; meta: string }> = [
  { icon: 'cloud-upload', title: 'Add knowledge', copy: 'PDF, Markdown, text, or a URL enters one controlled namespace.', meta: 'INGEST / PARSE' },
  { icon: 'database', title: 'Index', copy: 'Content becomes semantic chunks and 1536-dimensional embeddings.', meta: 'SUPABASE / PGVECTOR' },
  { icon: 'search', title: 'Retrieve evidence', copy: 'Every question resolves to ranked source passages—not vague memory.', meta: 'COSINE / TOP-K' },
  { icon: 'checkmark', title: 'Generate + cite', copy: 'Gemini or Groq composes an answer with its evidence attached.', meta: 'ANSWER / REFERENCES' },
  { icon: 'code', title: 'Embed', copy: 'One script tag delivers the grounded agent wherever users need it.', meta: 'WIDGET / ANY SITE' },
];

function initialTheme(): ThemeName {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem('forgeagent-theme-v2');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Fall through to the operating-system preference.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function ForgeWordmark() {
  return (
    <span className="fa-wordmark" aria-label="ForgeAgent">
      <span className="fa-wordmark__mark" aria-hidden="true"><i /><b /></span>
      <strong>Forge</strong><span>Agent</span>
    </span>
  );
}

function GitHubLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.24c-3.22.7-3.9-1.37-3.9-1.37-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.57-.29-5.28-1.29-5.28-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.05 0 0 .97-.31 3.16 1.18a10.95 10.95 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.58.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.4-2.72 5.38-5.3 5.67.42.36.79 1.06.79 2.14v3.26c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .7Z" />
    </svg>
  );
}

function SectionLabel({ index, children }: { index: string; children: string }) {
  return <div className="fa-section-label"><span>{index}</span><p>{children}</p></div>;
}

function Index() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<ThemeName>(initialTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const [traceIndex, setTraceIndex] = useState(0);
  const [evidenceIndex, setEvidenceIndex] = useState(0);
  const [model, setModel] = useState<'Auto' | 'Gemini' | 'Groq'>('Auto');
  const [strictness, setStrictness] = useState(82);
  const [enabledSources, setEnabledSources] = useState([true, true, false]);
  const [copied, setCopied] = useState(false);

  const trace = traceCases[traceIndex];
  const selectedEvidence = trace.sources[evidenceIndex];

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;

    const reveals = Array.from(page.querySelectorAll<HTMLElement>('[data-fa-reveal]'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach((element) => observer.observe(element));

    const parallaxLayers = Array.from(page.querySelectorAll<HTMLElement>('[data-fa-parallax]'));
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
    let frame = 0;
    const updateScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const maxScroll = Math.max(page.scrollHeight - window.innerHeight, 1);
        const progress = clamp(window.scrollY / maxScroll, 0, 1);
        const heroProgress = clamp(window.scrollY / Math.max(window.innerHeight, 1), 0, 1);
        const scrollPhase = prefersReducedMotion ? 0 : window.scrollY / Math.max(window.innerHeight, 1);
        const warmShift = (Math.sin(scrollPhase * 1.25) + 1) / 2;
        const coolShift = (Math.cos(scrollPhase * 0.92) + 1) / 2;

        page.style.setProperty('--fa-scroll-progress', `${(progress * 100).toFixed(3)}%`);
        page.style.setProperty('--fa-hero-y', `${(-heroProgress * (prefersReducedMotion ? 0 : 44)).toFixed(2)}px`);
        page.style.setProperty('--fa-hero-blur', `${(Math.max(0, heroProgress - 0.18) * (prefersReducedMotion ? 0 : 6)).toFixed(2)}px`);
        page.style.setProperty('--fa-hero-opacity', String(prefersReducedMotion ? 1 : 1 - heroProgress * 0.18));
        page.style.setProperty('--fa-nav-blur', `${(18 + Math.min(window.scrollY / 360, 1) * 12).toFixed(2)}px`);
        page.style.setProperty('--fa-aurora-x-a', `${(-20 + Math.sin(scrollPhase * 0.95) * 22).toFixed(2)}vw`);
        page.style.setProperty('--fa-aurora-y-a', `${(-2 + Math.cos(scrollPhase * 0.72) * 18).toFixed(2)}vh`);
        page.style.setProperty('--fa-aurora-x-b', `${(52 + Math.cos(scrollPhase * 0.8) * 24).toFixed(2)}vw`);
        page.style.setProperty('--fa-aurora-y-b', `${(24 + Math.sin(scrollPhase * 0.62) * 28).toFixed(2)}vh`);
        page.style.setProperty('--fa-aurora-hue-a', String((8 + warmShift * 42).toFixed(2)));
        page.style.setProperty('--fa-aurora-hue-b', String((214 + coolShift * 56).toFixed(2)));
        page.style.setProperty('--fa-aurora-scale-a', String((0.94 + warmShift * 0.14).toFixed(3)));
        page.style.setProperty('--fa-aurora-scale-b', String((0.94 + coolShift * 0.12).toFixed(3)));
        page.style.setProperty('--fa-beam-angle', `${(112 + Math.sin(scrollPhase * 0.55) * 48).toFixed(2)}deg`);

        parallaxLayers.forEach((layer) => {
          if (prefersReducedMotion) {
            layer.style.setProperty('--fa-parallax-y', '0px');
            return;
          }
          const rect = layer.getBoundingClientRect();
          const delta = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
          const strength = Number(layer.dataset.faParallax ?? 18);
          layer.style.setProperty('--fa-parallax-y', `${(clamp(delta, -1.2, 1.2) * strength).toFixed(2)}px`);
        });
      });
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#0d0e12' : '#f3f1ec';
  }, [theme]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  const toggleTheme = () => {
    setTheme((current) => {
      const next = current === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem('forgeagent-theme-v2', next);
      } catch {
        // The selected theme still applies for this visit.
      }
      return next;
    });
  };

  const changeTrace = (index: number) => {
    setTraceIndex(index);
    setEvidenceIndex(0);
  };

  const moveTrace = (event: ReactPointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    event.currentTarget.style.setProperty('--fa-pointer-x', `${(x * 3).toFixed(2)}px`);
    event.currentTarget.style.setProperty('--fa-pointer-y', `${(y * 3).toFixed(2)}px`);
  };

  const toggleSource = (index: number) => {
    setEnabledSources((current) => current.map((value, itemIndex) => itemIndex === index ? !value : value));
  };

  const copyEmbed = async () => {
    try {
      await navigator.clipboard?.writeText(EMBED_CODE);
    } catch {
      // The visible snippet remains available for manual selection.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div ref={pageRef} className="fa-landing" data-fa-theme={theme}>
      <ForgeLoader />
      <div className="fa-scroll-aurora" aria-hidden="true"><span /><span /><i /></div>
      <div className="fa-scroll-meter" aria-hidden="true"><span /></div>
      <a className="fa-skip-link" href="#fa-main">Skip to content</a>

      <header className="fa-nav-shell">
        <div className="fa-nav">
          <a className="fa-brand-link" href="#top" onClick={() => setMenuOpen(false)}><ForgeWordmark /></a>
          <nav className="fa-nav__links" aria-label="Primary navigation">
            <a href="#product">Product</a>
            <a href="#how-it-works">How it works</a>
            <a href="#open-source">Open source</a>
          </nav>
          <div className="fa-nav__actions">
            <button className="fa-icon-button" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
              <CarbonIcon name={theme === 'light' ? 'moon' : 'sun'} size={19} />
            </button>
            <Link className="fa-button fa-button--compact" to="/auth">Build an agent <CarbonIcon name="arrow-right" size={18} /></Link>
          </div>
          <button className="fa-menu-button" type="button" aria-expanded={menuOpen} aria-controls="fa-mobile-menu" onClick={() => setMenuOpen((open) => !open)}>
            <span className="fa-sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            <CarbonIcon name={menuOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
        {menuOpen && (
          <nav className="fa-mobile-menu" id="fa-mobile-menu" aria-label="Mobile navigation">
            <a href="#product" onClick={() => setMenuOpen(false)}>Product</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#open-source" onClick={() => setMenuOpen(false)}>Open source</a>
            <button type="button" onClick={toggleTheme}><CarbonIcon name={theme === 'light' ? 'moon' : 'sun'} /> {theme === 'light' ? 'Dark' : 'Light'} mode</button>
            <Link className="fa-button" to="/auth" onClick={() => setMenuOpen(false)}>Build an agent <CarbonIcon name="arrow-right" /></Link>
          </nav>
        )}
      </header>

      <main id="fa-main">
        <section className="fa-hero" id="top">
          <div className="fa-hero__ambient" aria-hidden="true"><span /><span /><span /></div>
          <div className="fa-container fa-hero__copy" data-fa-reveal>
            <div className="fa-eyebrow"><span>OPEN SOURCE</span><i /> SOURCE-GROUNDED AGENTS</div>
            <h1>Build agents that<br /><em>show their work.</em></h1>
            <div className="fa-hero__lower">
              <p>ForgeAgent turns your knowledge into an embeddable AI agent that retrieves evidence, writes a precise answer, and keeps every claim connected to its source.</p>
              <div className="fa-hero__buttons">
                <Link className="fa-button" to="/auth">Build an agent <CarbonIcon name="arrow-right" /></Link>
                <a className="fa-button fa-button--ghost" href={GITHUB_URL} target="_blank" rel="noreferrer"><GitHubLogo /> View on GitHub</a>
              </div>
            </div>
            <div className="fa-hero__meta" aria-label="Product attributes">
              <span><b>01</b> Your knowledge</span>
              <span><b>02</b> Visible evidence</span>
              <span><b>03</b> Deploy anywhere</span>
            </div>
          </div>

          <div className="fa-container fa-trace-wrap" id="product" data-fa-reveal data-fa-parallax="18">
            <div className="fa-trace" onPointerMove={moveTrace}>
              <div className="fa-trace__chrome">
                <div><span className="fa-status-dot" /> LIVE ANSWER TRACE</div>
                <span>INDEX / HEALTHY</span>
                <span>LATENCY / 842MS</span>
              </div>
              <div className="fa-trace__question">
                <span>QUESTION</span>
                <h2>{trace.question}</h2>
                <div className="fa-trace__tabs" role="tablist" aria-label="Example questions">
                  {traceCases.map((item, index) => (
                    <button key={item.short} type="button" role="tab" aria-selected={traceIndex === index} onClick={() => changeTrace(index)}>
                      <span>0{index + 1}</span>{item.short}
                    </button>
                  ))}
                </div>
              </div>

              <div className="fa-trace__body">
                <div className="fa-source-column">
                  <div className="fa-panel-heading"><span>SOURCES</span><b>03 CONNECTED</b></div>
                  <div className="fa-source-list">
                    {trace.sources.map((source, index) => (
                      <button key={source.id} type="button" className={evidenceIndex === index ? 'is-selected' : ''} aria-pressed={evidenceIndex === index} onClick={() => setEvidenceIndex(index)}>
                        <CarbonIcon name="document" size={18} />
                        <span><strong>{source.title}</strong><small>{source.meta}</small></span>
                        <b>{source.score}</b>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="fa-retrieval-column" aria-hidden="true">
                  <div className="fa-panel-heading"><span>RETRIEVAL</span><b>TOP-K / 3</b></div>
                  <div className="fa-retrieval-map">
                    <span className="fa-retrieval-map__origin" />
                    {trace.sources.map((source, index) => (
                      <i key={source.id} className={evidenceIndex === index ? 'is-selected' : ''}><b>{source.id}</b></i>
                    ))}
                    <span className="fa-retrieval-map__target"><CarbonIcon name="search" size={18} /></span>
                  </div>
                  <div className="fa-retrieval-score"><span>VECTOR MATCH</span><strong>{selectedEvidence.score}</strong></div>
                </div>

                <div className="fa-evidence-column">
                  <div className="fa-panel-heading"><span>EVIDENCE</span><b>SELECTED / {selectedEvidence.id}</b></div>
                  <article key={`${traceIndex}-${evidenceIndex}`}>
                    <span className="fa-evidence-corner">[{selectedEvidence.id}]</span>
                    <p>{selectedEvidence.excerpt}</p>
                    <footer><span>{selectedEvidence.meta}</span><strong>SCORE {selectedEvidence.score}</strong></footer>
                  </article>
                </div>

                <div className="fa-answer-column">
                  <div className="fa-panel-heading"><span>ANSWER</span><b>2 CITATIONS</b></div>
                  <article key={traceIndex}>
                    <span className="fa-answer-column__label">FORGEAGENT</span>
                    <p>
                      {trace.answer.map((part) => (
                        <span key={part.text}>{part.text}{part.citations.map((citation) => (
                          <button key={citation} type="button" className={selectedEvidence.id === citation ? 'is-active' : ''} onClick={() => setEvidenceIndex(trace.sources.findIndex((source) => source.id === citation))}>[{citation}]</button>
                        ))}</span>
                      ))}
                    </p>
                    <footer><span><CarbonIcon name="checkmark" size={15} /> GROUNDED</span><b>CONFIDENCE / 92%</b></footer>
                  </article>
                </div>
              </div>
              <div className="fa-trace__baseline" aria-hidden="true"><span>KNOWLEDGE</span><i /><span>RETRIEVAL</span><i /><span>EVIDENCE</span><i /><span>ANSWER</span><i /><span>CITATION</span></div>
            </div>
          </div>
        </section>

        <section className="fa-process" id="how-it-works">
          <div className="fa-container">
            <SectionLabel index="01">HOW FORGEAGENT WORKS</SectionLabel>
            <div className="fa-process__headline" data-fa-reveal data-fa-parallax="14">
              <h2>Five stages.<br />One visible chain of trust.</h2>
              <p>From raw document to deployed answer, every stage stays legible. The agent never loses the path back to what your source actually said.</p>
            </div>
            <ol className="fa-pipeline" data-fa-reveal data-fa-parallax="24">
              {pipeline.map((step, index) => (
                <li key={step.title}>
                  <div className="fa-pipeline__number">0{index + 1}</div>
                  <div className="fa-pipeline__icon"><CarbonIcon name={step.icon} size={25} /></div>
                  <h3>{step.title}</h3>
                  <p>{step.copy}</p>
                  <span>{step.meta}</span>
                </li>
              ))}
            </ol>
            <div className="fa-process__rail" aria-hidden="true"><span /><i /><i /><i /><i /><b /></div>
          </div>
        </section>

        <section className="fa-control" id="control">
          <div className="fa-container">
            <SectionLabel index="02">CONTROL + DEPLOYMENT</SectionLabel>
            <div className="fa-control__headline" data-fa-reveal data-fa-parallax="14">
              <h2>Configure the mind.<br />Ship the interface.</h2>
              <p>Knowledge, model behavior, embed code, and the final customer experience sit in one continuous system.</p>
            </div>

            <div className="fa-control-scene" data-fa-reveal data-fa-parallax="22">
              <section className="fa-config-panel" aria-label="Agent configuration preview">
                <header><span><CarbonIcon name="settings" size={18} /> AGENT CONFIG</span><b>DRAFT / 04</b></header>
                <div className="fa-config-panel__body">
                  <label className="fa-field-label">KNOWLEDGE SOURCES <span>{enabledSources.filter(Boolean).length} ACTIVE</span></label>
                  <div className="fa-source-toggles">
                    {['Product docs', 'Support policies', 'Public changelog'].map((source, index) => (
                      <button key={source} type="button" aria-pressed={enabledSources[index]} onClick={() => toggleSource(index)}>
                        <span><CarbonIcon name="document" size={17} />{source}</span><i>{enabledSources[index] ? 'ON' : 'OFF'}</i>
                      </button>
                    ))}
                  </div>
                  <label className="fa-field-label">MODEL ROUTING <span>FAILOVER READY</span></label>
                  <div className="fa-segmented" role="group" aria-label="Model routing">
                    {(['Auto', 'Gemini', 'Groq'] as const).map((item) => <button key={item} type="button" className={model === item ? 'is-active' : ''} aria-pressed={model === item} onClick={() => setModel(item)}>{item}</button>)}
                  </div>
                  <label className="fa-range-label" htmlFor="fa-grounding-range"><span>Grounding strictness</span><b>{strictness}%</b></label>
                  <input id="fa-grounding-range" type="range" min="40" max="100" value={strictness} style={{ '--fa-strictness': `${strictness}%` } as React.CSSProperties} onChange={(event) => setStrictness(Number(event.target.value))} />
                  <div className="fa-behavior-note"><CarbonIcon name="checkmark" size={16} /><span>Answer only when evidence clears the configured threshold.</span></div>
                </div>
              </section>

              <div className="fa-control-connector" aria-hidden="true"><span>CONFIGURED</span><i /></div>

              <section className="fa-code-panel" aria-label="Embed code preview">
                <header><span><CarbonIcon name="code" size={18} /> EMBED.HTML</span><button type="button" onClick={copyEmbed}><CarbonIcon name={copied ? 'checkmark' : 'copy'} size={17} />{copied ? 'Copied' : 'Copy'}</button></header>
                <pre><code><span>&lt;script</span>{'\n'}  <b>src</b>=<em>"https://cdn.forgeagent.in/widget.js"</em>{'\n'}  <b>data-agent</b>=<em>"support-v2"</em>{'\n'}<span>&gt;&lt;/script&gt;</span></code></pre>
                <footer><span>MODEL / {model.toUpperCase()}</span><b>READY TO DEPLOY</b></footer>
              </section>

              <div className="fa-control-connector" aria-hidden="true"><span>DEPLOYED</span><i /></div>

              <section className="fa-widget-preview" aria-label="Embedded agent preview">
                <div className="fa-widget-preview__browser"><i /><i /><i /><span>your-product.com/docs</span></div>
                <div className="fa-widget-preview__site"><span /><span /><span /></div>
                <article>
                  <header><ForgeWordmark /><span>ONLINE</span></header>
                  <div className="fa-widget-preview__message">How long do annual renewal refunds take?</div>
                  <div className="fa-widget-preview__reply">Eligible requests go directly to billing and are typically reviewed without escalation. <button type="button">[02]</button></div>
                  <footer><span>ASK A FOLLOW-UP</span><button type="button" aria-label="Send example message"><CarbonIcon name="arrow-right" size={17} /></button></footer>
                </article>
              </section>
            </div>
          </div>
        </section>

        <section className="fa-open-source" id="open-source">
          <div className="fa-container">
            <SectionLabel index="03">OPEN-SOURCE ARCHITECTURE</SectionLabel>
            <div className="fa-open-source__headline" data-fa-reveal data-fa-parallax="14">
              <h2>The stack is visible.<br />The control stays yours.</h2>
              <div><p>ForgeAgent is a real, inspectable retrieval system—not a black-box chat skin. Fork it, host it, connect your keys, and own the path from document to answer.</p><a className="fa-button fa-button--github" href={GITHUB_URL} target="_blank" rel="noreferrer"><GitHubLogo /> View repository <CarbonIcon name="arrow-up-right" size={18} /></a></div>
            </div>

            <div className="fa-architecture" data-fa-reveal data-fa-parallax="22">
              <div className="fa-repo-card">
                <header><GitHubLogo /><span>MayureshTardekar / <strong>ForgeAgent</strong></span><b>PUBLIC API</b></header>
                <div className="fa-repo-card__command"><span>$</span> git clone github.com/MayureshTardekar/ForgeAgent.git</div>
                <div className="fa-repo-card__tree">
                  <span>src/</span><b>React application + widget</b>
                  <span>supabase/</span><b>Edge functions + migrations</b>
                  <span>public/</span><b>Embeddable delivery layer</b>
                </div>
                <footer><span>REACT 18</span><span>TYPESCRIPT</span><span>VITE</span></footer>
              </div>

              <div className="fa-architecture__map">
                <div className="fa-stack-node fa-stack-node--client"><span>01 / CLIENT</span><h3>React + TypeScript</h3><p>Builder, dashboard, and embeddable widget.</p></div>
                <div className="fa-stack-node fa-stack-node--data"><span>02 / KNOWLEDGE</span><h3>Supabase + pgvector</h3><p>Auth, storage, RLS, semantic chunks, cosine retrieval.</p></div>
                <div className="fa-stack-node fa-stack-node--models"><span>03 / INTELLIGENCE</span><h3>Gemini + Groq</h3><p>Primary generation with automatic provider failover.</p></div>
                <div className="fa-stack-node fa-stack-node--delivery"><span>04 / DELIVERY</span><h3>Embeddable widget</h3><p>One script tag. Any framework. Your interface.</p></div>
                <svg viewBox="0 0 760 360" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M170 78H382V180H590" />
                  <path d="M170 282H382V180" />
                  <circle cx="382" cy="180" r="7" />
                </svg>
                <div className="fa-architecture__pulse" aria-hidden="true" />
              </div>
            </div>

            <div className="fa-open-source__facts" data-fa-reveal data-fa-parallax="10">
              <span><b>1536-D</b> VECTOR EMBEDDINGS</span>
              <span><b>RLS</b> TENANT ISOLATION</span>
              <span><b>2</b> MODEL PROVIDERS</span>
              <span><b>1 LINE</b> TO EMBED</span>
            </div>
          </div>
        </section>

        <section className="fa-final-cta">
          <div className="fa-final-cta__grid" aria-hidden="true" />
          <div className="fa-container" data-fa-reveal data-fa-parallax="20">
            <span className="fa-final-cta__index">04 / START BUILDING</span>
            <h2>Your knowledge already<br />knows the answer.</h2>
            <p>Make the source visible.</p>
            <div>
              <Link className="fa-button fa-button--light" to="/auth">Build an agent <CarbonIcon name="arrow-right" /></Link>
              <a className="fa-button fa-button--outline-light" href={GITHUB_URL} target="_blank" rel="noreferrer"><GitHubLogo /> View on GitHub</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="fa-footer">
        <div className="fa-container fa-footer__main">
          <ForgeWordmark />
          <div className="fa-footer__process"><span>KNOWLEDGE</span><i /> <span>RETRIEVAL</span><i /> <span>EVIDENCE</span><i /> <span>ANSWER</span><i /> <span>CITATION</span></div>
          <div className="fa-footer__links"><Link to="/auth">Sign in</Link><a href="#how-it-works">How it works</a><a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a></div>
        </div>
        <div className="fa-container fa-footer__legal"><span>© {new Date().getFullYear()} ForgeAgent</span><span>OPEN SOURCE / BUILT FOR GROUNDED ANSWERS</span><a href="#top">Back to top ↑</a></div>
      </footer>
    </div>
  );
}

export default Index;
