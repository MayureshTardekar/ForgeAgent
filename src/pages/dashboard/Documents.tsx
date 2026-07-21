import { ArrowRight, Bot, FileText, FolderOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ForgeStatus, Panel } from '@/components/forge/ProductSystem';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useBots, type Bot as BotType } from '@/hooks/useBots';
import { useDocuments } from '@/hooks/useDocuments';

export default function Documents() {
  const { data: bots = [], isLoading } = useBots();

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-20 w-full" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Knowledge" title="What is indexed and what is broken?" description="Monitor source health by agent, then fix failed or missing knowledge without leaving context." />

      {!bots.length ? (
        <Panel title="No knowledge sources yet" description="Create an agent before adding documents or public URLs.">
          <Button asChild><Link to="/dashboard/bots?create=1"><Bot className="mr-2 h-4 w-4" />Create agent</Link></Button>
        </Panel>
      ) : (
        <div className="grid gap-3">
          {bots.map((bot: BotType) => <AgentKnowledgeRow key={bot.id} botId={bot.id} botName={bot.name} />)}
        </div>
      )}
    </div>
  );
}

function AgentKnowledgeRow({ botId, botName }: { botId: string; botName: string }) {
  const { data: documents = [], isLoading } = useDocuments(botId);
  const failed = documents.filter((document) => document.status === 'failed').length;
  const processing = documents.filter((document) => document.status === 'processing' || document.status === 'pending').length;
  const ready = documents.filter((document) => document.status === 'ready').length;
  const tone = failed ? 'danger' : processing ? 'info' : documents.length ? 'success' : 'warning';
  const label = failed ? `${failed} failed` : processing ? `${processing} processing` : documents.length ? 'Indexed' : 'No sources';

  return (
    <article className="fa-panel grid min-h-[84px] items-center gap-3 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
      <span className="grid h-9 w-9 place-items-center rounded-md bg-muted text-muted-foreground"><FileText className="h-4 w-4" /></span>
      <div className="min-w-0"><h2 className="truncate text-sm font-semibold">{botName}</h2><p className="mt-0.5 text-xs text-muted-foreground">{isLoading ? 'Checking index…' : `${ready} ready · ${processing} processing · ${failed} failed`}</p></div>
      <ForgeStatus tone={tone}>{label}</ForgeStatus>
      <Button asChild variant="ghost" size="sm"><Link to={`/dashboard/bots/${botId}/docs`}>Manage<ArrowRight className="ml-1.5 h-3.5 w-3.5" /></Link></Button>
    </article>
  );
}
