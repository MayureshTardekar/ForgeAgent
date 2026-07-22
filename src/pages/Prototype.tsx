/**
 * High-fidelity interactive prototype — design source of truth.
 * Route: /prototype
 * Mock data only. Material Web components + MD3 tokens.
 */
import { Brand } from '@/components/m3/Brand';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

type Screen =
  | 'auth'
  | 'home'
  | 'agents'
  | 'create'
  | 'builder'
  | 'knowledge'
  | 'test'
  | 'conversations'
  | 'handoffs'
  | 'analytics'
  | 'settings';

type AuthMode = 'signin' | 'signup';

const NAV: { id: Screen; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'agents', label: 'Agents', icon: 'smart_toy' },
  { id: 'knowledge', label: 'Knowledge', icon: 'menu_book' },
  { id: 'conversations', label: 'Conversations', icon: 'forum' },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
  { id: 'handoffs', label: 'Handoffs', icon: 'support_agent' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const MOCK_AGENTS = [
  { id: '1', name: 'Support v2', status: 'active' as const, sources: 12, conversations: 48 },
  { id: '2', name: 'Sales FAQ', status: 'inactive' as const, sources: 3, conversations: 9 },
];

const MOCK_SOURCES = [
  { id: 'a', name: 'billing-policy.md', status: 'ready' as const },
  { id: 'b', name: 'support-playbook.pdf', status: 'processing' as const },
  { id: 'c', name: 'pricing-faq.txt', status: 'failed' as const },
];

const MOCK_THREADS = [
  { id: 't1', agent: 'Support v2', preview: 'Can I get a refund after renewal?', when: '2h ago', messages: 4 },
  { id: 't2', agent: 'Support v2', preview: 'Where is EU data stored?', when: '1d ago', messages: 6 },
];

const ease = [0.2, 0, 0, 1] as const;

export default function Prototype() {
  const reduceMotion = useReducedMotion();
  const [screen, setScreen] = useState<Screen>('auth');
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createStep, setCreateStep] = useState(0);
  const [signedIn, setSignedIn] = useState(false);
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [testMessage, setTestMessage] = useState('');
  const [testLog, setTestLog] = useState<{ role: 'user' | 'agent'; text: string }[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [dark, setDark] = useState(false);

  const dialogEl = useMemo(() => ({ current: null as (HTMLElement & { open: boolean }) | null }), []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    return () => document.documentElement.classList.remove('dark');
  }, [dark]);

  useEffect(() => {
    if (dialogEl.current) dialogEl.current.open = createOpen;
  }, [createOpen, dialogEl]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const go = (next: Screen) => {
    setScreen(next);
    setDrawerOpen(false);
    if (next !== 'create') setCreateOpen(false);
  };

  const signIn = () => {
    setSignedIn(true);
    go('home');
    showToast('Signed in — welcome to the prototype');
  };

  const openCreate = () => {
    setCreateStep(0);
    setCreateOpen(true);
    setScreen('create');
  };

  const finishCreate = () => {
    setCreateOpen(false);
    go('knowledge');
    showToast('Agent created — add knowledge next');
  };

  const sendTest = () => {
    if (!testMessage.trim()) return;
    const q = testMessage.trim();
    setTestLog((log) => [
      ...log,
      { role: 'user', text: q },
      {
        role: 'agent',
        text: 'Annual renewals can be refunded within 14 days when eligible. [billing-policy.md §4.2]',
      },
    ]);
    setTestMessage('');
  };

  const shell = signedIn && screen !== 'auth';

  const pageMotion = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -6 },
        transition: { duration: 0.28, ease },
      };

  return (
    <div className="md-app md-shell" data-prototype="true">
      {/* Prototype chrome */}
      <div
        className="flex items-center justify-between gap-3 border-b px-4 py-2"
        style={{
          background: 'var(--md-sys-color-inverse-surface)',
          color: 'var(--md-sys-color-inverse-on-surface)',
        }}
      >
        <div className="md-typescale-label-medium flex flex-wrap items-center gap-2">
          <span>ForgeAgent · High-fidelity prototype</span>
          <span style={{ opacity: 0.7 }}>MD3 · mock data · not production</span>
        </div>
        <div className="flex items-center gap-2">
          <md-text-button onClick={() => setDark((v) => !v)} style={{ color: 'inherit' }}>
            {dark ? 'Light' : 'Dark'}
          </md-text-button>
          <md-text-button href="/" style={{ color: 'inherit' }}>
            Exit
          </md-text-button>
        </div>
      </div>

      {!shell ? (
        <AuthScreen
          mode={authMode}
          setMode={setAuthMode}
          onSubmit={signIn}
          pageMotion={pageMotion}
        />
      ) : (
        <>
          <div className="hidden lg:block">
            <PrototypeDrawer
              screen={screen}
              onNavigate={go}
              onCreate={openCreate}
              collapsed={false}
            />
          </div>

          <AnimatePresence>
            {drawerOpen && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <motion.button
                  type="button"
                  className="md-scrim absolute inset-0"
                  aria-label="Close navigation"
                  onClick={() => setDrawerOpen(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
                <motion.div
                  className="absolute inset-y-0 left-0"
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.24, ease }}
                >
                  <PrototypeDrawer
                    screen={screen}
                    onNavigate={go}
                    onCreate={openCreate}
                    collapsed={false}
                    mobile
                    onClose={() => setDrawerOpen(false)}
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          <div className="md-shell__main md-shell__main--expanded">
            <header className="md-topbar">
              <md-icon-button className="lg:hidden" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
                <md-icon>menu</md-icon>
              </md-icon-button>
              <h1 className="md-topbar__title">
                {NAV.find((n) => n.id === screen)?.label
                  ?? (screen === 'builder' ? 'Builder'
                    : screen === 'test' ? 'Test'
                      : screen === 'create' ? 'Create agent'
                        : 'Workspace')}
              </h1>
              <div className="md-topbar__search">
                <md-icon className="md-topbar__search-icon">search</md-icon>
                <input aria-label="Search prototype" placeholder="Search (prototype)" readOnly />
              </div>
              <md-icon-button aria-label="Toggle theme" onClick={() => setDark((v) => !v)}>
                <md-icon>{dark ? 'light_mode' : 'dark_mode'}</md-icon>
              </md-icon-button>
            </header>

            <main className="md-content">
              <AnimatePresence mode="wait">
                <motion.div key={screen} {...pageMotion}>
                  {screen === 'home' && (
                    <HomeScreen
                      onCreate={openCreate}
                      onAgents={() => go('agents')}
                      onHandoffs={() => go('handoffs')}
                      onKnowledge={() => go('knowledge')}
                    />
                  )}
                  {screen === 'agents' && (
                    <AgentsScreen
                      onCreate={openCreate}
                      onOpen={() => go('builder')}
                    />
                  )}
                  {screen === 'builder' && (
                    <BuilderScreen
                      onTest={() => go('test')}
                      onKnowledge={() => go('knowledge')}
                      onBack={() => go('agents')}
                    />
                  )}
                  {screen === 'knowledge' && (
                    <KnowledgeScreen onTest={() => go('test')} onBuilder={() => go('builder')} />
                  )}
                  {screen === 'test' && (
                    <TestScreen
                      log={testLog}
                      message={testMessage}
                      setMessage={setTestMessage}
                      onSend={sendTest}
                      onEmbed={() => {
                        showToast('Embed code copied (prototype)');
                        go('builder');
                      }}
                    />
                  )}
                  {screen === 'conversations' && (
                    <ConversationsScreen
                      selected={selectedThread}
                      onSelect={setSelectedThread}
                    />
                  )}
                  {screen === 'handoffs' && (
                    <HandoffsScreen onToast={showToast} />
                  )}
                  {screen === 'analytics' && <AnalyticsScreen />}
                  {screen === 'settings' && <SettingsScreen onToast={showToast} />}
                  {screen === 'create' && !createOpen && (
                    <HomeScreen onCreate={openCreate} onAgents={() => go('agents')} onHandoffs={() => go('handoffs')} onKnowledge={() => go('knowledge')} />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>

          <div className="md-fab-slot">
            <md-fab label="New agent" variant="primary" onClick={openCreate} aria-label="Create agent">
              <md-icon slot="icon">add</md-icon>
            </md-fab>
          </div>
        </>
      )}

      {/* Create agent dialog */}
      <md-dialog
        ref={(el) => {
          dialogEl.current = el as HTMLElement & { open: boolean };
        }}
      >
        <div slot="headline">Create agent</div>
        <div slot="content" className="grid gap-4" style={{ minWidth: 'min(100%, 28rem)' }}>
          <md-linear-progress value={(createStep + 1) / 4} />
          <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Step {createStep + 1} of 4 — {['Template', 'Details', 'Personality', 'Review'][createStep]}
          </p>
          {createStep === 0 && (
            <div className="grid gap-2">
              {['Support', 'Sales', 'FAQ'].map((t) => (
                <md-filled-tonal-button key={t} onClick={() => setCreateStep(1)}>
                  {t} template
                </md-filled-tonal-button>
              ))}
            </div>
          )}
          {createStep === 1 && (
            <div className="grid gap-3">
              <md-filled-text-field label="Agent name" value="My Support agent" />
              <md-filled-text-field label="Welcome message" type="textarea" rows={2} value="Hi — how can I help?" />
            </div>
          )}
          {createStep === 2 && (
            <div className="grid gap-2">
              {['Professional', 'Friendly', 'Concise'].map((p) => (
                <md-filter-chip key={p} label={p} />
              ))}
              <md-chip-set>
                {['Professional', 'Friendly', 'Concise'].map((p) => (
                  <md-filter-chip key={p} label={p} />
                ))}
              </md-chip-set>
            </div>
          )}
          {createStep === 3 && (
            <div className="md-card md-card__body">
              <p className="md-typescale-body-large m-0">Support template · Professional · Ready to create.</p>
            </div>
          )}
        </div>
        <div slot="actions">
          <md-text-button onClick={() => { setCreateOpen(false); if (screen === 'create') go('home'); }}>
            Cancel
          </md-text-button>
          {createStep > 0 && (
            <md-outlined-button onClick={() => setCreateStep((s) => Math.max(0, s - 1))}>Back</md-outlined-button>
          )}
          {createStep < 3 ? (
            <md-filled-button onClick={() => setCreateStep((s) => s + 1)}>Next</md-filled-button>
          ) : (
            <md-filled-button onClick={finishCreate}>Create agent</md-filled-button>
          )}
        </div>
      </md-dialog>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="md-typescale-body-medium fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-full px-5 py-3"
            style={{
              background: 'var(--md-sys-color-inverse-surface)',
              color: 'var(--md-sys-color-inverse-on-surface)',
              boxShadow: '0 4px 8px rgba(0,0,0,.2)',
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flow map footer for stakeholders */}
      {shell && (
        <div
          className="md-typescale-label-small fixed bottom-0 left-0 right-0 z-20 flex gap-2 overflow-x-auto border-t px-3 py-2 lg:left-[22.5rem]"
          style={{
            background: 'var(--md-sys-color-surface-container)',
            color: 'var(--md-sys-color-on-surface-variant)',
          }}
        >
          <span className="shrink-0 opacity-70">Jump:</span>
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              className="shrink-0 underline-offset-2 hover:underline"
              style={{ color: screen === n.id ? 'var(--md-sys-color-primary)' : 'inherit' }}
              onClick={() => go(n.id)}
            >
              {n.label}
            </button>
          ))}
          <button type="button" className="shrink-0" onClick={openCreate}>Create</button>
          <button type="button" className="shrink-0" onClick={() => go('builder')}>Builder</button>
          <button type="button" className="shrink-0" onClick={() => go('test')}>Test</button>
        </div>
      )}
    </div>
  );
}

function PrototypeDrawer({
  screen,
  onNavigate,
  onCreate,
  mobile,
  onClose,
}: {
  screen: Screen;
  onNavigate: (s: Screen) => void;
  onCreate: () => void;
  collapsed?: boolean;
  mobile?: boolean;
  onClose?: () => void;
}) {
  return (
    <aside className={`md-nav ${mobile ? 'md-nav--modal' : 'md-nav--standard'}`}>
      <div className="md-nav__header">
        <Brand to={null} meta="Prototype workspace" />
      </div>
      <nav className="md-nav__section">
        <p className="md-nav__label">Workspace</p>
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`md-nav-item ${screen === item.id || (item.id === 'agents' && ['builder', 'test', 'create'].includes(screen)) ? 'is-active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <md-icon>{item.icon}</md-icon>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="md-nav__footer">
        <md-filled-button style={{ width: '100%' }} onClick={onCreate}>
          <md-icon slot="icon">add</md-icon>
          New agent
        </md-filled-button>
        {mobile && (
          <md-text-button style={{ width: '100%' }} onClick={onClose}>
            <md-icon slot="icon">close</md-icon>
            Close
          </md-text-button>
        )}
      </div>
    </aside>
  );
}

function AuthScreen({
  mode,
  setMode,
  onSubmit,
  pageMotion,
}: {
  mode: AuthMode;
  setMode: (m: AuthMode) => void;
  onSubmit: () => void;
  pageMotion: object;
}) {
  return (
    <motion.div className="md-auth" {...pageMotion}>
      <div className="md-auth-grid">
        <section className="md-auth-brand">
          <div className="md-auth-brand-inner">
            <Brand to="/" markVariant="on-primary" meta="Source-grounded agents" />
            <div className="my-auto py-10">
              <h1 className="md-typescale-display-small" style={{ color: '#fff8f6' }}>
                Build agents that show their work.
              </h1>
              <p className="md-typescale-body-large mt-4 max-w-md opacity-90" style={{ color: '#fff8f6' }}>
                Prototype of the deploy loop: create → ground → test → embed.
              </p>
              <figure className="md-auth-art">
                <img src="/auth-brand-illustration.png" alt="" width={1600} height={1000} />
                <figcaption className="md-auth-art-caption">
                  <span>Interactive prototype</span>
                  <span>MD3 · Material Web</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>
        <section className="md-auth-panel">
          <div className="md-auth-form">
            <p className="md-typescale-label-medium m-0" style={{ color: 'var(--md-sys-color-primary)' }}>
              Prototype auth
            </p>
            <h2 className="md-typescale-headline-small m-0">
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </h2>
            <md-tabs>
              <md-primary-tab
                {...(mode === 'signin' ? { active: true } : {})}
                onClick={() => setMode('signin')}
              >
                Sign in
              </md-primary-tab>
              <md-primary-tab
                {...(mode === 'signup' ? { active: true } : {})}
                onClick={() => setMode('signup')}
              >
                Create account
              </md-primary-tab>
            </md-tabs>
            <md-outlined-button type="button" onClick={onSubmit}>
              Continue with Google
            </md-outlined-button>
            <md-divider />
            <md-filled-text-field label="Email" type="email" value="you@company.com" />
            <md-filled-text-field label="Password" type="password" value="password" />
            <md-filled-button type="button" onClick={onSubmit}>
              {mode === 'signin' ? 'Sign in' : 'Create workspace'}
              <md-icon slot="icon">arrow_forward</md-icon>
            </md-filled-button>
            <p className="md-typescale-body-small m-0 text-center" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Mock auth — no network call in prototype
            </p>
          </div>
        </section>
      </div>
    </motion.div>
  );
}

function HomeScreen({
  onCreate,
  onAgents,
  onHandoffs,
  onKnowledge,
}: {
  onCreate: () => void;
  onAgents: () => void;
  onHandoffs: () => void;
  onKnowledge: () => void;
}) {
  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Home</p>
          <h1 className="md-typescale-headline-small m-0">What needs attention?</h1>
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Operate agents and clear blockers before you publish.
          </p>
        </div>
        <div className="md-page-header__actions">
          <md-filled-button onClick={onCreate}>
            <md-icon slot="icon">add</md-icon>
            Create agent
          </md-filled-button>
        </div>
      </header>

      <section className="md-metric-grid">
        {[
          { label: 'Active agents', value: '1/2', meta: '1 inactive' },
          { label: 'Conversations', value: '57', meta: 'All time' },
          { label: 'Knowledge', value: '15', meta: '3 processing' },
          { label: 'Handoffs', value: '2', meta: 'Needs review' },
        ].map((m) => (
          <article key={m.label} className="md-metric">
            <p className="md-metric__value">{m.value}</p>
            <p className="md-metric__label">{m.label}</p>
            <p className="md-metric__meta">{m.meta}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="md-card">
          <div className="md-card__header">
            <h2 className="md-typescale-title-medium m-0">Attention</h2>
          </div>
          <div className="md-list">
            <button type="button" className="md-list-item" onClick={onHandoffs}>
              <span className="md-list-item__icon md-list-item__icon--danger"><md-icon>support_agent</md-icon></span>
              <span>
                <span className="md-list-item__title">2 handoffs waiting</span>
                <span className="md-list-item__support block">Visitors need a human</span>
              </span>
              <md-icon>chevron_right</md-icon>
            </button>
            <button type="button" className="md-list-item" onClick={onKnowledge}>
              <span className="md-list-item__icon md-list-item__icon--warning"><md-icon>warning</md-icon></span>
              <span>
                <span className="md-list-item__title">1 source failed</span>
                <span className="md-list-item__support block">pricing-faq.txt</span>
              </span>
              <md-icon>chevron_right</md-icon>
            </button>
          </div>
        </section>
        <section className="md-card">
          <div className="md-card__body md-stack">
            <h2 className="md-typescale-title-medium m-0">Suggested next action</h2>
            <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Ground Support v2 with a ready policy doc, then run a test question.
            </p>
            <md-filled-tonal-button onClick={onKnowledge}>Add knowledge</md-filled-tonal-button>
          </div>
        </section>
      </div>

      <section className="md-stack">
        <div className="flex items-center justify-between">
          <h2 className="md-typescale-title-large m-0">Agents</h2>
          <md-text-button onClick={onAgents}>View all</md-text-button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {MOCK_AGENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              className="md-card md-card__body text-left"
              onClick={onAgents}
            >
              <p className="md-typescale-title-medium m-0">{a.name}</p>
              <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                {a.sources} sources · {a.conversations} conversations
              </p>
              <span className={`md-chip mt-3 ${a.status === 'active' ? 'md-chip--success' : ''}`}>
                {a.status}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function AgentsScreen({ onCreate, onOpen }: { onCreate: () => void; onOpen: () => void }) {
  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Agents</p>
          <h1 className="md-typescale-headline-small m-0">Your agents</h1>
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Configure, ground, test, and embed.
          </p>
        </div>
        <md-filled-button onClick={onCreate}><md-icon slot="icon">add</md-icon>Create agent</md-filled-button>
      </header>
      <div className="grid gap-3">
        {MOCK_AGENTS.map((a) => (
          <div key={a.id} className="md-card md-card__body flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="md-typescale-title-medium m-0">{a.name}</p>
              <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                {a.sources} sources · {a.status}
              </p>
            </div>
            <div className="flex gap-2">
              <md-outlined-button onClick={onOpen}>Configure</md-outlined-button>
              <md-filled-tonal-button onClick={onOpen}>Open</md-filled-tonal-button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BuilderScreen({ onTest, onKnowledge, onBack }: { onTest: () => void; onKnowledge: () => void; onBack: () => void }) {
  const [tab, setTab] = useState(0);
  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Builder</p>
          <h1 className="md-typescale-headline-small m-0">Support v2</h1>
        </div>
        <div className="md-page-header__actions">
          <md-outlined-button onClick={onBack}><md-icon slot="icon">arrow_back</md-icon>Agents</md-outlined-button>
          <md-outlined-button onClick={onKnowledge}>Knowledge</md-outlined-button>
          <md-filled-button onClick={onTest}><md-icon slot="icon">science</md-icon>Test</md-filled-button>
        </div>
      </header>
      <md-tabs>
        {['Overview', 'Configuration', 'Actions', 'Security'].map((label, i) => (
          <md-primary-tab key={label} {...(tab === i ? { active: true } : {})} onClick={() => setTab(i)}>
            {label}
          </md-primary-tab>
        ))}
      </md-tabs>
      <section className="md-card md-card__body md-stack">
        {tab === 0 && (
          <>
            <p className="md-typescale-body-large m-0">Embed ready when knowledge is green.</p>
            <md-filled-text-field
              label="Embed snippet"
              type="textarea"
              rows={3}
              value={'<script src="https://cdn.forgeagent.in/widget.js" data-agent="support-v2"></script>'}
              readonly
            />
            <md-filled-tonal-button onClick={onTest}>Open test preview</md-filled-tonal-button>
          </>
        )}
        {tab === 1 && (
          <>
            <md-filled-text-field label="Welcome message" value="Hi — how can I help?" />
            <md-filled-text-field label="Instructions" type="textarea" rows={4} value="Answer only from indexed sources. Cite files." />
            <md-filled-button>Save configuration</md-filled-button>
          </>
        )}
        {tab === 2 && <p className="md-typescale-body-large m-0">Actions (webhooks, tools) — prototype placeholder.</p>}
        {tab === 3 && <p className="md-typescale-body-large m-0">Domain allowlist — prototype placeholder.</p>}
      </section>
    </div>
  );
}

function KnowledgeScreen({ onTest, onBuilder }: { onTest: () => void; onBuilder: () => void }) {
  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Knowledge</p>
          <h1 className="md-typescale-headline-small m-0">Ground Support v2</h1>
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Sources must be Ready before you trust production answers.
          </p>
        </div>
        <div className="md-page-header__actions">
          <md-outlined-button onClick={onBuilder}>Builder</md-outlined-button>
          <md-filled-button onClick={onTest}>Test agent</md-filled-button>
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="md-card md-card__body md-stack">
          <h2 className="md-typescale-title-medium m-0">Upload</h2>
          <div
            className="grid place-items-center rounded-2xl p-8 text-center"
            style={{ background: 'var(--md-sys-color-surface-container-high)' }}
          >
            <md-icon style={{ fontSize: 36 }}>upload_file</md-icon>
            <p className="md-typescale-body-large m-0 mt-2">Drop PDF, Markdown, or text</p>
            <md-filled-tonal-button className="mt-3">Choose file</md-filled-tonal-button>
          </div>
          <md-filled-text-field label="Or import URL" value="https://example.com/docs" />
          <md-outlined-button>Import URL</md-outlined-button>
        </section>
        <section className="md-card">
          <div className="md-card__header">
            <h2 className="md-typescale-title-medium m-0">Sources</h2>
          </div>
          <div className="md-list">
            {MOCK_SOURCES.map((s) => (
              <div key={s.id} className="md-list-item">
                <span className="md-list-item__icon"><md-icon>description</md-icon></span>
                <span>
                  <span className="md-list-item__title">{s.name}</span>
                  <span className="md-list-item__support block capitalize">{s.status}</span>
                </span>
                <span
                  className={`md-chip ${
                    s.status === 'ready' ? 'md-chip--success' : s.status === 'failed' ? 'md-chip--error' : 'md-chip--warning'
                  }`}
                >
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function TestScreen({
  log,
  message,
  setMessage,
  onSend,
  onEmbed,
}: {
  log: { role: 'user' | 'agent'; text: string }[];
  message: string;
  setMessage: (v: string) => void;
  onSend: () => void;
  onEmbed: () => void;
}) {
  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Test</p>
          <h1 className="md-typescale-headline-small m-0">Preview the visitor experience</h1>
        </div>
        <md-filled-button onClick={onEmbed}>
          <md-icon slot="icon">code</md-icon>
          Copy embed
        </md-filled-button>
      </header>
      <div
        className="grid min-h-[28rem] grid-rows-[1fr_auto] rounded-3xl p-4"
        style={{ background: 'var(--md-sys-color-surface-container-low)' }}
      >
        <div className="space-y-3 overflow-auto p-2">
          {log.length === 0 && (
            <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Ask a refund or policy question to simulate a grounded reply.
            </p>
          )}
          {log.map((m, i) => (
            <div
              key={i}
              className="max-w-[85%] rounded-2xl px-4 py-3 md-typescale-body-large"
              style={{
                marginLeft: m.role === 'user' ? 'auto' : 0,
                background: m.role === 'user'
                  ? 'var(--md-sys-color-primary)'
                  : 'var(--md-sys-color-surface-container-highest)',
                color: m.role === 'user'
                  ? 'var(--md-sys-color-on-primary)'
                  : 'var(--md-sys-color-on-surface)',
              }}
            >
              {m.text}
            </div>
          ))}
        </div>
        <div className="flex items-end gap-2 pt-3">
          <md-filled-text-field
            label="Message"
            style={{ flex: 1 }}
            value={message}
            onInput={(e) => setMessage((e.target as HTMLInputElement).value)}
          />
          <md-filled-icon-button onClick={onSend} aria-label="Send">
            <md-icon>send</md-icon>
          </md-filled-icon-button>
        </div>
      </div>
    </div>
  );
}

function ConversationsScreen({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  if (selected) {
    const thread = MOCK_THREADS.find((t) => t.id === selected)!;
    return (
      <div className="md-stack-lg pb-16">
        <md-text-button onClick={() => onSelect(null)}>
          <md-icon slot="icon">arrow_back</md-icon>
          All conversations
        </md-text-button>
        <section className="md-card md-card__body md-stack">
          <h1 className="md-typescale-title-large m-0">{thread.agent}</h1>
          <p className="md-typescale-body-large m-0">{thread.preview}</p>
          <div className="space-y-2">
            <div className="rounded-2xl px-4 py-3" style={{ background: 'var(--md-sys-color-primary)', color: 'var(--md-sys-color-on-primary)' }}>
              {thread.preview}
            </div>
            <div className="rounded-2xl px-4 py-3" style={{ background: 'var(--md-sys-color-surface-container-highest)' }}>
              Based on billing-policy.md, refunds are available within 14 days of annual renewal when eligible.
            </div>
          </div>
          <md-outlined-button>Export JSON</md-outlined-button>
        </section>
      </div>
    );
  }

  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Conversations</p>
          <h1 className="md-typescale-headline-small m-0">Visitor threads</h1>
        </div>
      </header>
      <section className="md-card">
        <div className="md-list">
          {MOCK_THREADS.map((t) => (
            <button key={t.id} type="button" className="md-list-item" onClick={() => onSelect(t.id)}>
              <span className="md-list-item__icon"><md-icon>chat</md-icon></span>
              <span>
                <span className="md-list-item__title">{t.agent}</span>
                <span className="md-list-item__support block">{t.preview}</span>
              </span>
              <span className="md-typescale-label-medium">{t.when}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function HandoffsScreen({ onToast }: { onToast: (m: string) => void }) {
  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Handoffs</p>
          <h1 className="md-typescale-headline-small m-0">Needs a human</h1>
        </div>
      </header>
      <md-tabs>
        <md-primary-tab active>Pending</md-primary-tab>
        <md-primary-tab>Active</md-primary-tab>
        <md-primary-tab>Resolved</md-primary-tab>
      </md-tabs>
      <article className="md-card md-card__body md-stack">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="md-typescale-title-medium m-0">Support v2</p>
            <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Visitor asked for exception outside policy.
            </p>
          </div>
          <span className="md-chip md-chip--error">pending</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <md-outlined-button onClick={() => onToast('Opened conversation (prototype)')}>View</md-outlined-button>
          <md-filled-button onClick={() => onToast('Taken over (prototype)')}>Take over</md-filled-button>
        </div>
      </article>
    </div>
  );
}

function AnalyticsScreen() {
  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Analytics</p>
          <h1 className="md-typescale-headline-small m-0">Usage signals</h1>
        </div>
      </header>
      <div className="flex flex-wrap gap-2">
        {['7 days', '30 days', '90 days', 'All'].map((d, i) => (
          <md-filter-chip key={d} label={d} selected={i === 0 || undefined} />
        ))}
      </div>
      <section className="md-metric-grid">
        {[
          ['Conversations', '57'],
          ['Messages', '214'],
          ['Handoff rate', '3.5%'],
          ['Sources ready', '12'],
        ].map(([label, value]) => (
          <article key={label} className="md-metric">
            <p className="md-metric__value">{value}</p>
            <p className="md-metric__label">{label}</p>
          </article>
        ))}
      </section>
      <section className="md-card md-card__body">
        <p className="md-typescale-title-medium m-0">Conversations over time</p>
        <p className="md-typescale-body-medium mt-2" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          Chart placeholder in prototype — production binds Recharts to live analytics hooks.
        </p>
        <div
          className="mt-4 flex h-40 items-end gap-2 rounded-2xl p-4"
          style={{ background: 'var(--md-sys-color-surface-container-high)' }}
        >
          {[40, 65, 50, 80, 55, 90, 70].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-lg"
              style={{ height: `${h}%`, background: 'var(--md-sys-color-primary)' }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function SettingsScreen({ onToast }: { onToast: (m: string) => void }) {
  return (
    <div className="md-stack-lg pb-16">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Settings</p>
          <h1 className="md-typescale-headline-small m-0">Workspace</h1>
        </div>
      </header>
      <section className="md-card md-card__body md-stack">
        <h2 className="md-typescale-title-medium m-0">Profile</h2>
        <md-filled-text-field label="Display name" value="Prototype User" />
        <md-filled-button onClick={() => onToast('Saved (prototype)')}>Save</md-filled-button>
      </section>
      <section className="md-card md-card__body md-stack">
        <h2 className="md-typescale-title-medium m-0">Appearance</h2>
        <label className="flex items-center justify-between gap-3">
          <span className="md-typescale-body-large">Email product tips</span>
          <md-switch selected />
        </label>
      </section>
      <p className="md-typescale-body-medium">
        Production settings bind to existing profile / keys / webhooks hooks — see live app after prototype sign-off.
      </p>
      <Link to="/auth" className="md-typescale-label-large" style={{ color: 'var(--md-sys-color-primary)' }}>
        Open production auth →
      </Link>
    </div>
  );
}
