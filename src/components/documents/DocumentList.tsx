import type { Document } from '@/hooks/useDocuments';

interface DocumentListProps {
  documents: Document[];
  onDelete?: (documentId: string, filePath: string) => void;
  isDeleting?: boolean;
}

const statusConfig: Record<Document['status'], { label: string; icon: string; chip: string }> = {
  pending: { label: 'Pending', icon: 'schedule', chip: 'md-chip--warning' },
  processing: { label: 'Processing', icon: 'sync', chip: '' },
  ready: { label: 'Ready', icon: 'check_circle', chip: 'md-chip--success' },
  failed: { label: 'Failed', icon: 'error', chip: 'md-chip--error' },
};

export function DocumentList({ documents, onDelete, isDeleting }: DocumentListProps) {
  if (documents.length === 0) {
    return (
      <div className="grid min-h-[15rem] place-items-center gap-2 rounded-xl py-10 text-center"
        style={{
          boxShadow: 'inset 0 0 0 1px dashed var(--md-sys-color-outline-variant)',
          background: 'var(--md-sys-color-surface-container)',
        }}
      >
        <span className="md-metric__icon"><md-icon>description</md-icon></span>
        <p className="md-typescale-title-medium m-0">No source material yet</p>
        <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          Upload a document or import a public URL.
        </p>
      </div>
    );
  }

  return (
    <div className="md-list">
      {documents.map((doc) => {
        const status = statusConfig[doc.status] ?? statusConfig.pending;
        return (
          <div key={doc.id} className="md-list-item" style={{ cursor: 'default' }}>
            <span className="md-list-item__icon" aria-hidden>
              <md-icon>description</md-icon>
            </span>
            <div className="min-w-0">
              <div className="md-list-item__title truncate">{doc.filename}</div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className={`md-chip ${status.chip}`}>
                  <md-icon style={{ fontSize: '0.875rem', marginRight: '0.25rem' }}>{status.icon}</md-icon>
                  {status.label}
                </span>
                <span
                  className="md-typescale-label-medium"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  {new Date(doc.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
            <md-icon-button
              type="button"
              aria-label={`Delete ${doc.filename}`}
              disabled={isDeleting || undefined}
              onClick={() => onDelete?.(doc.id, doc.file_path)}
            >
              <md-icon>delete</md-icon>
            </md-icon-button>
          </div>
        );
      })}
    </div>
  );
}
