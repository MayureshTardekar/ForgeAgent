import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Analytics from './Analytics';
import Conversations from './Conversations';

/**
 * Insights merges global Usage + Threads so founders stop hunting
 * between Analytics and Conversations as peer destinations.
 */
export default function Insights() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = searchParams.get('tab') === 'threads' ? 1 : 0;
  const [tab, setTab] = useState(initial);
  const tabsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = tabsRef.current as (HTMLElement & { activeTabIndex?: number }) | null;
    if (!el) return;
    el.activeTabIndex = tab;
    const onChange = () => {
      const i = el.activeTabIndex ?? 0;
      setTab(i);
      setSearchParams(i === 1 ? { tab: 'threads' } : { tab: 'usage' }, { replace: true });
    };
    el.addEventListener('change', onChange);
    return () => el.removeEventListener('change', onChange);
  }, [tab, setSearchParams]);

  useEffect(() => {
    setTab(searchParams.get('tab') === 'threads' ? 1 : 0);
  }, [searchParams]);

  return (
    <div className="md-stack-lg pb-20">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Insights</p>
          <h1 className="md-typescale-headline-small m-0">How the product is used</h1>
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Usage signals and visitor threads in one place. Fill up after agents go live.
          </p>
        </div>
      </header>

      <md-tabs ref={tabsRef as never}>
        <md-primary-tab>Usage</md-primary-tab>
        <md-primary-tab>Threads</md-primary-tab>
      </md-tabs>

      {tab === 0 ? <Analytics /> : <Conversations />}
    </div>
  );
}
