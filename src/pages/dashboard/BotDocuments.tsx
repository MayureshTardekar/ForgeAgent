import { DocumentList } from '@/components/documents/DocumentList';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useDeleteDocument, useDocuments, useScrapeUrl, useUploadDocument } from '@/hooks/useDocuments';
import { ArrowLeft, Globe, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
    <div className="space-y-8">
      <PageHeader
        eyebrow="Agent knowledge"
        title="Knowledge base"
        description="Upload files or import public pages to ground this agent’s answers."
        actions={<Button variant="outline" asChild><Link to="/dashboard/bots"><ArrowLeft className="h-4 w-4" />All agents</Link></Button>}
      />

      <div className="app-split-grid app-split-grid--knowledge grid gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Document</CardTitle>
              <CardDescription>
                Add PDFs, text files, or markdown documents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DocumentUploader
                onUpload={handleUpload}
                isUploading={uploadMutation.isPending}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Import from URL
              </CardTitle>
              <CardDescription>
                Paste a webpage URL to automatically extract and train on its content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  placeholder="https://example.com/docs/getting-started"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleScrapeUrl()}
                  disabled={scrapeMutation.isPending}
                />
                <Button
                  onClick={handleScrapeUrl}
                  disabled={!urlInput.trim() || scrapeMutation.isPending}
                >
                  {scrapeMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Import'
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Works with any public webpage — blog posts, docs, FAQs, etc.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Knowledge Base</CardTitle>
            <CardDescription>
              {documents.length} document{documents.length !== 1 ? 's' : ''} in knowledge base
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DocumentList
              documents={documents}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
