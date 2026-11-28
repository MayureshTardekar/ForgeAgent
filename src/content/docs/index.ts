import introduction from './getting-started/introduction.md?raw';
import quickstart from './getting-started/quickstart.md?raw';
import coreConcepts from './getting-started/core-concepts.md?raw';

import createABot from './guides/create-a-bot.md?raw';
import knowledgeBase from './guides/knowledge-base.md?raw';
import embedTheWidget from './guides/embed-the-widget.md?raw';
import customizeAppearance from './guides/customize-appearance.md?raw';
import conversationsAndHandoffs from './guides/conversations-and-handoffs.md?raw';
import analytics from './guides/analytics.md?raw';
import webhooks from './guides/webhooks.md?raw';
import security from './guides/security.md?raw';

import apiChat from './reference/api/chat.md?raw';
import apiDocuments from './reference/api/documents.md?raw';
import apiErrors from './reference/api/errors.md?raw';
import configuration from './reference/configuration.md?raw';
import limitsAndQuotas from './reference/limits-and-quotas.md?raw';
import troubleshooting from './reference/troubleshooting.md?raw';
import faq from './reference/faq.md?raw';

export interface DocPage {
  slug: string;
  title: string;
  description: string;
  group: string;
  content: string;
}

export interface DocGroup {
  title: string;
  items: DocPage[];
}

export const docGroups: DocGroup[] = [
  {
    title: 'Getting started',
    items: [
      {
        slug: 'getting-started/introduction',
        title: 'Introduction',
        description: 'What ForgeAgent is and how a request moves through it.',
        group: 'Getting started',
        content: introduction,
      },
      {
        slug: 'getting-started/quickstart',
        title: 'Quickstart',
        description: 'Create a bot, add knowledge and embed it in about five minutes.',
        group: 'Getting started',
        content: quickstart,
      },
      {
        slug: 'getting-started/core-concepts',
        title: 'Core concepts',
        description: 'The vocabulary used across the dashboard, API and these docs.',
        group: 'Getting started',
        content: coreConcepts,
      },
    ],
  },
  {
    title: 'Guides',
    items: [
      {
        slug: 'guides/create-a-bot',
        title: 'Create a bot',
        description: 'Templates, configuration fields and how to write good instructions.',
        group: 'Guides',
        content: createABot,
      },
      {
        slug: 'guides/knowledge-base',
        title: 'Knowledge base',
        description: 'Upload files, scrape URLs and understand how documents become chunks.',
        group: 'Guides',
        content: knowledgeBase,
      },
      {
        slug: 'guides/embed-the-widget',
        title: 'Embed the widget',
        description: 'The script tag, data attributes, JS API and domain allow-list.',
        group: 'Guides',
        content: embedTheWidget,
      },
      {
        slug: 'guides/customize-appearance',
        title: 'Customise appearance',
        description: 'Identity, tone, suggested messages and widget themes.',
        group: 'Guides',
        content: customizeAppearance,
      },
      {
        slug: 'guides/conversations-and-handoffs',
        title: 'Conversations and handoffs',
        description: 'Read transcripts, follow citations and work the handoff queue.',
        group: 'Guides',
        content: conversationsAndHandoffs,
      },
      {
        slug: 'guides/analytics',
        title: 'Analytics',
        description: 'What each metric means and how to use it to improve answers.',
        group: 'Guides',
        content: analytics,
      },
      {
        slug: 'guides/webhooks',
        title: 'Webhooks',
        description: 'Events, payload shape and secret verification.',
        group: 'Guides',
        content: webhooks,
      },
      {
        slug: 'guides/security',
        title: 'Security',
        description: 'Tenant isolation, the input gate, validate-before-emit and key handling.',
        group: 'Guides',
        content: security,
      },
    ],
  },
  {
    title: 'Reference',
    items: [
      {
        slug: 'reference/api/chat',
        title: 'Chat API',
        description: 'Request and response shape for the chat endpoint.',
        group: 'Reference',
        content: apiChat,
      },
      {
        slug: 'reference/api/documents',
        title: 'Documents API',
        description: 'Bots, uploads, processing and scraping endpoints.',
        group: 'Reference',
        content: apiDocuments,
      },
      {
        slug: 'reference/api/errors',
        title: 'API errors',
        description: 'Status codes, error messages and retry guidance.',
        group: 'Reference',
        content: apiErrors,
      },
      {
        slug: 'reference/configuration',
        title: 'Configuration',
        description: 'Front-end variables, edge secrets and provider routing.',
        group: 'Reference',
        content: configuration,
      },
      {
        slug: 'reference/limits-and-quotas',
        title: 'Limits and quotas',
        description: 'Plan limits, request caps and retrieval thresholds.',
        group: 'Reference',
        content: limitsAndQuotas,
      },
      {
        slug: 'reference/troubleshooting',
        title: 'Troubleshooting',
        description: 'Diagnose widget, retrieval, provider and handoff problems.',
        group: 'Reference',
        content: troubleshooting,
      },
      {
        slug: 'reference/faq',
        title: 'FAQ',
        description: 'Short answers to the questions that come up most often.',
        group: 'Reference',
        content: faq,
      },
    ],
  },
];

export const allDocs: DocPage[] = docGroups.flatMap((group) => group.items);

export const defaultDocSlug = 'getting-started/introduction';

export function getDoc(slug?: string): DocPage | undefined {
  if (!slug) return allDocs[0];
  return allDocs.find((doc) => doc.slug === slug);
}

export function getAdjacentDocs(slug: string): { previous?: DocPage; next?: DocPage } {
  const index = allDocs.findIndex((doc) => doc.slug === slug);
  if (index === -1) return {};
  return {
    previous: index > 0 ? allDocs[index - 1] : undefined,
    next: index < allDocs.length - 1 ? allDocs[index + 1] : undefined,
  };
}
