import { WIDGET_THEMES, themeConfigs, type WidgetTheme } from '@/components/chat/widget-themes';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface WidgetThemePickerProps {
  value: WidgetTheme;
  onChange: (theme: WidgetTheme) => void;
}

export function WidgetThemePicker({ value, onChange }: WidgetThemePickerProps) {
  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">Widget Theme</Label>
      <p className="text-xs text-muted-foreground">
        Choose the visual style your client will see in the embedded widget.
      </p>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {WIDGET_THEMES.map((id) => {
          const config = themeConfigs[id];
          const isActive = value === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={cn(
                'relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all hover:scale-105',
                isActive
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-border hover:border-primary/40'
              )}
            >
              {isActive && (
                <div className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                  <Check className="h-3 w-3 text-primary-foreground" />
                </div>
              )}
              {/* Preview swatch */}
              <div
                className="h-12 w-full rounded-lg"
                style={{ background: config.previewGradient }}
              />
              <span className="text-[11px] font-medium text-foreground leading-tight text-center">
                {config.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
