import { NavLink, useLocation } from 'react-router-dom';
import { defaultDocSlug, docGroups } from '@/content/docs';
import { cn } from '@/lib/utils';

export function DocsSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const onIndex = pathname === '/docs' || pathname === '/docs/';

  return (
    <nav className="space-y-7 pb-10" aria-label="Documentation">
      {docGroups.map((group) => (
        <div key={group.title}>
          <h4 className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {group.title}
          </h4>
          <ul className="space-y-0.5">
            {group.items.map((doc) => (
              <li key={doc.slug}>
                <NavLink
                  to={`/docs/${doc.slug}`}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-md px-2.5 py-1.5 text-sm transition-colors',
                      isActive || (onIndex && doc.slug === defaultDocSlug)
                        ? 'bg-primary/10 font-medium text-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )
                  }
                >
                  {doc.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
