interface EmptyStateProps {
  onCreateBot: () => void;
}

export function EmptyState({ onCreateBot }: EmptyStateProps) {
  return (
    <div
      className="grid min-h-[22rem] place-items-center gap-3 rounded-3xl p-8 text-center"
      style={{
        background: 'var(--md-sys-color-surface-container-low)',
        boxShadow: 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
      }}
    >
      <span className="md-metric__icon">
        <md-icon>smart_toy</md-icon>
      </span>
      <p className="md-page-header__eyebrow m-0">Empty workspace</p>
      <h3 className="md-typescale-headline-small m-0">Create your first agent</h3>
      <p className="md-typescale-body-large m-0 max-w-sm" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
        Choose a focused template, add your knowledge, and launch a source-grounded assistant.
      </p>
      <md-filled-button type="button" onClick={onCreateBot}>
        <md-icon slot="icon">add</md-icon>
        Create your first agent
      </md-filled-button>
    </div>
  );
}
