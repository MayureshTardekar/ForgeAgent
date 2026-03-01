import { StatsCard } from '@/components/dashboard/StatsCard';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useKnowledgeGaps } from '@/hooks/useKnowledgeGaps';
import { AlertTriangle, BarChart3, FileText, HelpCircle, Loader2, MessageSquare, TrendingUp, Users, Zap } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const PROVIDER_COLORS: Record<string, string> = {
  gemini: 'hsl(var(--primary))',
  groq: 'hsl(var(--chart-2, 160 60% 45%))',
  openai: 'hsl(var(--chart-3, 30 80% 55%))',
  claude: 'hsl(var(--chart-4, 280 65% 60%))',
};

const CHART_STYLE = {
  backgroundColor: 'hsl(var(--background))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
};

export default function Analytics() {
  const { data, isLoading } = useAnalytics();
  const { data: gapData } = useKnowledgeGaps();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = data || {
    totalConversations: 0,
    totalMessages: 0,
    avgMessagesPerConversation: 0,
    pendingHandoffs: 0,
    conversationsByDay: [],
    messagesByBot: [],
    topBots: [],
    providerBreakdown: [],
    documentStats: [],
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">
          Monitor your chatbot performance, usage, and documents
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Conversations"
          value={stats.totalConversations}
          icon={MessageSquare}
          description="All time"
        />
        <StatsCard
          title="Total Messages"
          value={stats.totalMessages}
          icon={BarChart3}
          description="Across all bots"
        />
        <StatsCard
          title="Avg Messages/Chat"
          value={stats.avgMessagesPerConversation}
          icon={TrendingUp}
          description="Per conversation"
        />
        <StatsCard
          title="Pending Handoffs"
          value={stats.pendingHandoffs}
          icon={Users}
          description="Awaiting response"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Conversations Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Conversations Over Time</CardTitle>
            <CardDescription>Last 7 days activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {stats.conversationsByDay.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.conversationsByDay}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs fill-muted-foreground" />
                    <YAxis className="text-xs fill-muted-foreground" />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--primary))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No conversation data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Messages by Bot */}
        <Card>
          <CardHeader>
            <CardTitle>Messages by Bot</CardTitle>
            <CardDescription>Top 5 most active bots</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {stats.messagesByBot.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.messagesByBot} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" className="text-xs fill-muted-foreground" />
                    <YAxis
                      dataKey="botName"
                      type="category"
                      width={100}
                      className="text-xs fill-muted-foreground"
                    />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Bar dataKey="messages" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No message data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2: Provider Breakdown + Document Stats */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Provider Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              AI Provider Usage
            </CardTitle>
            <CardDescription>Requests by provider (all time)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              {stats.providerBreakdown.length > 0 ? (
                <div className="flex items-center gap-6 h-full">
                  <ResponsiveContainer width="50%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.providerBreakdown}
                        dataKey="count"
                        nameKey="provider"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        innerRadius={50}
                        paddingAngle={2}
                      >
                        {stats.providerBreakdown.map((entry) => (
                          <Cell
                            key={entry.provider}
                            fill={PROVIDER_COLORS[entry.provider] ?? 'hsl(var(--muted-foreground))'}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={CHART_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-3 flex-1">
                    {stats.providerBreakdown.map((entry) => (
                      <div key={entry.provider} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{
                              backgroundColor:
                                PROVIDER_COLORS[entry.provider] ?? 'hsl(var(--muted-foreground))',
                            }}
                          />
                          <span className="text-sm font-medium capitalize">{entry.provider}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{entry.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No provider usage data yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Document Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Knowledge Base Status
            </CardTitle>
            <CardDescription>Documents per bot</CardDescription>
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
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {bot.processed}/{bot.totalDocs} processed
                          </Badge>
                        </div>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground">
                No documents uploaded yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Bots Table */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Bots</CardTitle>
          <CardDescription>Ranked by number of conversations</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.topBots.length > 0 ? (
            <div className="space-y-4">
              {stats.topBots.map((bot, index) => (
                <div
                  key={bot.name}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                      {index + 1}
                    </span>
                    <span className="font-medium">{bot.name}</span>
                  </div>
                  <span className="text-muted-foreground">{bot.conversations} conversations</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              No bot activity yet. Create a bot and start conversations to see analytics.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Knowledge Gaps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-orange-500" />
            Knowledge Gaps
          </CardTitle>
          <CardDescription>
            Questions your bots couldn't answer — add docs to fill these gaps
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
              <p className="text-xs mt-1">Gaps appear when your bot can't answer a question.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
