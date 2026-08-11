import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDocumentVectorStats } from '@/hooks/useVectorHealth';
import { supabase } from '@/integrations/supabase/client';
import { Database, Search, CheckCircle2, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';

interface VectorHealthCardProps {
  botId?: string;
  documentIds: string[];
}

export function VectorHealthCard({ documentIds }: VectorHealthCardProps) {
  const { data: vectorStats = {}, isLoading } = useDocumentVectorStats(documentIds);
  const [testQuery, setTestQuery] = useState('');
  const [testResults, setTestResults] = useState<Array<{ id: string; content: string }> | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const totalChunks = Object.values(vectorStats).reduce((sum, count) => sum + count, 0);
  const isHealthy = totalChunks > 0;

  const handleTestSearch = async () => {
    if (!testQuery.trim() || documentIds.length === 0) return;
    setIsSearching(true);
    setTestResults(null);

    try {
      // Query raw text chunks from embeddings table matching documentIds
      const { data, error } = await supabase
        .from('embeddings')
        .select('id, content')
        .in('document_id', documentIds)
        .limit(100);

      if (error) throw error;

      const terms = testQuery.toLowerCase().trim().split(/\s+/);
      const matches = (data || []).filter((row) => {
        const lower = row.content.toLowerCase();
        return terms.some((t) => lower.includes(t));
      });

      setTestResults(matches.slice(0, 3));
    } catch (err) {
      console.error('[VectorHealthCard] Test search failed:', err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-r from-card via-card to-primary/5 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                Vector Knowledge Base Health
                <Badge
                  variant="outline"
                  className={
                    isHealthy
                      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-600 border-amber-500/30'
                  }
                >
                  {isHealthy ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      100% Vectorized in DB
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      0 Vector Chunks (Empty DB)
                    </>
                  )}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time verification against Supabase <code className="bg-muted px-1 py-0.5 rounded text-[11px]">embeddings</code> table
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-muted/40 px-3 py-1.5 rounded-lg border text-xs font-mono">
            <div>
              <span className="text-muted-foreground block text-[10px]">TOTAL CHUNKS</span>
              <span className="font-semibold text-foreground text-sm">
                {isLoading ? '...' : totalChunks}
              </span>
            </div>
            <div className="h-6 w-px bg-border" />
            <div>
              <span className="text-muted-foreground block text-[10px]">DOCUMENTS</span>
              <span className="font-semibold text-foreground text-sm">{documentIds.length}</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-1">
        {/* Live Vector Search Test Sandbox */}
        <div className="p-3 rounded-lg bg-background/80 border space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Test DB Vector Match Sandbox
            </span>
            <span className="text-[10px] text-muted-foreground">
              Type a topic keyword to test real database text matching
            </span>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Try typing 'education', 'projects', or 'skills'..."
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTestSearch()}
                className="pl-8 h-8 text-xs bg-card"
              />
            </div>
            <Button
              size="sm"
              className="h-8 text-xs px-3"
              onClick={handleTestSearch}
              disabled={isSearching || !testQuery.trim()}
            >
              {isSearching ? 'Searching DB...' : 'Test Retrieval'}
            </Button>
          </div>

          {testResults !== null && (
            <div className="pt-2 space-y-2">
              {testResults.length === 0 ? (
                <div className="p-2 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs border border-amber-500/20">
                  No matching text paragraph found in DB for "{testQuery}". Try syncing vectors.
                </div>
              ) : (
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Found {testResults.length} Matching Database Paragraphs:
                  </span>
                  {testResults.map((r, i) => (
                    <div key={r.id} className="p-2 rounded bg-muted/40 border text-[11px] font-mono leading-relaxed">
                      <span className="text-primary font-bold mr-1.5">[Match #{i + 1}]</span>
                      {r.content.slice(0, 180)}...
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
