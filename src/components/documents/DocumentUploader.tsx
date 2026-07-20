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
        'group cursor-pointer border border-dashed border-foreground/20 bg-muted/25 transition-all hover:border-foreground/35 hover:bg-muted/45',
        isUploading && 'opacity-50 cursor-not-allowed'
      )}
    >
      <CardContent className="flex min-h-[260px] flex-col items-center justify-center py-12 text-center">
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
            <span className="app-icon-tile mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm shadow-primary/20"><Loader2 className="h-6 w-6 animate-spin" /></span>
            <p className="text-sm font-medium">Adding document…</p>
          </>
        ) : (
          <>
            <span className="app-icon-tile mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm shadow-primary/20"><FileText className="h-6 w-6" /></span>
            <p className="mb-1 text-sm font-semibold">
              Drop a source file here
            </p>
            <p className="text-xs leading-5 text-muted-foreground">
              or click to browse · PDF, TXT, and Markdown
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
