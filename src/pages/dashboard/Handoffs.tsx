import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Handoff, useHandoffs } from '@/hooks/useHandoffs';
import { CheckCircle2, Clock, Loader2, MessageSquare } from 'lucide-react';

export default function Handoffs() {
  const { handoffs, isLoading, updateStatus } = useHandoffs();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const pendingHandoffs = handoffs?.filter((h) => h.status === 'pending') || [];
  const inProgressHandoffs = handoffs?.filter((h) => h.status === 'in_progress') || [];
  const resolvedHandoffs = handoffs?.filter((h) => h.status === 'resolved') || [];

  const HandoffCard = ({ handoff }: { handoff: Handoff }) => (
    <Card className="mb-4">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              {handoff.bot_name || 'Unknown Bot'}
            </CardTitle>
            <CardDescription>
              Requested {new Date(handoff.created_at).toLocaleString()}
            </CardDescription>
          </div>
          <Badge
            variant={
              handoff.status === 'pending'
                ? 'destructive'
                : handoff.status === 'in_progress'
                ? 'default'
                : 'secondary'
            }
          >
            {handoff.status.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-muted p-3 rounded-md text-sm">
            <span className="font-semibold block mb-1">Reason:</span>
            {handoff.reason || 'No reason provided'}
          </div>
          
          <div className="flex gap-2 justify-end">
            {handoff.status === 'pending' && (
              <Button
                size="sm"
                onClick={() => updateStatus.mutate({ id: handoff.id, status: 'in_progress' })}
              >
                Take Over
              </Button>
            )}
            {handoff.status === 'in_progress' && (
              <Button
                size="sm"
                variant="outline"
                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                onClick={() => updateStatus.mutate({ id: handoff.id, status: 'resolved' })}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Mark Resolved
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Human Handoffs</h1>
          <p className="text-muted-foreground">
            Manage conversations that require human intervention
          </p>
        </div>
        <div className="flex gap-4">
          <div className="bg-card border rounded-lg p-3 text-center min-w-[100px]">
            <div className="text-2xl font-bold text-destructive">{pendingHandoffs.length}</div>
            <div className="text-xs text-muted-foreground">Pending</div>
          </div>
          <div className="bg-card border rounded-lg p-3 text-center min-w-[100px]">
            <div className="text-2xl font-bold text-primary">{inProgressHandoffs.length}</div>
            <div className="text-xs text-muted-foreground">Active</div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-[400px]">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="active">In Progress</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {pendingHandoffs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle2 className="mx-auto h-12 w-12 mb-4 opacity-20" />
              <p>No pending handoff requests</p>
            </div>
          ) : (
            pendingHandoffs.map((h) => <HandoffCard key={h.id} handoff={h} />)
          )}
        </TabsContent>

        <TabsContent value="active" className="mt-6">
          {inProgressHandoffs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="mx-auto h-12 w-12 mb-4 opacity-20" />
              <p>No active conversations</p>
            </div>
          ) : (
            inProgressHandoffs.map((h) => <HandoffCard key={h.id} handoff={h} />)
          )}
        </TabsContent>

        <TabsContent value="resolved" className="mt-6">
          {resolvedHandoffs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle2 className="mx-auto h-12 w-12 mb-4 opacity-20" />
              <p>No past resolved requests</p>
            </div>
          ) : (
            resolvedHandoffs.map((h) => <HandoffCard key={h.id} handoff={h} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
