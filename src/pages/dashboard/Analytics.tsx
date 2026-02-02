import { StatsCard } from '@/components/dashboard/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAnalytics } from '@/hooks/useAnalytics';
import { BarChart3, Loader2, MessageSquare, TrendingUp, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function Analytics() {
    const { data, isLoading } = useAnalytics();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin" />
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
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Analytics</h1>
                <p className="text-muted-foreground">
                    Monitor your chatbot performance and user engagement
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

            {/* Charts */}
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
                                        <XAxis
                                            dataKey="date"
                                            className="text-xs fill-muted-foreground"
                                        />
                                        <YAxis className="text-xs fill-muted-foreground" />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'hsl(var(--background))',
                                                border: '1px solid hsl(var(--border))',
                                                borderRadius: '8px',
                                            }}
                                        />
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
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'hsl(var(--background))',
                                                border: '1px solid hsl(var(--border))',
                                                borderRadius: '8px',
                                            }}
                                        />
                                        <Bar
                                            dataKey="messages"
                                            fill="hsl(var(--primary))"
                                            radius={[0, 4, 4, 0]}
                                        />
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
                                    <span className="text-muted-foreground">
                                        {bot.conversations} conversations
                                    </span>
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
        </div>
    );
}
