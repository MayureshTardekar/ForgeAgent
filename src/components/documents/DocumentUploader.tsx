import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { FileText, Loader2 } from 'lucide-react';
import { DragEvent, useRef } from 'react';

interface DocumentUploaderProps {
  onUpload: (file: File) => void;
  isUploading?: boolean;
}

export function DocumentUploader({
  onUpload,
  isUploading = false,
}: DocumentUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (isUploading) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      onUpload(files[0]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onUpload(files[0]);
    }
  };

  return (
    <Card
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onClick={() => !isUploading && fileInputRef.current?.click()}
      className={cn(
        'border-2 border-dashed cursor-pointer transition-colors hover:border-primary',
        isUploading && 'opacity-50 cursor-not-allowed'
      )}
    >
      <CardContent className="flex flex-col items-center justify-center py-12">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />
        {isUploading ? (
          <>
            <Loader2 className="h-12 w-12 text-muted-foreground animate-spin mb-4" />
            <p className="text-sm text-muted-foreground">Uploading...</p>
          </>
        ) : (
          <>
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm font-medium mb-1">
              Drag & drop a document or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              Supported: PDF, TXT, MD
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
