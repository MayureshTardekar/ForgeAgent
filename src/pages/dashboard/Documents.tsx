import { Link } from 'react-router-dom';
import { FileText, Bot, ArrowRight, FolderOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useBots, type Bot as BotType } from '@/hooks/useBots';
import { useDocuments, type Document } from '@/hooks/useDocuments';

export default function Documents() {
  const { data: bots = [], isLoading: botsLoading } = useBots();
  
  if (botsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Documents</h1>
          <p className="text-muted-foreground">
            Manage knowledge base documents for your bots
          </p>
        </div>
        
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <FolderOpen className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No bots yet</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-sm">
              Create a bot first to start uploading documents to its knowledge base
            </p>
            <Button asChild>
              <Link to="/dashboard/bots">
                <Bot className="mr-2 h-4 w-4" />
                Go to My Bots
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Documents</h1>
        <p className="text-muted-foreground">
          Manage knowledge base documents for your bots
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
    <Card className="group hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-base font-medium">{botName}</CardTitle>
          <Badge variant="secondary" className="text-xs">
            {isLoading ? '...' : documents.length} documents
          </Badge>
        </div>
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <FileText className="h-4 w-4 text-primary" />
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
              <li key={doc.id} className="truncate">
                • {doc.filename}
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
            Manage Documents
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
