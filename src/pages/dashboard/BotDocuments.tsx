import { DocumentList } from '@/components/documents/DocumentList';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { useDeleteDocument, useDocuments, useScrapeUrl, useUploadDocument } from '@/hooks/useDocuments';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

export default function BotDocuments() {
  const { id } = useParams<{ id: string }>();
  const [urlInput, setUrlInput] = useState('');
  const { data: documents = [], isLoading } = useDocuments(id);
  const uploadMutation = useUploadDocument();
  const deleteMutation = useDeleteDocument();
  const scrapeMutation = useScrapeUrl();

  const handleUpload = (file: File) => {
    if (!id) return;
    uploadMutation.mutate({ botId: id, file });
  };

  const handleDelete = (documentId: string, filePath: string) => {
    if (!id) return;
    deleteMutation.mutate({ documentId, filePath, botId: id });
  };

  const handleScrapeUrl = () => {
    if (!id || !urlInput.trim()) return;
    scrapeMutation.mutate({ botId: id, url: urlInput.trim() });
    setUrlInput('');
  };

  if (isLoading) {
    return <PageLoadingState label="Loading knowledge base" />;
  }

  return (
    <div className="md-stack-lg pb-20">
      <PageHeader
        eyebrow="Knowledge"
        title="Ground this agent"
        description="Sources must be Ready before you trust production answers."
        actions={
          <>
            <md-outlined-button href={`/dashboard/bots/${id}`}>
              <md-icon slot="icon">tune</md-icon>
              Builder
            </md-outlined-button>
            <md-filled-button href={`/dashboard/bots/${id}/preview`}>
              <md-icon slot="icon">science</md-icon>
              Test agent
            </md-filled-button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="md-stack">
          <section className="md-card">
            <div className="md-card__header">
              <div>
                <h2 className="md-typescale-title-medium m-0">Upload</h2>
                <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  PDF, Markdown, or text
                </p>
              </div>
            </div>
            <div className="md-card__body">
              <DocumentUploader onUpload={handleUpload} isUploading={uploadMutation.isPending} />
            </div>
          </section>

          <section className="md-card">
            <div className="md-card__header">
              <div>
                <h2 className="md-typescale-title-medium m-0">Import from URL</h2>
                <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Public docs, FAQs, and help centers
                </p>
              </div>
            </div>
            <div className="md-card__body md-stack">
              <md-filled-text-field
                label="Page URL"
                type="url"
                style={{ width: '100%' }}
                value={urlInput}
                disabled={scrapeMutation.isPending || undefined}
                onInput={(event) => setUrlInput((event.target as HTMLInputElement).value)}
              />
              <md-filled-button
                type="button"
                onClick={handleScrapeUrl}
                disabled={!urlInput.trim() || scrapeMutation.isPending || undefined}
              >
                {scrapeMutation.isPending ? 'Importing…' : 'Import URL'}
                {!scrapeMutation.isPending && <md-icon slot="icon">download</md-icon>}
              </md-filled-button>
            </div>
          </section>
        </div>

        <section className="md-card">
          <div className="md-card__header">
            <div>
              <h2 className="md-typescale-title-medium m-0">Sources</h2>
              <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                {documents.length} document{documents.length !== 1 ? 's' : ''} in knowledge base
              </p>
            </div>
            <md-outlined-button href="/dashboard/bots">
              <md-icon slot="icon">arrow_back</md-icon>
              Agents
            </md-outlined-button>
          </div>
          <div className="md-card__body">
            <DocumentList
              documents={documents}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
