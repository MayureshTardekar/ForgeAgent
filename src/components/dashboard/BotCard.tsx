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
import {
  FileText,
  MessageSquare,
  MoreHorizontal,
  Settings,
  TestTube2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface BotCardProps {
  bot: Bot;
  onToggleActive?: (botId: string, isActive: boolean) => void;
  onDelete?: (botId: string) => void;
}

export function BotCard({ bot, onToggleActive, onDelete }: BotCardProps) {
  const createdAt = bot.created_at
    ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(bot.created_at))
    : 'Date unavailable';

  return (
    <Card className="group overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 border-b border-border pb-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="app-icon-tile grid h-9 w-9 shrink-0 place-items-center rounded-md">
            <MessageSquare className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold leading-5">{bot.name}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="capitalize">{bot.template_type.replace('_', ' ')}</Badge>
              <span className={bot.is_active ? 'fa-status fa-status--success' : 'fa-status'}>
                {bot.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={'More actions for ' + bot.name}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to={'/dashboard/bots/' + bot.id}>
                <Settings className="mr-2 h-4 w-4" />
                Configure
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to={'/dashboard/bots/' + bot.id + '/preview'}>
                <TestTube2 className="mr-2 h-4 w-4" />
                Test agent
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to={'/dashboard/bots/' + bot.id + '/docs'}>
                <FileText className="mr-2 h-4 w-4" />
                Manage knowledge
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onClick={() => onDelete?.(bot.id)}>
              Delete agent
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="pt-4">
        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {bot.bot_configs?.welcome_message || 'No welcome message has been configured yet.'}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-border py-3">
          <div>
            <dt className="text-[11px] text-muted-foreground">Created</dt>
            <dd className="mt-0.5 truncate text-xs font-medium">{createdAt}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-muted-foreground">Chat provider</dt>
            <dd className="mt-0.5 truncate text-xs font-medium capitalize">
              {bot.bot_configs?.chat_provider || 'Default'}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Switch
              checked={bot.is_active ?? false}
              onCheckedChange={(checked) => onToggleActive?.(bot.id, checked)}
              aria-label={(bot.is_active ? 'Deactivate ' : 'Activate ') + bot.name}
            />
            Available to visitors
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to={'/dashboard/bots/' + bot.id}>Open</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
