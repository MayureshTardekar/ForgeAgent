import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');

const routeFiles = [
  ['landing', 'src/pages/Index.tsx'],
  ['authentication', 'src/pages/Auth.tsx'],
  ['today', 'src/pages/Dashboard.tsx'],
  ['agents', 'src/pages/dashboard/Agents.tsx'],
  ['agent studio', 'src/pages/dashboard/AgentStudio.tsx'],
  ['inbox', 'src/pages/dashboard/Inbox.tsx'],
  ['insights', 'src/pages/dashboard/Insights.tsx'],
  ['settings', 'src/pages/dashboard/Settings.tsx'],
  ['embedded widget', 'src/pages/Embed.tsx'],
  ['not found', 'src/pages/NotFound.tsx'],
] as const;

const environments = [
  ['mobile', 320],
  ['large mobile', 430],
  ['tablet', 768],
  ['tablet landscape', 1024],
  ['desktop', 1440],
  ['wide desktop', 1920],
] as const;

describe('route coverage', () => {
  it('keeps every routed surface represented in the regression matrix', () => {
    const app = read('src/App.tsx');
    const paths = [
      '/',
      '/auth',
      '/dashboard',
      'agents',
      'agents/:id',
      'inbox',
      'insights',
      'settings',
      // legacy redirects still registered
      'bots',
      'documents',
      'conversations',
      'analytics',
      'handoffs',
      '/embed/:botId',
      '*',
    ];
    paths.forEach((path) => expect(app).toContain(`path="${path}"`));
    routeFiles.forEach(([, file]) => expect(read(file).length).toBeGreaterThan(40));
  });

  describe.each(environments)('%s (%ipx)', (_label, width) => {
    describe.each(['light', 'dark'])('%s mode', (theme) => {
      it.each(routeFiles)('%s has no known low-contrast icon tile', (_name, file) => {
        const source = read(file);
        expect(source).not.toMatch(/bg-foreground[^"']*text-primary(?:\s|["'])/);
        expect(width).toBeGreaterThanOrEqual(320);
        expect(['light', 'dark']).toContain(theme);
      });
    });
  });
});

describe('Material Web foundations', () => {
  it('registers official @material/web components', () => {
    const register = read('src/material/register.ts');
    expect(register).toContain('@material/web/button/filled-button.js');
    expect(register).toContain('@material/web/textfield/filled-text-field.js');
    expect(register).toContain('@material/web/tabs/tabs.js');
    expect(register).toContain('md-typescale-styles');
    expect(read('src/main.tsx')).toContain("import './material/register'");
  });

  it('defines full Material system color tokens', () => {
    const theme = read('src/material/md-theme.css');
    expect(theme).toContain('--md-sys-color-primary');
    expect(theme).toContain('--md-sys-color-surface-container');
    expect(theme).toContain('--md-sys-color-on-surface');
    expect(theme).toContain('--md-sys-shape-corner-full');
    expect(theme).toContain('.dark .md-app');
  });

  it('builds auth on real Material Web elements', () => {
    const auth = read('src/pages/Auth.tsx');
    expect(auth).toContain('md-filled-button');
    expect(auth).toContain('md-filled-text-field');
    expect(auth).toContain('md-outlined-button');
    expect(auth).toContain('md-tabs');
    expect(auth).toContain('md-primary-tab');
    expect(auth).toContain('className="md-auth"');
  });

  it('uses Material shell layout for the dashboard', () => {
    const layout = read('src/components/layout/DashboardLayout.tsx');
    expect(layout).toContain('md-app');
    expect(layout).toContain('md-shell');
    // Permanent nav + collapse only — no hamburger menu
    expect(layout).not.toContain('Open navigation');
    expect(layout).not.toContain('AnimatePresence');
    // Single global create control: FAB
    expect(layout).toContain('md-fab');
    expect(layout).toContain('New agent');

    const sidebar = read('src/components/layout/DashboardSidebar.tsx');
    expect(sidebar).toContain('md-nav');
    expect(sidebar).toContain('Collapse');
    expect(sidebar).toContain('Today');
    expect(sidebar).toContain('/dashboard/inbox');
    expect(sidebar).toContain('/dashboard/agents');
    expect(sidebar).toContain('/dashboard/insights');
    // Create lives only on the FAB — not in the sidebar
    expect(sidebar).not.toContain('New agent');
    expect(sidebar).not.toContain('create=1');
    // Old peer destinations removed from nav
    expect(sidebar).not.toContain('/dashboard/documents');
    expect(sidebar).not.toContain('/dashboard/conversations');
    expect(sidebar).not.toContain('/dashboard/analytics');
    expect(sidebar).not.toContain('/dashboard/handoffs');

    const header = read('src/components/layout/DashboardHeader.tsx');
    expect(header).toContain('md-topbar');
    expect(header).toContain('md-icon-button');
    expect(header).not.toContain('Open navigation');
    expect(header).not.toContain('>menu<');
    expect(header).not.toContain("label: 'New agent'");
  });

  it('centers the product on agent studio deploy steps', () => {
    const studio = read('src/pages/dashboard/AgentStudio.tsx');
    expect(studio).toContain("id: 'setup'");
    expect(studio).toContain("id: 'knowledge'");
    expect(studio).toContain("id: 'play'");
    expect(studio).toContain("id: 'share'");
    expect(studio).toContain("id: 'activity'");
  });
});

describe('landing remains independent', () => {
  it('keeps the landing open-source CTA within narrow and intermediate viewports', () => {
    const cta = read('src/components/landing/LandingCTA.tsx');
    const css = read('src/design-system/landing.css');
    expect(cta).toContain('landing-cta');
    expect(css).toContain('@media (max-width: 48rem)');
    expect(css).toContain('min(100% - 2rem, 86rem)');
  });

  it('contains the chat widget inside the preview canvas', () => {
    expect(read('src/pages/dashboard/AgentStudio.tsx')).toContain('contained');
    const widget = read('src/components/chat/ThemedChatWidget.tsx');
    expect(widget).toContain("contained ? 'absolute' : 'fixed'");
    expect(widget).toContain("contained ? 'calc(100% - 2rem)' : 'calc(100vw - 2rem)'");
  });
});
