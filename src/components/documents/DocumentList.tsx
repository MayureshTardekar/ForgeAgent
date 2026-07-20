import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { Document } from '@/hooks/useDocuments';
import { cn } from '@/lib/utils';
import { CheckCircle2, Clock, FileText, Loader2, Trash2, XCircle } from 'lucide-react';

interface DocumentListProps {
  documents: Document[];
  onDelete?: (documentId: string, filePath: string) => void;
  isDeleting?: boolean;
}

const statusConfig = {
  pending: { icon: Clock, label: 'Pending', className: 'bg-yellow-500/10 text-yellow-600' },
  processing: { icon: Loader2, label: 'Processing', className: 'bg-blue-500/10 text-blue-600' },
  ready: { icon: CheckCircle2, label: 'Ready', className: 'bg-green-500/10 text-green-600' },
  failed: { icon: XCircle, label: 'Failed', className: 'bg-red-500/10 text-red-600' },
};

export function DocumentList({ documents, onDelete, isDeleting }: DocumentListProps) {
  if (documents.length === 0) {
    return (
      <div className="group flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-foreground/15 bg-muted/20 py-12 text-center text-muted-foreground">
        <span className="app-icon-tile mb-4 grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20"><FileText className="h-5 w-5" /></span>
        <p className="text-sm font-medium text-foreground">No source material yet</p>
        <p className="mt-1 text-xs">Upload a document or import a public URL.</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Filename</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Uploaded</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {documents.map((doc) => {
          const status = statusConfig[doc.status];
          const StatusIcon = status.icon;

          return (
            <TableRow key={doc.id}>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  {doc.filename}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className={cn('text-xs', status.className)}>
                  <StatusIcon className={cn('h-3 w-3 mr-1', doc.status === 'processing' && 'animate-spin')} />
                  {status.label}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {new Date(doc.created_at).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete?.(doc.id, doc.file_path)}
                  disabled={isDeleting}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
