import { StatsCard } from '@/components/dashboard/StatsCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { exportAnalyticsCSV, useAnalytics, type DateRange } from '@/hooks/useAnalytics';
import { useKnowledgeGaps } from '@/hooks/useKnowledgeGaps';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  Download,
  FileText,
  HelpCircle,
  MessageSquare,
  SmilePlus,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

const PROVIDER_COLORS: Record<string, string> = {
  gemini: '#b4d64a',
  groq: '#4f6b63',
  openai: '#f0a35e',
  claude: '#9b8db5',
};

const CHART_STYLE = {
  backgroundColor: 'hsl(var(--background))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '13px',
};

const DATE_OPTIONS: { label: string; value: DateRange }[] = [
  { label: '7 days', value: 7 },
  { label: '30 days', value: 30 },
  { label: '90 days', value: 90 },
  { label: 'All time', value: 0 },
];

export default function Analytics() {
  const [dateRange, setDateRange] = useState<DateRange>(7);
  const [botId, setBotId] = useState<string>('all');
  const { data, isLoading } = useAnalytics(dateRange, botId);
  const { data: gapData } = useKnowledgeGaps();

  if (isLoading) {
    return <PageLoadingState label="Preparing analytics" />;
  }

  const stats = data || {
    totalConversations: 0,
    totalMessages: 0,
    avgMessagesPerConversation: 0,
    pendingHandoffs: 0,
    satisfactionRate: 0,
    conversationsByDay: [],
    messagesByDay: [],
    messagesByBot: [],
    topBots: [],
    providerBreakdown: [],
    documentStats: [],
    hourlyActivity: [],
    availableBots: [],
    handoffRate: 0,
    topQueries: [],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Signals"
        title="Agent analytics"
        description="Understand usage, quality, knowledge coverage, and where visitors still need help."
        actions={<div className="flex w-full min-w-0 flex-wrap items-center gap-2 min-[560px]:w-auto">
          {/* Date Range Selector */}
          <div className="flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-muted p-1">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground ml-2 mr-1" />
            {DATE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setDateRange(opt.value)}
                className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  dateRange === opt.value
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {/* Bot Filter Selector */}
          {data && data.availableBots && data.availableBots.length > 0 && (
            <Select value={botId} onValueChange={setBotId}>
              <SelectTrigger className="w-[160px] h-8 text-xs bg-background">
                <SelectValue placeholder="All agents" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All agents</SelectItem>
                {data.availableBots.map((bot) => (
                  <SelectItem key={bot.id} value={bot.id}>
                    {bot.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {/* Export CSV */}
          {data && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportAnalyticsCSV(data)}
            >
              <Download className="h-3.5 w-3.5 mr-1.5" />
              Export
            </Button>
          )}
        </div>}
      />

      {/* Stats Cards */}
      <div className="app-stats-grid app-stats-grid--five grid gap-4">
        <StatsCard
          title="Conversations"
          value={stats.totalConversations.toLocaleString()}
          icon={MessageSquare}
          description={dateRange > 0 ? `Last ${dateRange} days` : 'All time'}
        />
        <StatsCard
          title="Messages"
          value={stats.totalMessages.toLocaleString()}
          icon={BarChart3}
          description="Across all agents"
        />
        <StatsCard
          title="Avg/Chat"
          value={stats.avgMessagesPerConversation}
          icon={TrendingUp}
          description="Messages per chat"
        />
        <StatsCard
          title="Satisfaction"
          value={`${stats.satisfactionRate}%`}
          icon={SmilePlus}
          description="High confidence answers"
        />
        <StatsCard
          title="Handoff Rate"
          value={`${stats.handoffRate}%`}
          icon={Users}
          description={`${stats.pendingHandoffs} pending handoffs`}
        />
      </div>

      {/* Charts Row 1: Conversations + Messages trends */}
      <div className="app-chart-grid grid gap-6">
        {/* Conversations Area Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Conversations Over Time</CardTitle>
            <CardDescription>Daily new conversations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              {stats.conversationsByDay.some((d) => d.count > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.conversationsByDay}>
                    <defs>
                      <linearGradient id="convGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#b4d64a" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#b4d64a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                    <YAxis className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#9fbe3f"
                      strokeWidth={2}
                      fill="url(#convGradient)"
                      name="Conversations"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  No conversation data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Messages Area Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Messages Over Time</CardTitle>
            <CardDescription>Daily message volume</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              {stats.messagesByDay.some((d) => d.count > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.messagesByDay}>
                    <defs>
                      <linearGradient id="msgGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f6b63" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#4f6b63" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                    <YAxis className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#4f6b63"
                      strokeWidth={2}
                      fill="url(#msgGradient)"
                      name="Messages"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  No message data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2: Messages by Bot + Hourly Activity */}
      <div className="app-chart-grid grid gap-6">
        {/* Messages by Bot */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Messages by agent</CardTitle>
            <CardDescription>Top five most active agents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              {stats.messagesByBot.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.messagesByBot} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                    <YAxis
                      dataKey="botName"
                      type="category"
                      width={100}
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Bar dataKey="messages" radius={[0, 6, 6, 0]}>
                      {stats.messagesByBot.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={['#b4d64a', '#c7e661', '#4f6b63', '#81978f', '#d7d3c8'][index] || '#b4d64a'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  No message data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Hourly Activity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Peak Hours</CardTitle>
            <CardDescription>Message activity by hour of day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              {stats.hourlyActivity.some((h) => h.count > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.hourlyActivity}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="hour"
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 10 }}
                      interval={2}
                    />
                    <YAxis className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Bar dataKey="count" name="Messages" radius={[4, 4, 0, 0]}>
                      {stats.hourlyActivity.map((entry, index) => {
                        const maxCount = Math.max(...stats.hourlyActivity.map((h) => h.count));
                        const intensity = maxCount > 0 ? entry.count / maxCount : 0;
                        return (
                          <Cell
                            key={`hour-${index}`}
                            fill={`rgba(180, 214, 74, ${0.15 + intensity * 0.85})`}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  No activity data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 3: Provider Breakdown + Document Stats */}
      <div className="app-chart-grid grid gap-6">
        {/* Provider Breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Zap className="h-4 w-4 text-foreground" />
              AI Provider Usage
            </CardTitle>
            <CardDescription>Requests by provider</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[360px] md:h-[280px]">
              {stats.providerBreakdown.length > 0 ? (
                <div className="flex h-full flex-col items-center gap-3 md:flex-row md:gap-6">
                  <div className="h-[180px] w-full md:h-full md:w-[55%]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.providerBreakdown}
                        dataKey="count"
                        nameKey="provider"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        innerRadius={55}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {stats.providerBreakdown.map((entry) => (
                          <Cell
                            key={entry.provider}
                            fill={PROVIDER_COLORS[entry.provider] ?? '#94a3b8'}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={CHART_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                  </div>
                  <div className="space-y-3 flex-1">
                    {stats.providerBreakdown.map((entry) => {
                      const total = stats.providerBreakdown.reduce((s, e) => s + e.count, 0);
                      const pct = total > 0 ? Math.round((entry.count / total) * 100) : 0;
                      return (
                        <div key={entry.provider} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: PROVIDER_COLORS[entry.provider] ?? '#94a3b8' }}
                              />
                              <span className="text-sm font-medium capitalize">{entry.provider}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">{entry.count} ({pct}%)</span>
                          </div>
                          <Progress value={pct} className="h-1.5" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  No provider usage data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Document Stats */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4 text-foreground" />
              Knowledge Base Status
            </CardTitle>
            <CardDescription>Documents per agent</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.documentStats.length > 0 ? (
              <div className="space-y-4">
                {stats.documentStats.map((bot) => {
                  const pct = bot.totalDocs > 0 ? (bot.processed / bot.totalDocs) * 100 : 0;
                  return (
                    <div key={bot.botName} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{bot.botName}</span>
                        <Badge variant="secondary" className="text-xs">
                          {bot.processed}/{bot.totalDocs} processed
                        </Badge>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                No documents uploaded yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 4: Top Bots + Top Queries */}
      <div className="app-chart-grid grid gap-6">
        {/* Top Bots */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top performing agents</CardTitle>
            <CardDescription>Ranked by number of conversations</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.topBots.length > 0 ? (
              <div className="space-y-3">
                {stats.topBots.map((bot, index) => {
                  const maxConv = stats.topBots[0]?.conversations || 1;
                  const pct = (bot.conversations / maxConv) * 100;
                  return (
                    <div key={bot.name} className="flex items-center gap-4">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-xs shrink-0">
                        {index + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium truncate">{bot.name}</span>
                          <span className="text-xs text-muted-foreground ml-2">{bot.conversations} chats</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                No agent activity yet. Create an agent and start conversations to see analytics.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Queries */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top Queries</CardTitle>
            <CardDescription>Most frequent user questions</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.topQueries && stats.topQueries.length > 0 ? (
              <div className="space-y-3">
                {stats.topQueries.map((q, index) => {
                  const maxCount = stats.topQueries[0]?.count || 1;
                  const pct = (q.count / maxCount) * 100;
                  return (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium truncate pr-4">{q.query}</span>
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {q.count}
                        </Badge>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                No queries available yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Knowledge Gaps */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="h-4 w-4 text-orange-500" />
            Knowledge Gaps
          </CardTitle>
          <CardDescription>
            Questions your agents could not answer—add source material to close these gaps.
          </CardDescription>
          {gapData && gapData.stats.total > 0 && (
            <div className="flex gap-3 mt-2">
              <Badge variant="destructive" className="text-xs">
                <AlertTriangle className="h-3 w-3 mr-1" />
                {gapData.stats.unanswered} unanswered
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {gapData.stats.low} low confidence
              </Badge>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {gapData && gapData.gaps.length > 0 ? (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {gapData.gaps.map((gap) => (
                <div
                  key={gap.id}
                  className="flex items-start justify-between p-3 rounded-lg border bg-muted/30"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{gap.content}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant={gap.confidence === 'unanswered' ? 'destructive' : 'secondary'}
                        className="text-[10px] h-4"
                      >
                        {gap.confidence}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{gap.bot_name}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(gap.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <HelpCircle className="h-8 w-8 mb-2 opacity-30" />
              <p className="text-sm">No knowledge gaps detected yet.</p>
              <p className="text-xs mt-1">Gaps appear when an agent cannot answer a question.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
