import {
  useActions,
  useCreateAction,
  useDeleteAction,
  useUpdateAction,
  type BotAction,
} from '@/hooks/useActions';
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
    <section
      className="md-card md-card--outlined"
      style={{ boxShadow: 'inset 0 0 0 1px var(--md-sys-color-primary)' }}
    >
      <div className="md-card__body md-stack">
        <div className="grid gap-3 sm:grid-cols-2">
          <md-filled-text-field
            label="Action name"
            placeholder="check_order_status"
            value={name}
            style={{ width: '100%' }}
            onInput={(event) => setName((event.target as HTMLInputElement).value)}
          />
          <md-outlined-select
            label="HTTP method"
            value={method}
            onChange={(event) => {
              const value = (event.target as HTMLElement & { value?: string }).value;
              if (value) setMethod(value);
            }}
          >
            {['GET', 'POST', 'PUT', 'DELETE'].map((m) => (
              <md-select-option key={m} value={m}>
                <div slot="headline">{m}</div>
              </md-select-option>
            ))}
          </md-outlined-select>
        </div>

        <md-filled-text-field
          label="Description (when AI should use this)"
          placeholder="Check the status of a customer order by order ID"
          value={description}
          style={{ width: '100%' }}
          onInput={(event) => setDescription((event.target as HTMLInputElement).value)}
        />

        <md-filled-text-field
          label="API URL"
          placeholder="https://api.example.com/orders/{order_id}"
          value={apiUrl}
          style={{ width: '100%' }}
          supporting-text="Use {placeholders} for parameters"
          onInput={(event) => setApiUrl((event.target as HTMLInputElement).value)}
        />

        <md-filled-text-field
          label="Parameters (JSON schema)"
          type="textarea"
          rows={4}
          value={paramsStr}
          style={{ width: '100%' }}
          onInput={(event) => setParamsStr((event.target as HTMLInputElement).value)}
        />

        <md-filled-text-field
          label="Headers (JSON)"
          type="textarea"
          rows={3}
          value={headersStr}
          style={{ width: '100%' }}
          onInput={(event) => setHeadersStr((event.target as HTMLInputElement).value)}
        />

        <div className="flex flex-wrap justify-end gap-2">
          <md-outlined-button type="button" onClick={onClose} disabled={isPending || undefined}>
            Cancel
          </md-outlined-button>
          <md-filled-button
            type="button"
            onClick={handleSubmit}
            disabled={isPending || !name.trim() || !description.trim() || !apiUrl.trim() || undefined}
          >
            {isPending ? 'Saving…' : action ? 'Update action' : 'Create action'}
          </md-filled-button>
        </div>
      </div>
    </section>
  );
}

export function ActionsManager({ botId }: ActionsManagerProps) {
  const { data: actions = [], isLoading } = useActions(botId);
  const deleteAction = useDeleteAction();
  const updateAction = useUpdateAction();
  const [showForm, setShowForm] = useState(false);
  const [editingAction, setEditingAction] = useState<BotAction | null>(null);

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">AI actions</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Define API actions your agent can execute during conversations
          </p>
        </div>
        <md-filled-tonal-button
          type="button"
          onClick={() => {
            setEditingAction(null);
            setShowForm(true);
          }}
        >
          <md-icon slot="icon">add</md-icon>
          Add action
        </md-filled-tonal-button>
      </div>
      <div className="md-card__body md-stack">
        {(showForm || editingAction) && (
          <ActionForm
            botId={botId}
            action={editingAction ?? undefined}
            onClose={() => {
              setShowForm(false);
              setEditingAction(null);
            }}
          />
        )}

        {isLoading ? (
          <div className="grid place-items-center py-8">
            <md-circular-progress indeterminate />
          </div>
        ) : actions.length === 0 && !showForm ? (
          <div className="grid place-items-center gap-2 py-10 text-center">
            <span className="md-metric__icon"><md-icon>bolt</md-icon></span>
            <p className="md-typescale-body-large m-0">No actions configured yet</p>
            <p className="md-typescale-body-medium m-0 max-w-md" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Actions let your agent call external APIs—check orders, book appointments, look up data, and more.
            </p>
          </div>
        ) : (
          <div className="md-list">
            {actions.map((action) => (
              <div key={action.id} className="md-list-item" style={{ cursor: 'default' }}>
                <md-switch
                  selected={!!action.is_active}
                  aria-label={action.is_active ? `Disable ${action.name}` : `Enable ${action.name}`}
                  onChange={() =>
                    updateAction.mutate({ id: action.id, botId, is_active: !action.is_active })
                  }
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="md-list-item__title font-mono">{action.name}</span>
                    <span className="md-chip">{action.method}</span>
                  </div>
                  <p className="md-list-item__support m-0 truncate">{action.description}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <md-text-button
                    type="button"
                    onClick={() => {
                      setEditingAction(action);
                      setShowForm(false);
                    }}
                  >
                    Edit
                  </md-text-button>
                  <md-icon-button
                    type="button"
                    aria-label={`Delete ${action.name}`}
                    disabled={deleteAction.isPending || undefined}
                    onClick={() => deleteAction.mutate({ id: action.id, botId })}
                  >
                    <md-icon>delete</md-icon>
                  </md-icon-button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
