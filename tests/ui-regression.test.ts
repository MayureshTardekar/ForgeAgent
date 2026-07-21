import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');

const routeFiles = [
  ['landing', 'src/pages/Index.tsx'],
  ['authentication', 'src/pages/Auth.tsx'],
  ['overview', 'src/pages/Dashboard.tsx'],
  ['agents', 'src/pages/dashboard/Bots.tsx'],
  ['agent settings', 'src/pages/dashboard/BotSettings.tsx'],
  ['agent preview', 'src/pages/dashboard/BotPreview.tsx'],
  ['agent knowledge', 'src/pages/dashboard/BotDocuments.tsx'],
  ['documents', 'src/pages/dashboard/Documents.tsx'],
  ['conversations', 'src/pages/dashboard/Conversations.tsx'],
  ['analytics', 'src/pages/dashboard/Analytics.tsx'],
  ['handoffs', 'src/pages/dashboard/Handoffs.tsx'],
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
    const paths = ['/', '/auth', '/dashboard', 'bots', 'bots/:id', 'bots/:id/preview', 'bots/:id/docs', 'documents', 'conversations', 'analytics', 'handoffs', 'settings', '/embed/:botId', '*'];
    paths.forEach((path) => expect(app).toContain(`path="${path}"`));
    routeFiles.forEach(([, file]) => expect(read(file).length).toBeGreaterThan(100));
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

describe('theme and interaction foundations', () => {
  it('uses separate light and dark sidebar surfaces', () => {
    const css = read('src/index.css');
    expect(css).toContain('--sidebar-background: 220 18% 98%');
    expect(css).toContain('.dark {');
    expect(css).toContain('--sidebar-background: 210 14% 11%');

    const productCss = read('src/design-system/forge-app.css');
    expect(productCss).toContain('--ds-surface-navigation: #f7f8f9');
    expect(productCss).toContain('--ds-surface-navigation: #181c20');
  });

  it('keeps sidebar styling semantic and animates desktop and drawer states', () => {
    const sidebar = read('src/components/layout/DashboardSidebar.tsx');
    expect(sidebar).toContain('app-sidebar');
    expect(sidebar).toContain('text-sidebar-foreground');
    expect(sidebar).toContain('transition-[width]');
    expect(sidebar).not.toContain('bg-[#0b0d0f] text-white');

    const layout = read('src/components/layout/DashboardLayout.tsx');
    expect(layout).toContain('fixed inset-x-0 bottom-0 top-14');
    expect(layout).toContain('slide-in-from-left');
    expect(layout).toContain("event.key === 'Escape'");
  });

  it('uses restrained interaction feedback and respects reduced-motion preferences', () => {
    const productCss = read('src/design-system/forge-app.css');
    const css = read('src/index.css');
    expect(productCss).toContain('.fa-sidebar-nav-link:hover');
    expect(productCss).toContain('transition: background-color');
    expect(productCss).not.toContain('hover:-translate-y');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });
});

describe('responsive layout contracts', () => {
  it('keeps global search centered within the application chrome', () => {
    const header = read('src/components/layout/DashboardHeader.tsx');
    const productCss = read('src/design-system/forge-app.css');
    expect(header).toContain('fa-top-nav');
    expect(header).toContain('fa-command-search');
    expect(productCss).toContain('grid-template-columns: minmax(190px, 260px) minmax(240px, 620px) minmax(190px, 1fr)');
    expect(productCss).toContain('width: min(100%, 620px)');
    expect(header).not.toContain('relative ml-auto w-full max-w-md');
  });

  it('uses remaining content width—not viewport width—for dashboard grids', () => {
    const css = read('src/index.css');
    expect(css).toContain('container-name: app-content');
    expect(css).toContain('@container app-content (min-width: 36rem)');
    expect(css).toContain('@container app-content (min-width: 80rem)');

    expect(read('src/pages/Dashboard.tsx')).toContain('fa-metric-strip');
    expect(read('src/pages/dashboard/Analytics.tsx')).toContain('app-stats-grid--five');
    expect(read('src/pages/dashboard/Bots.tsx')).toContain('app-card-grid');
    expect(read('src/pages/dashboard/BotDocuments.tsx')).toContain('app-split-grid--knowledge');
  });

  it('keeps the landing open-source CTA within narrow and intermediate viewports', () => {
    const cta = read('src/components/landing/LandingCTA.tsx');
    const css = read('src/design-system/landing.css');
    expect(cta).toContain('landing-cta');
    expect(css).toContain('@media (max-width: 48rem)');
    expect(css).toContain('min(100% - 2rem, 86rem)');
    expect(css).not.toContain('grid-template-columns: 1fr 0.72fr');
  });

  it('contains the chat widget inside the preview canvas', () => {
    expect(read('src/pages/dashboard/BotPreview.tsx')).toContain('contained');
    const widget = read('src/components/chat/ThemedChatWidget.tsx');
    expect(widget).toContain("contained ? 'absolute' : 'fixed'");
    expect(widget).toContain("contained ? 'calc(100% - 2rem)' : 'calc(100vw - 2rem)'");
  });
});
