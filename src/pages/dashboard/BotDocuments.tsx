import { DocumentList } from '@/components/documents/DocumentList';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useDeleteDocument, useDocuments, useUploadDocument } from '@/hooks/useDocuments';
import { Loader2 } from 'lucide-react';
import { useParams } from 'react-router-dom';

export default function BotDocuments() {
  const { id } = useParams<{ id: string }>();
  const { data: documents = [], isLoading } = useDocuments(id);
  const uploadMutation = useUploadDocument();
  const deleteMutation = useDeleteDocument();

  const handleUpload = (file: File) => {
    if (!id) return;
    uploadMutation.mutate({ botId: id, file });
  };

  const handleDelete = (documentId: string, filePath: string) => {
    if (!id) return;
    deleteMutation.mutate({ documentId, filePath, botId: id });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Documents</h1>
        <p className="text-muted-foreground">
          Upload documents to train your bot's knowledge base
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upload Document</CardTitle>
            <CardDescription>
              Add PDFs, text files, or markdown documents to your bot's knowledge base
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
            <CardTitle>Uploaded Documents</CardTitle>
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
