import { useState } from 'react';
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
import { useDocumentVectorStats, useReindexDocument } from '@/hooks/useVectorHealth';
import { ChunkInspectorModal } from '@/components/documents/ChunkInspectorModal';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Trash2,
  XCircle,
  Eye,
  RefreshCw,
  Zap,
  AlertTriangle,
} from 'lucide-react';

interface DocumentListProps {
  documents: Document[];
  onDelete?: (documentId: string, filePath: string) => void;
  isDeleting?: boolean;
}

const statusConfig = {
  pending: { icon: Clock, label: 'Pending', className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' },
  processing: { icon: Loader2, label: 'Processing', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  ready: { icon: CheckCircle2, label: 'Ready', className: 'bg-green-500/10 text-green-600 border-green-500/20' },
  failed: { icon: XCircle, label: 'Failed', className: 'bg-red-500/10 text-red-600 border-red-500/20' },
};

export function DocumentList({ documents, onDelete, isDeleting }: DocumentListProps) {
  const [inspectDoc, setInspectDoc] = useState<{ id: string; filename: string } | null>(null);
  const documentIds = documents.map((d) => d.id);
  const { data: vectorStats = {}, isLoading: isStatsLoading } = useDocumentVectorStats(documentIds);
  const reindexMutation = useReindexDocument();

  if (documents.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No documents uploaded yet</p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Filename</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Vectors / Chunks</TableHead>
            <TableHead>Uploaded</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((doc) => {
            const status = statusConfig[doc.status];
            const StatusIcon = status.icon;
            const chunkCount = vectorStats[doc.id] ?? 0;
            const isIndexing = reindexMutation.isPending && reindexMutation.variables === doc.id;

            return (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate max-w-[220px]" title={doc.filename}>
                      {doc.filename}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  <Badge variant="secondary" className={cn('text-xs border', status.className)}>
                    <StatusIcon className={cn('h-3 w-3 mr-1', doc.status === 'processing' && 'animate-spin')} />
                    {status.label}
                  </Badge>
                </TableCell>

                {/* Real Vector Chunk Stats */}
                <TableCell>
                  {isStatsLoading ? (
                    <span className="text-xs text-muted-foreground animate-pulse">Checking DB...</span>
                  ) : chunkCount > 0 ? (
                    <Badge
                      variant="outline"
                      className="text-xs font-mono bg-emerald-500/10 text-emerald-600 border-emerald-500/30 flex items-center gap-1 w-fit"
                    >
                      <Zap className="h-3 w-3 fill-emerald-500" />
                      {chunkCount} {chunkCount === 1 ? 'Chunk' : 'Chunks'}
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-xs font-mono bg-amber-500/10 text-amber-600 border-amber-500/30 flex items-center gap-1 w-fit"
                      title="File record exists, but 0 chunks found in Supabase embeddings table"
                    >
                      <AlertTriangle className="h-3 w-3 text-amber-500" />
                      0 Chunks (Unindexed)
                    </Badge>
                  )}
                </TableCell>

                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                  {new Date(doc.created_at).toLocaleDateString()}
                </TableCell>

                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {/* Inspect Chunks Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-xs flex items-center gap-1 text-muted-foreground hover:text-foreground"
                      onClick={() => setInspectDoc({ id: doc.id, filename: doc.filename })}
                      title="Inspect raw vector chunks stored in database"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Inspect</span>
                    </Button>

                    {/* Sync / Re-embed Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-xs flex items-center gap-1 text-muted-foreground hover:text-foreground"
                      onClick={() => reindexMutation.mutate(doc.id)}
                      disabled={isIndexing}
                      title="Re-run embedding pipeline in database"
                    >
                      <RefreshCw className={cn('h-3.5 w-3.5', isIndexing && 'animate-spin text-primary')} />
                      <span className="hidden sm:inline">{isIndexing ? 'Indexing...' : 'Sync'}</span>
                    </Button>

                    {/* Delete Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => onDelete?.(doc.id, doc.file_path)}
                      disabled={isDeleting}
                      title="Delete document and stored embeddings"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {/* Chunk Inspector Modal */}
      <ChunkInspectorModal
        documentId={inspectDoc?.id ?? null}
        filename={inspectDoc?.filename ?? ''}
        isOpen={!!inspectDoc}
        onClose={() => setInspectDoc(null)}
      />
    </>
  );
}
