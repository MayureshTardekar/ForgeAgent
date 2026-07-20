import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Cpu, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ─── Types ───────────────────────────────────────────────────

interface PlanRow {
  plan: 'free' | 'pro' | 'premium';
  daily_limit: number;
}

interface UsageByProvider {
  provider: string;
  count: number;
}

// ─── Hook ─────────────────────────────────────────────────────

function useUsageData() {
  return useQuery({
    queryKey: ['usage-today'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const since = new Date();
      since.setHours(0, 0, 0, 0);

      // Fetch plan + usage in parallel
      const [planRes, logsRes] = await Promise.all([
        supabase
          .from('user_plans')
          .select('plan, daily_limit')
          .eq('user_id', user.id)
          .single(),
        supabase
          .from('usage_logs')
          .select('provider_used')
          .eq('user_id', user.id)
          .eq('request_type', 'chat')
          .gte('created_at', since.toISOString()),
      ]);

      const planData = planRes.data ?? { plan: 'free', daily_limit: 50 };
      const plan: PlanRow = {
        plan: (planData.plan as PlanRow['plan']) ?? 'free',
        daily_limit: planData.daily_limit ?? 50,
      };
      const logs: { provider_used: string | null }[] = logsRes.data ?? [];

      // Aggregate by provider
      const byProvider: Record<string, number> = {};
      for (const log of logs) {
        const p = log.provider_used ?? 'unknown';
        byProvider[p] = (byProvider[p] ?? 0) + 1;
      }

      const providerBreakdown: UsageByProvider[] = Object.entries(byProvider).map(
        ([provider, count]) => ({ provider, count }),
      );

      return {
        plan: plan.plan,
        dailyLimit: plan.daily_limit,
        usedToday: logs.length,
        providerBreakdown,
      };
    },
    refetchInterval: 60_000, // refresh every minute
  });
}

// ─── Helper ──────────────────────────────────────────────────

const PLAN_COLORS = {
  free: 'secondary',
  pro: 'default',
  premium: 'outline',
} as const;

const PLAN_LABELS = {
  free: 'Free',
  pro: 'Pro',
  premium: 'Premium',
} as const;

const PROVIDER_ICONS: Record<string, string> = {
  gemini: '✦',
  groq: '⚡',
  openai: '◎',
  claude: '◈',
};

// ─── Component ────────────────────────────────────────────────

export function UsageCard() {
  const { data, isLoading } = useUsageData();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48 mt-1" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-2 w-full rounded-full" />
          <Skeleton className="h-4 w-40" />
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const { plan, dailyLimit, usedToday, providerBreakdown } = data;
  const isPremium = plan === 'premium';
  const pct = isPremium ? 0 : Math.min(100, (usedToday / dailyLimit) * 100);
  const isNearLimit = pct >= 80;
  const isAtLimit = pct >= 100;

  return (
    <Card className={isNearLimit && !isPremium ? 'border-yellow-400/60' : 'bg-foreground text-background'}>
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Cpu className="h-4 w-4" />
            </span>
            AI Usage Today
          </CardTitle>
          <CardDescription className={isNearLimit && !isPremium ? '' : 'text-background/45'}>Daily chat request usage</CardDescription>
        </div>
        <Badge variant={PLAN_COLORS[plan]} className="capitalize">
          {PLAN_LABELS[plan]}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress bar */}
        {!isPremium ? (
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span
                className={
                  isAtLimit
                    ? 'text-destructive font-medium'
                    : isNearLimit
                      ? 'text-yellow-600 dark:text-yellow-400 font-medium'
                      : isNearLimit && !isPremium ? 'text-muted-foreground' : 'text-background/55'
                }
              >
                {usedToday} / {dailyLimit} requests
              </span>
              <span className={isNearLimit && !isPremium ? 'text-muted-foreground text-xs' : 'text-background/35 text-xs'}>resets daily</span>
            </div>
            <Progress
              value={pct}
              className={
                isAtLimit
                  ? '[&>div]:bg-destructive'
                  : isNearLimit
                    ? '[&>div]:bg-yellow-500'
                    : ''
              }
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Zap className="h-4 w-4 text-primary" />
            <span>
              <span className="font-medium text-foreground">{usedToday}</span> requests today — unlimited on Premium
            </span>
          </div>
        )}

        {/* Provider breakdown */}
        {providerBreakdown.length > 0 && (
          <div className="space-y-1">
            <p className={isNearLimit && !isPremium ? 'text-xs text-muted-foreground font-medium uppercase tracking-wide' : 'text-xs text-background/35 font-medium uppercase tracking-wide'}>
              By Provider
            </p>
            <div className="flex flex-wrap gap-2">
              {providerBreakdown.map(({ provider, count }) => (
                <span
                  key={provider}
                  className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium"
                >
                  <span>{PROVIDER_ICONS[provider] ?? '•'}</span>
                  <span className="capitalize">{provider}</span>
                  <span className="text-muted-foreground">×{count}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Upgrade CTA */}
        {isNearLimit && !isPremium && (
          <Button
            size="sm"
            variant="outline"
            className="w-full gap-1 text-xs"
            onClick={() => navigate('/dashboard/settings')}
          >
            Upgrade for more requests
            <ArrowUpRight className="h-3 w-3" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
