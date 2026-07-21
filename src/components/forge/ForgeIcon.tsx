import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type ForgeIconName =
  | 'overview' | 'agents' | 'knowledge' | 'conversations' | 'analytics'
  | 'handoffs' | 'builder' | 'test' | 'settings' | 'evidence' | 'routing' | 'spark';

const paths: Record<ForgeIconName, ReactNode> = {
  overview: <><path d="M3.5 4.5h6v6h-6zM14.5 4.5h6v3.5h-6zM14.5 12h6v7.5h-6zM3.5 14.5h6v5h-6z" /></>,
  agents: <><path d="M7 8.5V6.7A2.7 2.7 0 0 1 9.7 4h4.6A2.7 2.7 0 0 1 17 6.7v1.8M5 9h14v10H5zM9 13h.01M15 13h.01M9 16.5h6" /></>,
  knowledge: <><path d="M5 3.5h9l5 5v12H5zM14 3.5v5h5M8.5 12h7M8.5 15.5h7" /></>,
  conversations: <><path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" /></>,
  analytics: <><path d="M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7M3 20.5h18" /></>,
  handoffs: <><path d="M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM15.5 12a3 3 0 1 0 0-6M2.5 20v-2.2A4.8 4.8 0 0 1 7.3 13h2.4a4.8 4.8 0 0 1 4.8 4.8V20M15 14h2a4.5 4.5 0 0 1 4.5 4.5V20" /></>,
  builder: <><path d="M4 6h10M18 6h2M4 12h3M11 12h9M4 18h8M16 18h4M14 4v4M7 10v4M12 16v4" /></>,
  test: <><path d="M9 3.5v5l-5 9A2 2 0 0 0 5.8 20h12.4a2 2 0 0 0 1.8-2.5l-5-9v-5M8 3.5h8M7.5 15h9" /></>,
  settings: <><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" /><path d="m19 13.2 1.4 1.1-2 3.5-1.8-.7a8 8 0 0 1-2.2 1.3L14.2 20h-4.4l-.3-1.7a8 8 0 0 1-2.2-1.3l-1.7.7-2-3.5L5 13.2a8 8 0 0 1 0-2.5L3.6 9.6l2-3.5 1.8.7a8 8 0 0 1 2.2-1.3L9.8 4h4.4l.3 1.7A8 8 0 0 1 16.7 7l1.7-.7 2 3.5-1.4 1.1a8 8 0 0 1 0 2.5Z" /></>,
  evidence: <><path d="M5 3.5h14v17H5zM8.5 8h7M8.5 12h7M8.5 16h4" /><path d="m14.5 16 1.3 1.3 2.7-3" /></>,
  routing: <><path d="M4 6h7a4 4 0 0 1 4 4v8M15 18l-3-3M15 18l3-3M4 12h4" /></>,
  spark: <><path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4zM18.5 16l.6 2.4 2.4.6-2.4.6-.6 2.4-.6-2.4-2.4-.6 2.4-.6z" /></>,
};

export function ForgeIcon({ name, className }: { name: ForgeIconName; className?: string }) {
  return (
    <svg className={cn('h-4 w-4', className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
