import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Check, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

const modes = [
  { id: 'light', name: 'Light', description: 'Bright, high-contrast workspace', icon: Sun },
  { id: 'dark', name: 'Dark', description: 'Reduced glare in low light', icon: Moon },
  { id: 'system', name: 'System', description: 'Match your device preference', icon: Monitor },
] as const;

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-4 w-4" />
          Appearance
        </CardTitle>
        <CardDescription>Choose how ForgeAgent appears on this device.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Color mode">
          {modes.map((mode) => {
            const Icon = mode.icon;
            const selected = theme === mode.id;
            return (
              <Button
                key={mode.id}
                type="button"
                variant="outline"
                role="radio"
                aria-checked={selected}
                className={cn(
                  'relative h-auto min-h-24 flex-col items-start justify-start gap-2 p-3 text-left',
                  selected && 'border-primary bg-accent',
                )}
                onClick={() => setTheme(mode.id)}
              >
                <span className="flex w-full items-center justify-between">
                  <Icon className="h-4 w-4" />
                  {selected && <Check className="h-4 w-4 text-primary" />}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{mode.name}</span>
                  <span className="mt-0.5 block whitespace-normal text-xs font-normal leading-4 text-muted-foreground">{mode.description}</span>
                </span>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
