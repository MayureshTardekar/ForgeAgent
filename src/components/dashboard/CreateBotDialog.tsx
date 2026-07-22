import { botTemplates, type TemplateType } from '@/lib/templates';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';

interface CreateBotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateBot: (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
    personality: string;
    primary_color: string;
  }) => void;
}

const TEMPLATE_ICONS: Record<string, string> = {
  Headphones: 'headset_mic',
  TrendingUp: 'trending_up',
  UserPlus: 'person_add',
  HelpCircle: 'help',
  Target: 'track_changes',
  MessageSquare: 'chat',
  Calendar: 'calendar_month',
  Sparkles: 'auto_awesome',
};

const STEPS = ['Template', 'Details', 'Personality', 'Review'] as const;

const PERSONALITIES = [
  { id: 'professional', label: 'Professional', desc: 'Formal and business-oriented' },
  { id: 'friendly', label: 'Friendly', desc: 'Warm and approachable' },
  { id: 'concise', label: 'Concise', desc: 'Short and to-the-point' },
  { id: 'enthusiastic', label: 'Enthusiastic', desc: 'Energetic and engaging' },
] as const;

const THEME_COLORS = [
  { id: '#c53628', label: 'Forge Coral' },
  { id: '#6366f1', label: 'Indigo' },
  { id: '#0ea5e9', label: 'Sky' },
  { id: '#10b981', label: 'Emerald' },
  { id: '#f59e0b', label: 'Amber' },
  { id: '#ef4444', label: 'Red' },
  { id: '#8b5cf6', label: 'Violet' },
  { id: '#ec4899', label: 'Pink' },
  { id: '#1a1110', label: 'Charcoal' },
];

export function CreateBotDialog({ open, onOpenChange, onCreateBot }: CreateBotDialogProps) {
  const dialogRef = useRef<HTMLElement & { open: boolean }>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType | null>(null);
  const [name, setName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [personality, setPersonality] = useState('professional');
  const [themeColor, setThemeColor] = useState('#c53628');

  const currentStep = STEPS[stepIndex];
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const resetState = () => {
    setStepIndex(0);
    setSelectedTemplate(null);
    setName('');
    setWelcomeMessage('');
    setPersonality('professional');
    setThemeColor('#c53628');
  };

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    el.open = open;
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;

    const handleClose = () => {
      resetState();
      onOpenChange(false);
    };

    el.addEventListener('close', handleClose);
    el.addEventListener('cancel', handleClose);
    return () => {
      el.removeEventListener('close', handleClose);
      el.removeEventListener('cancel', handleClose);
    };
  }, [onOpenChange]);

  const handleTemplateSelect = (templateId: TemplateType) => {
    setSelectedTemplate(templateId);
    const template = botTemplates.find((t) => t.id === templateId);
    if (template) {
      setName(`My ${template.name}`);
      setWelcomeMessage(`Hello! I'm your ${template.name}. How can I help you today?`);
    }
    // Stay on template step until Next — keeps dialog size stable
  };

  const handleCreate = () => {
    if (selectedTemplate && name) {
      onCreateBot({
        name,
        template_type: selectedTemplate,
        welcome_message: welcomeMessage,
        personality,
        primary_color: themeColor,
      });
      resetState();
      onOpenChange(false);
    }
  };

  const closeDialog = () => {
    resetState();
    onOpenChange(false);
  };

  const canGoNext =
    (currentStep === 'Template' && !!selectedTemplate) ||
    (currentStep === 'Details' && name.trim().length > 0) ||
    currentStep === 'Personality' ||
    currentStep === 'Review';

  const titles: Record<(typeof STEPS)[number], string> = {
    Template: 'Choose a template',
    Details: 'Name your agent',
    Personality: 'Personality & theme',
    Review: 'Review & create',
  };

  const descriptions: Record<(typeof STEPS)[number], string> = {
    Template: 'Pick a template to get started quickly.',
    Details: 'Give your agent a name and welcome message.',
    Personality: 'Choose how your agent communicates and looks.',
    Review: 'Confirm the setup, then create the agent.',
  };

  return (
    <md-dialog
      ref={dialogRef as never}
      className="create-agent-dialog"
      style={{
        // Force host size so Material Web cannot shrink/grow with step content
        width: 'min(92vw, 40rem)',
        maxWidth: 'min(92vw, 40rem)',
        minWidth: 'min(92vw, 40rem)',
      }}
    >
      <div slot="headline" className="md-typescale-headline-small">
        {titles[currentStep]}
      </div>

      <div slot="content" className="create-agent-dialog__body">
        <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          {descriptions[currentStep]}
        </p>

        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-2">
            {STEPS.map((step, index) => (
              <span
                key={step}
                className="md-typescale-label-medium inline-flex items-center gap-1"
                style={{
                  color: index <= stepIndex
                    ? 'var(--md-sys-color-on-surface)'
                    : 'var(--md-sys-color-on-surface-variant)',
                  opacity: index <= stepIndex ? 1 : 0.55,
                }}
              >
                <span
                  className="grid h-6 w-6 place-items-center rounded-full text-[11px] font-medium"
                  style={{
                    background: index < stepIndex
                      ? 'var(--md-sys-color-primary)'
                      : index === stepIndex
                        ? 'var(--md-sys-color-secondary-container)'
                        : 'var(--md-sys-color-surface-container-highest)',
                    color: index < stepIndex
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface)',
                  }}
                >
                  {index < stepIndex ? '✓' : index + 1}
                </span>
                <span className="hidden min-[460px]:inline">{step}</span>
              </span>
            ))}
          </div>
          <md-linear-progress value={progress / 100} aria-label="Create agent progress" />
        </div>

        {/* All panes stay mounted; only one visible — width/height stay constant */}
        <div className="create-agent-dialog__stage">
          <div className={cn('create-agent-dialog__pane', currentStep === 'Template' && 'is-active')}>
            <div className="grid grid-cols-1 gap-3 min-[440px]:grid-cols-2">
              {botTemplates.map((template) => {
                const iconName = TEMPLATE_ICONS[template.icon] ?? 'smart_toy';
                const selected = selectedTemplate === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => handleTemplateSelect(template.id)}
                    className={cn('flex flex-col items-start gap-2 rounded-2xl p-4 text-left transition-colors')}
                    style={{
                      background: selected
                        ? 'var(--md-sys-color-secondary-container)'
                        : 'var(--md-sys-color-surface-container-low)',
                      color: selected
                        ? 'var(--md-sys-color-on-secondary-container)'
                        : 'var(--md-sys-color-on-surface)',
                      boxShadow: selected
                        ? 'inset 0 0 0 2px var(--md-sys-color-primary)'
                        : 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <span
                      className="grid h-10 w-10 place-items-center rounded-xl"
                      style={{
                        background: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                      }}
                    >
                      <md-icon className="md-icon--md">{iconName}</md-icon>
                    </span>
                    <span className="md-typescale-title-medium">{template.name}</span>
                    <span className="md-typescale-body-small" style={{ opacity: 0.8 }}>
                      {template.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={cn('create-agent-dialog__pane', currentStep === 'Details' && 'is-active')}>
            <div className="grid gap-4 content-start">
              <md-filled-text-field
                label="Agent name"
                value={name}
                style={{ width: '100%' }}
                onInput={(event) => setName((event.target as HTMLInputElement).value)}
              />
              <md-filled-text-field
                label="Welcome message"
                type="textarea"
                rows={4}
                value={welcomeMessage}
                style={{ width: '100%' }}
                onInput={(event) => setWelcomeMessage((event.target as HTMLInputElement).value)}
              />
            </div>
          </div>

          <div className={cn('create-agent-dialog__pane', currentStep === 'Personality' && 'is-active')}>
            <div className="grid gap-5 content-start">
              <div className="grid gap-2">
                <p className="md-typescale-label-large m-0">Personality</p>
                <div className="grid grid-cols-1 gap-2 min-[440px]:grid-cols-2">
                  {PERSONALITIES.map((item) => {
                    const selected = personality === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPersonality(item.id)}
                        className="rounded-xl p-3 text-left"
                        style={{
                          background: selected
                            ? 'var(--md-sys-color-secondary-container)'
                            : 'var(--md-sys-color-surface-container-low)',
                          boxShadow: selected
                            ? 'inset 0 0 0 2px var(--md-sys-color-primary)'
                            : 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
                        }}
                      >
                        <p className="md-typescale-title-small m-0">{item.label}</p>
                        <p className="md-typescale-body-small m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                          {item.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid gap-2">
                <p className="md-typescale-label-large m-0">Theme color</p>
                <div className="flex flex-wrap gap-2">
                  {THEME_COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      title={color.label}
                      aria-label={color.label}
                      onClick={() => setThemeColor(color.id)}
                      className="h-9 w-9 rounded-full"
                      style={{
                        backgroundColor: color.id,
                        boxShadow: themeColor === color.id
                          ? '0 0 0 2px var(--md-sys-color-surface), 0 0 0 4px var(--md-sys-color-primary)'
                          : 'inset 0 0 0 1px rgba(0,0,0,0.12)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className={cn('create-agent-dialog__pane', currentStep === 'Review' && 'is-active')}>
            <div
              className="grid gap-3 content-start rounded-2xl p-4"
              style={{ background: 'var(--md-sys-color-surface-container-low)' }}
            >
              <ReviewRow label="Template" value={botTemplates.find((t) => t.id === selectedTemplate)?.name ?? selectedTemplate ?? '—'} />
              <ReviewRow label="Name" value={name} />
              <ReviewRow label="Personality" value={personality} />
              <div className="flex items-center justify-between gap-3">
                <span className="md-typescale-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>Theme</span>
                <span className="inline-flex items-center gap-2 md-typescale-body-medium">
                  <span className="h-4 w-4 rounded-full" style={{ backgroundColor: themeColor }} />
                  {THEME_COLORS.find((c) => c.id === themeColor)?.label}
                </span>
              </div>
              <div>
                <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Welcome message
                </p>
                <p
                  className="md-typescale-body-large mt-2 rounded-xl p-3"
                  style={{ background: 'var(--md-sys-color-surface)' }}
                >
                  {welcomeMessage || '(none)'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div slot="actions" className="flex flex-wrap gap-2">
        <md-text-button type="button" onClick={closeDialog}>
          Cancel
        </md-text-button>
        {stepIndex > 0 && (
          <md-outlined-button type="button" onClick={() => setStepIndex((i) => i - 1)}>
            <md-icon slot="icon">arrow_back</md-icon>
            Back
          </md-outlined-button>
        )}
        {currentStep === 'Review' ? (
          <md-filled-button type="button" onClick={handleCreate} disabled={!name.trim() || undefined}>
            <md-icon slot="icon">check</md-icon>
            Create agent
          </md-filled-button>
        ) : (
          <md-filled-button
            type="button"
            onClick={() => setStepIndex((i) => i + 1)}
            disabled={!canGoNext || undefined}
          >
            Next
            <md-icon slot="icon">arrow_forward</md-icon>
          </md-filled-button>
        )}
      </div>
    </md-dialog>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="md-typescale-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
        {label}
      </span>
      <span className="md-typescale-body-medium capitalize">{value}</span>
    </div>
  );
}
