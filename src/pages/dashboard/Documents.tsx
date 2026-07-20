import { Link } from 'react-router-dom';
import { FileText, Bot, ArrowRight, FolderOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useBots, type Bot as BotType } from '@/hooks/useBots';
import { useDocuments, type Document } from '@/hooks/useDocuments';
import { PageHeader } from '@/components/layout/PageHeader';

export default function Documents() {
  const { data: bots = [], isLoading: botsLoading } = useBots();
  
  if (botsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="app-card-grid grid gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (bots.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Knowledge" title="Documents" description="Manage the source material that grounds every agent response." />
        
        <Card className="group border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="app-icon-tile mb-4 grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20">
              <FolderOpen className="h-6 w-6" />
            </div>
            <h3 className="mb-2 font-semibold">No agents yet</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-sm">
              Create an agent first to start uploading documents to its knowledge base.
            </p>
            <Button asChild>
              <Link to="/dashboard/bots">
                <Bot className="mr-2 h-4 w-4" />
                Go to agents
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Knowledge" title="Documents" description="Manage the source material that grounds every agent response." />

      <div className="app-card-grid grid gap-6">
        {bots.map((bot: BotType) => (
          <BotDocumentsCard key={bot.id} botId={bot.id} botName={bot.name} />
        ))}
      </div>
    </div>
  );
}

function BotDocumentsCard({ botId, botName }: { botId: string; botName: string }) {
  const { data: documents = [], isLoading } = useDocuments(botId);

  return (
    <Card className="group transition-all hover:-translate-y-1 hover:border-foreground/15 hover:shadow-xl">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-base font-medium">{botName}</CardTitle>
          <Badge variant="secondary" className="text-xs">
            {isLoading ? '...' : documents.length} documents
          </Badge>
        </div>
        <div className="app-icon-tile grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20">
          <FileText className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : documents.length > 0 ? (
          <ul className="space-y-1 text-sm text-muted-foreground">
            {documents.slice(0, 3).map((doc: Document) => (
              <li key={doc.id} className="flex items-center gap-2 truncate rounded-lg bg-muted/45 px-2.5 py-2 text-xs">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /> {doc.filename}
              </li>
            ))}
            {documents.length > 3 && (
              <li className="text-xs">+{documents.length - 3} more</li>
            )}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No documents uploaded</p>
        )}
        
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link to={`/dashboard/bots/${botId}/docs`}>
            Manage knowledge
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
