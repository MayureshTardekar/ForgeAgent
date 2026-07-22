import { exportAnalyticsCSV, useAnalytics, type DateRange } from '@/hooks/useAnalytics';
import { useKnowledgeGaps } from '@/hooks/useKnowledgeGaps';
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
  gemini: '#9b2b1f',
  groq: '#775651',
  openai: '#705d2e',
  claude: '#534341',
};

const CHART_STYLE = {
  backgroundColor: 'var(--md-sys-color-surface-container-high)',
  border: '1px solid var(--md-sys-color-outline-variant)',
  borderRadius: '12px',
  padding: '8px 12px',
  fontSize: '13px',
  color: 'var(--md-sys-color-on-surface)',
};

const DATE_OPTIONS: { label: string; value: DateRange }[] = [
  { label: '7 days', value: 7 },
  { label: '30 days', value: 30 },
  { label: '90 days', value: 90 },
  { label: 'All time', value: 0 },
];

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">{title}</h2>
          {description ? (
            <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              {description}
            </p>
          ) : null}
        </div>
      </div>
      <div className="md-card__body">{children}</div>
    </section>
  );
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="grid h-[280px] place-items-center md-typescale-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
      {label}
    </div>
  );
}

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

  const rangeLabel = dateRange > 0 ? `Last ${dateRange} days` : 'All time';
  const primary = 'var(--md-sys-color-primary)';

  return (
    <div className="md-stack-lg pb-20">
      <PageHeader
        eyebrow="Analytics"
        title="Usage signals"
        description="Traffic, quality, knowledge coverage, and where visitors still need help."
        actions={
          <div className="flex w-full min-w-0 flex-wrap items-center gap-2">
            <div
              className="flex max-w-full flex-wrap gap-1 rounded-full p-1"
              style={{ background: 'var(--md-sys-color-surface-container-high)' }}
            >
              {DATE_OPTIONS.map((opt) => (
                <md-text-button
                  key={opt.value}
                  type="button"
                  onClick={() => setDateRange(opt.value)}
                  style={
                    dateRange === opt.value
                      ? { background: 'var(--md-sys-color-surface)', borderRadius: 9999 }
                      : undefined
                  }
                >
                  {opt.label}
                </md-text-button>
              ))}
            </div>
            {data?.availableBots && data.availableBots.length > 0 && (
              <md-outlined-select
                label="Agent"
                value={botId}
                style={{ minWidth: '10rem' }}
                onChange={(event) => {
                  const value = (event.target as HTMLElement & { value?: string }).value;
                  if (value) setBotId(value);
                }}
              >
                <md-select-option value="all"><div slot="headline">All agents</div></md-select-option>
                {data.availableBots.map((bot) => (
                  <md-select-option key={bot.id} value={bot.id}>
                    <div slot="headline">{bot.name}</div>
                  </md-select-option>
                ))}
              </md-outlined-select>
            )}
            {data && (
              <md-outlined-button type="button" onClick={() => exportAnalyticsCSV(data)}>
                <md-icon slot="icon">download</md-icon>
                Export
              </md-outlined-button>
            )}
          </div>
        }
      />

      <section className="md-metric-grid">
        {[
          { label: 'Conversations', value: stats.totalConversations.toLocaleString(), meta: rangeLabel },
          { label: 'Messages', value: stats.totalMessages.toLocaleString(), meta: 'Across agents' },
          { label: 'Avg / chat', value: String(stats.avgMessagesPerConversation), meta: 'Messages per chat' },
          { label: 'Satisfaction', value: `${stats.satisfactionRate}%`, meta: 'High confidence' },
          { label: 'Handoff rate', value: `${stats.handoffRate}%`, meta: `${stats.pendingHandoffs} pending` },
        ].map((m) => (
          <article key={m.label} className="md-metric">
            <p className="md-metric__value">{m.value}</p>
            <p className="md-metric__label">{m.label}</p>
            <p className="md-metric__meta">{m.meta}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Conversations over time" description="Daily new conversations">
          <div className="h-[280px]">
            {stats.conversationsByDay.some((d) => d.count > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.conversationsByDay}>
                  <defs>
                    <linearGradient id="convGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#9b2b1f" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#9b2b1f" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--md-sys-color-outline-variant)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                  <Tooltip contentStyle={CHART_STYLE} />
                  <Area type="monotone" dataKey="count" stroke="#9b2b1f" strokeWidth={2} fill="url(#convGradient)" name="Conversations" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="No conversation data yet" />
            )}
          </div>
        </ChartCard>

        <ChartCard title="Messages over time" description="Daily message volume">
          <div className="h-[280px]">
            {stats.messagesByDay.some((d) => d.count > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.messagesByDay}>
                  <defs>
                    <linearGradient id="msgGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#775651" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#775651" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--md-sys-color-outline-variant)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                  <Tooltip contentStyle={CHART_STYLE} />
                  <Area type="monotone" dataKey="count" stroke="#775651" strokeWidth={2} fill="url(#msgGradient)" name="Messages" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="No message data yet" />
            )}
          </div>
        </ChartCard>

        <ChartCard title="Messages by agent" description="Top five most active agents">
          <div className="h-[280px]">
            {stats.messagesByBot.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.messagesByBot} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--md-sys-color-outline-variant)" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                  <YAxis dataKey="botName" type="category" width={100} tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                  <Tooltip contentStyle={CHART_STYLE} />
                  <Bar dataKey="messages" radius={[0, 6, 6, 0]}>
                    {stats.messagesByBot.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={['#9b2b1f', '#c45a4c', '#775651', '#a08c88', '#d8c2be'][index] || primary} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="No message data yet" />
            )}
          </div>
        </ChartCard>

        <ChartCard title="Peak hours" description="Message activity by hour of day">
          <div className="h-[280px]">
            {stats.hourlyActivity.some((h) => h.count > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.hourlyActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--md-sys-color-outline-variant)" />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: 'var(--md-sys-color-on-surface-variant)' }} interval={2} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                  <Tooltip contentStyle={CHART_STYLE} />
                  <Bar dataKey="count" name="Messages" radius={[4, 4, 0, 0]}>
                    {stats.hourlyActivity.map((entry, index) => {
                      const maxCount = Math.max(...stats.hourlyActivity.map((h) => h.count));
                      const intensity = maxCount > 0 ? entry.count / maxCount : 0;
                      return (
                        <Cell key={`hour-${index}`} fill={`rgba(155, 43, 31, ${0.15 + intensity * 0.85})`} />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart label="No activity data yet" />
            )}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="AI provider usage" description="Requests by provider">
          <div className="min-h-[240px]">
            {stats.providerBreakdown.length > 0 ? (
              <div className="flex h-full flex-col items-center gap-4 md:flex-row">
                <div className="h-[180px] w-full md:h-[220px] md:w-[50%]">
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
                          <Cell key={entry.provider} fill={PROVIDER_COLORS[entry.provider] ?? '#a08c88'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={CHART_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-3 w-full">
                  {stats.providerBreakdown.map((entry) => {
                    const total = stats.providerBreakdown.reduce((s, e) => s + e.count, 0);
                    const pct = total > 0 ? Math.round((entry.count / total) * 100) : 0;
                    return (
                      <div key={entry.provider}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="md-typescale-label-large capitalize">{entry.provider}</span>
                          <span className="md-typescale-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                            {entry.count} ({pct}%)
                          </span>
                        </div>
                        <md-linear-progress value={pct / 100} />
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <EmptyChart label="No provider usage data yet" />
            )}
          </div>
        </ChartCard>

        <ChartCard title="Knowledge base status" description="Documents per agent">
          {stats.documentStats.length > 0 ? (
            <div className="space-y-4">
              {stats.documentStats.map((bot) => {
                const pct = bot.totalDocs > 0 ? bot.processed / bot.totalDocs : 0;
                return (
                  <div key={bot.botName}>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="md-typescale-label-large">{bot.botName}</span>
                      <span className="md-chip">
                        {bot.processed}/{bot.totalDocs} processed
                      </span>
                    </div>
                    <md-linear-progress value={pct} />
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyChart label="No documents uploaded yet" />
          )}
        </ChartCard>

        <ChartCard title="Top performing agents" description="Ranked by conversations">
          {stats.topBots.length > 0 ? (
            <div className="space-y-3">
              {stats.topBots.map((bot, index) => {
                const maxConv = stats.topBots[0]?.conversations || 1;
                const pct = (bot.conversations / maxConv) * 100;
                return (
                  <div key={bot.name} className="flex items-center gap-3">
                    <span
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full md-typescale-label-medium"
                      style={{ background: 'var(--md-sys-color-primary)', color: 'var(--md-sys-color-on-primary)' }}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex justify-between gap-2">
                        <span className="md-typescale-label-large truncate">{bot.name}</span>
                        <span className="md-typescale-body-small shrink-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                          {bot.conversations} chats
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--md-sys-color-surface-container-highest)' }}>
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--md-sys-color-primary)' }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyChart label="No agent activity yet" />
          )}
        </ChartCard>

        <ChartCard title="Top queries" description="Most frequent visitor questions">
          {stats.topQueries && stats.topQueries.length > 0 ? (
            <div className="space-y-3">
              {stats.topQueries.map((q, index) => {
                const maxCount = stats.topQueries[0]?.count || 1;
                const pct = (q.count / maxCount) * 100;
                return (
                  <div key={index}>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="md-typescale-body-medium truncate pr-2">{q.query}</span>
                      <span className="md-chip shrink-0">{q.count}</span>
                    </div>
                    <md-linear-progress value={pct / 100} />
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyChart label="No queries available yet" />
          )}
        </ChartCard>
      </div>

      <ChartCard
        title="Knowledge gaps"
        description="Questions agents could not answer — add sources to close these gaps."
      >
        {gapData && gapData.stats.total > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="md-chip md-chip--error">{gapData.stats.unanswered} unanswered</span>
            <span className="md-chip md-chip--warning">{gapData.stats.low} low confidence</span>
          </div>
        )}
        {gapData && gapData.gaps.length > 0 ? (
          <div className="md-list max-h-[24rem] overflow-y-auto">
            {gapData.gaps.map((gap) => (
              <div key={gap.id} className="md-list-item">
                <span className="md-list-item__icon md-list-item__icon--warning">
                  <md-icon>help</md-icon>
                </span>
                <span className="min-w-0">
                  <span className="md-list-item__title block truncate">{gap.content}</span>
                  <span className="md-list-item__support block">
                    {gap.bot_name} · {gap.confidence} · {new Date(gap.created_at).toLocaleDateString()}
                  </span>
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid place-items-center gap-2 py-10" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            <md-icon style={{ fontSize: 36, opacity: 0.35 }}>help</md-icon>
            <p className="md-typescale-body-large m-0">No knowledge gaps detected yet</p>
            <p className="md-typescale-body-medium m-0">Gaps appear when an agent cannot answer a question.</p>
          </div>
        )}
      </ChartCard>
    </div>
  );
}
