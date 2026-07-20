import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { botTemplates, type TemplateType } from '@/lib/templates';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Headphones,
  HelpCircle,
  MessageSquare,
  Sparkles,
  Target,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';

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

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Headphones,
  TrendingUp,
  UserPlus,
  HelpCircle,
  Target,
  MessageSquare,
  Calendar,
  Sparkles,
};

const STEPS = ['Template', 'Details', 'Personality', 'Review'] as const;


const PERSONALITIES = [
  { id: 'professional', label: 'Professional', desc: 'Formal and business-oriented' },
  { id: 'friendly', label: 'Friendly', desc: 'Warm and approachable' },
  { id: 'concise', label: 'Concise', desc: 'Short and to-the-point' },
  { id: 'enthusiastic', label: 'Enthusiastic', desc: 'Energetic and engaging' },
] as const;

const THEME_COLORS = [
  { id: '#dfff68', label: 'Forge Lime' },
  { id: '#6366f1', label: 'Indigo' },
  { id: '#0ea5e9', label: 'Sky' },
  { id: '#10b981', label: 'Emerald' },
  { id: '#f59e0b', label: 'Amber' },
  { id: '#ef4444', label: 'Red' },
  { id: '#8b5cf6', label: 'Violet' },
  { id: '#ec4899', label: 'Pink' },
  { id: '#000000', label: 'Default' },
];

export function CreateBotDialog({ open, onOpenChange, onCreateBot }: CreateBotDialogProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType | null>(null);
  const [name, setName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [personality, setPersonality] = useState('professional');
  const [themeColor, setThemeColor] = useState('#dfff68');

  const currentStep = STEPS[stepIndex];
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const resetState = () => {
    setStepIndex(0);
    setSelectedTemplate(null);
    setName('');
    setWelcomeMessage('');
    setPersonality('professional');
    setThemeColor('#dfff68');
  };

  const handleTemplateSelect = (templateId: TemplateType) => {
    setSelectedTemplate(templateId);
    const template = botTemplates.find((t) => t.id === templateId);
    if (template) {
      setName(`My ${template.name}`);
      setWelcomeMessage(`Hello! I'm your ${template.name}. How can I help you today?`);
    }
    setStepIndex(1);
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

  const canGoNext =
    (currentStep === 'Template' && selectedTemplate) ||
    (currentStep === 'Details' && name.trim()) ||
    currentStep === 'Personality' ||
    currentStep === 'Review';

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) resetState();
        onOpenChange(v);
      }}
    >
      <DialogContent className="sm:max-w-[680px]">
        {/* Step indicator */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={cn(
                  'flex items-center gap-1 font-medium transition-colors',
                  i <= stepIndex ? 'text-foreground' : 'text-muted-foreground/50'
                )}
              >
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold border transition-colors',
                    i < stepIndex
                      ? 'bg-primary text-primary-foreground border-primary'
                      : i === stepIndex
                        ? 'border-primary bg-primary/20 text-foreground'
                        : 'border-muted-foreground/30 text-muted-foreground/50'
                  )}
                >
                  {i < stepIndex ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <span className="hidden min-[460px]:inline">{s}</span>
              </span>
            ))}
          </div>
          <Progress value={progress} className="h-1" />
        </div>

        <DialogHeader>
          <DialogTitle>
            {currentStep === 'Template' && 'Choose a Template'}
            {currentStep === 'Details' && 'Name your agent'}
            {currentStep === 'Personality' && 'Set Personality & Theme'}
            {currentStep === 'Review' && 'Review & Create'}
          </DialogTitle>
          <DialogDescription>
            {currentStep === 'Template' && 'Pick a template to get started quickly.'}
            {currentStep === 'Details' && 'Give your agent a name and welcome message.'}
            {currentStep === 'Personality' && 'Choose how your agent communicates and looks.'}
            {currentStep === 'Review' && 'Everything looks good? Hit create!'}
          </DialogDescription>
        </DialogHeader>

        {/* ── Step 1: Template ── */}
        {currentStep === 'Template' && (
          <div className="grid grid-cols-1 gap-3 py-4 min-[440px]:grid-cols-2">
            {botTemplates.map((template) => {
              const Icon = iconMap[template.icon];
              return (
                <button
                  key={template.id}
                  onClick={() => handleTemplateSelect(template.id)}
                  className={cn(
                    'group flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:bg-muted',
                    selectedTemplate === template.id && 'border-primary bg-primary/5'
                  )}
                >
                  <div className="app-icon-tile rounded-lg bg-primary p-2 text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">{template.name}</p>
                    <p className="text-xs text-muted-foreground">{template.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* ── Step 2: Details ── */}
        {currentStep === 'Details' && (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bot-name">Agent name</Label>
              <Input
                id="bot-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Customer support agent"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="welcome-message">Welcome Message</Label>
              <Textarea
                id="welcome-message"
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                placeholder="The first message your agent will send…"
                rows={3}
              />
            </div>
          </div>
        )}

        {/* ── Step 3: Personality & Theme ── */}
        {currentStep === 'Personality' && (
          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <Label>Personality</Label>
              <div className="grid grid-cols-1 gap-2 min-[440px]:grid-cols-2">
                {PERSONALITIES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPersonality(p.id)}
                    className={cn(
                      'rounded-lg border p-3 text-left transition-colors hover:bg-muted',
                      personality === p.id && 'border-primary bg-primary/5'
                    )}
                  >
                    <p className="text-sm font-medium">{p.label}</p>
                    <p className="text-xs text-muted-foreground">{p.desc}</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <Label>Theme Color</Label>
              <div className="flex flex-wrap gap-2">
                {THEME_COLORS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setThemeColor(c.id)}
                    className={cn(
                      'h-8 w-8 rounded-full border-2 transition-all hover:scale-110',
                      themeColor === c.id
                        ? 'border-foreground scale-110 ring-2 ring-primary/30'
                        : 'border-transparent'
                    )}
                    style={{ backgroundColor: c.id }}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 4: Review ── */}
        {currentStep === 'Review' && (
          <div className="space-y-4 py-4">
            <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Template</span>
                <Badge variant="secondary" className="capitalize">
                  {botTemplates.find((t) => t.id === selectedTemplate)?.name ?? selectedTemplate}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Name</span>
                <span className="text-sm font-medium">{name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Personality</span>
                <span className="text-sm font-medium capitalize">{personality}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Theme</span>
                <div className="flex items-center gap-2">
                  <span
                    className="h-4 w-4 rounded-full border"
                    style={{ backgroundColor: themeColor }}
                  />
                  <span className="text-sm">
                    {THEME_COLORS.find((c) => c.id === themeColor)?.label}
                  </span>
                </div>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Welcome Message</span>
                <p className="mt-1 text-sm bg-background rounded-md p-2 border">
                  {welcomeMessage || '(none)'}
                </p>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {stepIndex > 0 && (
            <Button variant="outline" onClick={() => setStepIndex((i) => i - 1)}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          )}
          {currentStep === 'Review' ? (
            <Button onClick={handleCreate} disabled={!name}>
              <Check className="h-4 w-4 mr-1" />
              Create agent
            </Button>
          ) : currentStep !== 'Template' ? (
            <Button onClick={() => setStepIndex((i) => i + 1)} disabled={!canGoNext}>
              Next
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
