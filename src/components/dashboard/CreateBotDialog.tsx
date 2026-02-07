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
import { Textarea } from '@/components/ui/textarea';
import { botTemplates, type TemplateType } from '@/lib/templates';
import { cn } from '@/lib/utils';
import {
    Calendar,
    Headphones,
    HelpCircle,
    MessageSquare,
    Sparkles,
    Target,
    TrendingUp,
    UserPlus
} from 'lucide-react';
import { useState } from 'react';

interface CreateBotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateBot: (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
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
  Sparkles
};

export function CreateBotDialog({ open, onOpenChange, onCreateBot }: CreateBotDialogProps) {
  const [step, setStep] = useState<'template' | 'details'>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType | null>(null);
  const [name, setName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');

  const handleTemplateSelect = (templateId: TemplateType) => {
    setSelectedTemplate(templateId);
    const template = botTemplates.find(t => t.id === templateId);
    if (template) {
      setName(`My ${template.name}`);
      setWelcomeMessage(`Hello! I'm your ${template.name}. How can I help you today?`);
    }
    setStep('details');
  };

  const handleCreate = () => {
    if (selectedTemplate && name) {
      onCreateBot({
        name,
        template_type: selectedTemplate,
        welcome_message: welcomeMessage
      });
      // Reset state
      setStep('template');
      setSelectedTemplate(null);
      setName('');
      setWelcomeMessage('');
      onOpenChange(false);
    }
  };

  const handleBack = () => {
    setStep('template');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {step === 'template' ? 'Choose a Template' : 'Configure Your Bot'}
          </DialogTitle>
          <DialogDescription>
            {step === 'template'
              ? 'Select a template to get started quickly, or build from scratch.'
              : 'Customize your bot\'s name and welcome message.'}
          </DialogDescription>
        </DialogHeader>

        {step === 'template' ? (
          <div className="grid grid-cols-2 gap-3 py-4">
            {botTemplates.map((template) => {
              const Icon = iconMap[template.icon];
              return (
                <button
                  key={template.id}
                  onClick={() => handleTemplateSelect(template.id)}
                  className={cn(
                    'flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors hover:bg-muted',
                    selectedTemplate === template.id && 'border-primary bg-primary/5'
                  )}
                >
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{template.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bot-name">Bot Name</Label>
              <Input
                id="bot-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Customer Support Bot"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="welcome-message">Welcome Message</Label>
              <Textarea
                id="welcome-message"
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                placeholder="The first message your bot will send..."
                rows={3}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          {step === 'details' && (
            <Button variant="outline" onClick={handleBack}>
              Back
            </Button>
          )}
          {step === 'details' && (
            <Button onClick={handleCreate} disabled={!name}>
              Create Bot
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
