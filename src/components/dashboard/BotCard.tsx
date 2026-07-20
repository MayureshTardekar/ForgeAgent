import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import type { Bot } from '@/hooks/useBots';
import { cn } from '@/lib/utils';
import {
    FileText,
    MessageSquare,
    MoreHorizontal,
    Pause,
    Play,
    Settings
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface BotCardProps {
  bot: Bot;
  onToggleActive?: (botId: string, isActive: boolean) => void;
  onDelete?: (botId: string) => void;
}

const templateColors: Record<string, string> = {
  support: 'bg-blue-500/10 text-blue-600',
  sales: 'bg-green-500/10 text-green-600',
  faq: 'bg-amber-500/10 text-amber-600',
  onboarding: 'bg-purple-500/10 text-purple-600',
  lead_gen: 'bg-pink-500/10 text-pink-600',
  feedback: 'bg-cyan-500/10 text-cyan-600',
  booking: 'bg-orange-500/10 text-orange-600',
  custom: 'bg-slate-500/10 text-slate-600',
};

export function BotCard({ bot, onToggleActive, onDelete }: BotCardProps) {
  const templateColor = templateColors[bot.template_type] || templateColors.custom;

  return (
    <Card className="group relative overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-foreground/15 hover:shadow-xl">
      <div className="h-1 w-full bg-primary" />
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div className="space-y-1">
          <div className="app-icon-tile mb-3 grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20">
            <MessageSquare className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold leading-none tracking-[-0.025em]">{bot.name}</h3>
          <Badge variant="secondary" className={cn('text-xs', templateColor)}>
            {bot.template_type.replace('_', ' ')}
          </Badge>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to={`/dashboard/bots/${bot.id}/preview`}>
                <MessageSquare className="mr-2 h-4 w-4" />
                Preview Chat
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to={`/dashboard/bots/${bot.id}`}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to={`/dashboard/bots/${bot.id}/docs`}>
                <FileText className="mr-2 h-4 w-4" />
                Documents
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => onDelete?.(bot.id)}
            >
              Delete agent
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Status toggle */}
        <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/45 px-3 py-2.5">
          <div className="flex items-center gap-2">
            {bot.is_active ? (
              <Play className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            ) : (
              <Pause className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="text-xs font-medium text-muted-foreground">
              {bot.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <Switch
            checked={bot.is_active ?? false}
            onCheckedChange={(checked) => onToggleActive?.(bot.id, checked)}
          />
        </div>

        {/* Quick actions */}
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link to={`/dashboard/bots/${bot.id}/preview`}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Preview
            </Link>
          </Button>
          <Button asChild size="sm" className="flex-1">
            <Link to={`/dashboard/bots/${bot.id}`}>
              <Settings className="mr-2 h-4 w-4" />
              Configure
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
