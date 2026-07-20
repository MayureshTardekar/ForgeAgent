import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  useCreateWebhook,
  useDeleteWebhook,
  useToggleWebhook,
  useWebhooks,
  WEBHOOK_EVENTS,
} from '@/hooks/useWebhooks';
import { Globe, Plus, Trash2, Webhook } from 'lucide-react';
import { useState } from 'react';

function AddWebhookDialog({ onClose }: { onClose: () => void }) {
  const [url, setUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const createWebhook = useCreateWebhook();

  const toggleEvent = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event],
    );
  };

  const handleSave = () => {
    if (!url.trim() || selectedEvents.length === 0) return;
    createWebhook.mutate(
      { url: url.trim(), events: selectedEvents, secret: secret.trim() || undefined },
      { onSuccess: onClose },
    );
  };

  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Webhook</DialogTitle>
          <DialogDescription>
            We'll send a POST request to your URL when selected events occur.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="webhook-url">Endpoint URL</Label>
            <Input
              id="webhook-url"
              placeholder="https://your-server.com/webhook"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="webhook-secret">Secret (optional)</Label>
            <Input
              id="webhook-secret"
              placeholder="Used to verify webhook signatures"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="space-y-2">
            <Label>Events</Label>
            <div className="space-y-2">
              {WEBHOOK_EVENTS.map((event) => (
                <label
                  key={event.value}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border/70 bg-muted/20 p-3 transition-colors hover:bg-muted/45"
                >
                  <input
                    type="checkbox"
                    checked={selectedEvents.includes(event.value)}
                    onChange={() => toggleEvent(event.value)}
                    className="h-4 w-4 rounded border-input"
                  />
                  <div>
                    <span className="text-sm font-medium">{event.label}</span>
                    <p className="text-xs text-muted-foreground">{event.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            onClick={handleSave}
            disabled={!url.trim() || selectedEvents.length === 0 || createWebhook.isPending}
          >
            {createWebhook.isPending ? 'Saving...' : 'Add Webhook'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function WebhooksCard() {
  const { data: webhooks = [], isLoading } = useWebhooks();
  const toggleWebhook = useToggleWebhook();
  const deleteWebhook = useDeleteWebhook();
  const [showAdd, setShowAdd] = useState(false);

  const eventLabelMap = Object.fromEntries(
    WEBHOOK_EVENTS.map((e) => [e.value, e.label]),
  );

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-primary" />
                Webhook Integrations
              </CardTitle>
              <CardDescription>
                Send real-time notifications to external services (Slack, Discord, Zapier, etc.)
              </CardDescription>
            </div>
            <Button size="sm" onClick={() => setShowAdd(true)}>
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add Webhook
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
          ) : webhooks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Webhook className="h-8 w-8 mb-2 opacity-30" />
              <p className="text-sm">No webhooks configured yet.</p>
              <p className="text-xs mt-1">Add a webhook to receive event notifications.</p>
            </div>
          ) : (
            webhooks.map((wh) => (
              <div
                key={wh.id}
                className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/20 p-4 transition-colors hover:bg-muted/45"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono truncate max-w-[300px]">
                      {wh.url}
                    </span>
                    <Badge
                      variant={wh.is_active ? 'default' : 'secondary'}
                      className="text-[10px] h-4 px-1"
                    >
                      {wh.is_active ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                  <div className="flex gap-1 mt-1.5 flex-wrap">
                    {wh.events.map((ev) => (
                      <Badge key={ev} variant="outline" className="text-[10px] h-4 px-1">
                        {eventLabelMap[ev] ?? ev}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4 shrink-0">
                  <Switch
                    checked={wh.is_active}
                    onCheckedChange={(val) =>
                      toggleWebhook.mutate({ id: wh.id, is_active: val })
                    }
                    disabled={toggleWebhook.isPending}
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    disabled={deleteWebhook.isPending}
                    onClick={() => deleteWebhook.mutate(wh.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {showAdd && <AddWebhookDialog onClose={() => setShowAdd(false)} />}
    </>
  );
}
