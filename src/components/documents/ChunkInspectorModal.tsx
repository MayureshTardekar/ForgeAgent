import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDocumentChunks } from '@/hooks/useVectorHealth';
import { FileText, Database, Search, Copy, Check, Hash, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ChunkInspectorModalProps {
  documentId: string | null;
  filename: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ChunkInspectorModal({
  documentId,
  filename,
  isOpen,
  onClose,
}: ChunkInspectorModalProps) {
  const { data: chunks = [], isLoading, isError } = useDocumentChunks(documentId);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  const filteredChunks = chunks.filter((c) =>
    c.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({
      title: 'Copied to Clipboard',
      description: 'Chunk text copied successfully.',
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader className="pb-2 border-b">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg flex items-center gap-2">
                Vector Chunks Inspector
                <Badge variant="outline" className="text-xs font-mono bg-muted">
                  {chunks.length} Real Chunks in DB
                </Badge>
              </DialogTitle>
              <DialogDescription className="text-xs flex items-center gap-1.5 mt-0.5">
                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium text-foreground">{filename}</span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Filter bar */}
        <div className="pt-3 pb-2 flex items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search paragraph text in database chunks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>
          <Badge variant="secondary" className="text-xs whitespace-nowrap">
            Showing {filteredChunks.length} of {chunks.length}
          </Badge>
        </div>

        {/* Content list */}
        <ScrollArea className="flex-1 pr-3 max-h-[55vh]">
          {isLoading ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
              <p className="text-sm">Fetching real vector chunks from Supabase embeddings table...</p>
            </div>
          ) : isError ? (
            <div className="py-12 text-center text-destructive space-y-2">
              <p className="font-semibold">Failed to fetch database chunks</p>
              <p className="text-xs text-muted-foreground">Check database permissions or network connection.</p>
            </div>
          ) : chunks.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3 border-2 border-dashed rounded-xl m-2">
              <Database className="h-10 w-10 mx-auto text-amber-500 opacity-80" />
              <div>
                <p className="font-semibold text-foreground">0 Chunks Found in Database</p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
                  This document record exists, but no vector embeddings were found in the <code className="bg-muted px-1 rounded">embeddings</code> table.
                </p>
              </div>
            </div>
          ) : filteredChunks.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <p className="text-sm">No chunks match "{searchTerm}"</p>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              {filteredChunks.map((chunk, idx) => (
                <div
                  key={chunk.id}
                  className="p-3.5 rounded-lg border bg-card/60 hover:bg-card transition-colors space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 border-b pb-1.5 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 font-semibold text-primary">
                        <Hash className="h-3 w-3" /> Chunk #{idx + 1}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        ID: {chunk.id.slice(0, 8)}...
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono bg-muted/60 px-1.5 py-0.5 rounded">
                        {chunk.content.length} chars
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleCopy(chunk.content, chunk.id)}
                        title="Copy raw chunk text"
                      >
                        {copiedId === chunk.id ? (
                          <Check className="h-3 w-3 text-green-500" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed font-mono text-[11px] bg-muted/30 p-2.5 rounded border border-muted/50">
                    {chunk.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="pt-3 border-t flex justify-between items-center text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Verified directly against database <code className="bg-muted px-1 rounded">embeddings</code> table
          </span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
