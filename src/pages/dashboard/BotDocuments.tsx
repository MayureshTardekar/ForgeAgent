import { DocumentList } from '@/components/documents/DocumentList';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { VectorHealthCard } from '@/components/documents/VectorHealthCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useDeleteDocument, useDocuments, useScrapeUrl, useUploadDocument } from '@/hooks/useDocuments';
import { Globe, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

export default function BotDocuments() {
  const { id } = useParams<{ id: string }>();
  const [urlInput, setUrlInput] = useState('');
  const [crawlSubpages, setCrawlSubpages] = useState(true);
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
    scrapeMutation.mutate({ botId: id, url: urlInput.trim(), crawlSubpages });
    setUrlInput('');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const documentIds = documents.map((d) => d.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Documents</h1>
        <p className="text-muted-foreground">
          Upload documents or scrape URLs to train your bot's knowledge base
        </p>
      </div>

      {/* Vector Knowledge Base Health Card */}
      {id && <VectorHealthCard botId={id} documentIds={documentIds} />}

      <div className="grid gap-6 lg:grid-cols-2">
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
              <div className="flex gap-2">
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
              <div className="flex items-center gap-2 mt-3">
                <input
                  type="checkbox"
                  id="crawlSubpages"
                  checked={crawlSubpages}
                  onChange={(e) => setCrawlSubpages(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                />
                <label htmlFor="crawlSubpages" className="text-xs text-foreground font-medium cursor-pointer">
                  🕸️ Deep Scrape (Auto-crawl all linked subpages & articles)
                </label>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Extracts content from the page + automatically crawls all linked documentation subpages.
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
