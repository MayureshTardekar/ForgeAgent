import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  useActions,
  useCreateAction,
  useDeleteAction,
  useUpdateAction,
  type BotAction,
} from '@/hooks/useActions';
import { Loader2, Plus, Trash2, Zap } from 'lucide-react';
import { useState } from 'react';

interface ActionsManagerProps {
  botId: string;
}

const EMPTY_ACTION = {
  name: '',
  description: '',
  api_url: '',
  method: 'GET',
  headers: {} as Record<string, string>,
  params_schema: {
    type: 'object',
    properties: {},
    required: [] as string[],
  } as Record<string, unknown>,
};

function ActionForm({
  botId,
  action,
  onClose,
}: {
  botId: string;
  action?: BotAction;
  onClose: () => void;
}) {
  const createAction = useCreateAction();
  const updateAction = useUpdateAction();

  const [name, setName] = useState(action?.name ?? '');
  const [description, setDescription] = useState(action?.description ?? '');
  const [apiUrl, setApiUrl] = useState(action?.api_url ?? '');
  const [method, setMethod] = useState(action?.method ?? 'GET');
  const [headersStr, setHeadersStr] = useState(
    action?.headers ? JSON.stringify(action.headers, null, 2) : '{}',
  );
  const [paramsStr, setParamsStr] = useState(() => {
    if (action?.params_schema && Object.keys(action.params_schema).length > 0) {
      return JSON.stringify(action.params_schema, null, 2);
    }
    return JSON.stringify(EMPTY_ACTION.params_schema, null, 2);
  });

  const handleSubmit = () => {
    if (!name.trim() || !description.trim() || !apiUrl.trim()) return;

    let headers: Record<string, string> = {};
    let params_schema: Record<string, unknown> = {};

    try {
      headers = JSON.parse(headersStr);
    } catch {
      headers = {};
    }
    try {
      params_schema = JSON.parse(paramsStr);
    } catch {
      params_schema = EMPTY_ACTION.params_schema;
    }

    if (action) {
      updateAction.mutate(
        { id: action.id, botId, name, description, api_url: apiUrl, method, headers, params_schema },
        { onSuccess: onClose },
      );
    } else {
      createAction.mutate(
        { bot_id: botId, name, description, api_url: apiUrl, method, headers, params_schema, is_active: true },
        { onSuccess: onClose },
      );
    }
  };

  const isPending = createAction.isPending || updateAction.isPending;

  return (
    <Card className="border-primary/30">
      <CardContent className="pt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Action Name</Label>
            <Input
              placeholder="check_order_status"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>HTTP Method</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GET">GET</SelectItem>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="PUT">PUT</SelectItem>
                <SelectItem value="DELETE">DELETE</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Description (tells the AI when to use this action)</Label>
          <Input
            placeholder="Check the status of a customer order by order ID"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>API URL</Label>
          <Input
            placeholder="https://api.example.com/orders/{order_id}"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Use {'{'} {'}'} placeholders for parameters, e.g. /orders/{'{order_id}'}
          </p>
        </div>

        <div className="space-y-2">
          <Label>Parameters (JSON Schema)</Label>
          <Textarea
            className="font-mono text-xs min-h-[100px]"
            value={paramsStr}
            onChange={(e) => setParamsStr(e.target.value)}
            placeholder='{"type":"object","properties":{"order_id":{"type":"string","description":"Order ID"}},"required":["order_id"]}'
          />
        </div>

        <div className="space-y-2">
          <Label>Headers (JSON)</Label>
          <Textarea
            className="font-mono text-xs min-h-[60px]"
            value={headersStr}
            onChange={(e) => setHeadersStr(e.target.value)}
            placeholder='{"Authorization": "Bearer YOUR_API_KEY"}'
          />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending || !name.trim() || !description.trim() || !apiUrl.trim()}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {action ? 'Update' : 'Create'} Action
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function ActionsManager({ botId }: ActionsManagerProps) {
  const { data: actions = [], isLoading } = useActions(botId);
  const deleteAction = useDeleteAction();
  const updateAction = useUpdateAction();
  const [showForm, setShowForm] = useState(false);
  const [editingAction, setEditingAction] = useState<BotAction | null>(null);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              AI Actions
            </CardTitle>
            <CardDescription>
              Define API actions your agent can execute during conversations
            </CardDescription>
          </div>
          <Button size="sm" onClick={() => { setEditingAction(null); setShowForm(true); }}>
            <Plus className="h-4 w-4 mr-1" />
            Add Action
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {(showForm || editingAction) && (
          <ActionForm
            botId={botId}
            action={editingAction ?? undefined}
            onClose={() => { setShowForm(false); setEditingAction(null); }}
          />
        )}

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : actions.length === 0 && !showForm ? (
          <div className="text-center py-8 text-muted-foreground">
            <Zap className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No actions configured yet.</p>
            <p className="text-xs mt-1">
              Actions let your agent call external APIs—check orders, book appointments, look up data, and more.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {actions.map((action) => (
              <div
                key={action.id}
                className="flex items-center justify-between gap-2 rounded-lg border p-3"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Switch
                    checked={action.is_active}
                    onCheckedChange={(checked) =>
                      updateAction.mutate({ id: action.id, botId, is_active: checked })
                    }
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium truncate">{action.name}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5">
                        {action.method}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{action.description}</p>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => { setEditingAction(action); setShowForm(false); }}
                  >
                    <span className="text-xs">Edit</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => deleteAction.mutate({ id: action.id, botId })}
                    disabled={deleteAction.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
