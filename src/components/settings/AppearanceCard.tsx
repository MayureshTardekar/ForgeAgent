import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useThemePreset, type ThemePresetId } from '@/hooks/useThemePreset';
import { cn } from '@/lib/utils';
import { Check, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

interface ThemePreviewCard {
  id: ThemePresetId;
  name: string;
  description: string;
  lightColors: { bg: string; primary: string; accent: string };
  darkColors: { bg: string; primary: string; accent: string };
}

const themeCards: ThemePreviewCard[] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Clean and professional',
    lightColors: { bg: '#ffffff', primary: '#1e293b', accent: '#f1f5f9' },
    darkColors: { bg: '#0f172a', primary: '#f8fafc', accent: '#1e293b' },
  },
  {
    id: 'cyber',
    name: 'Dark Cyber',
    description: 'Teal accents, futuristic',
    lightColors: { bg: '#e6f4f4', primary: '#0d9488', accent: '#14b8a6' },
    darkColors: { bg: '#0a1a1a', primary: '#2dd4bf', accent: '#14b8a6' },
  },
  {
    id: 'bold',
    name: 'Bold Geometric',
    description: 'Warm orange accents',
    lightColors: { bg: '#fef7f0', primary: '#f97316', accent: '#fbbf24' },
    darkColors: { bg: '#1a120a', primary: '#fb923c', accent: '#fbbf24' },
  },
];

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();
  const { preset, setPreset } = useThemePreset();
  const isDark = theme === 'dark';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-5 w-5" />
          Appearance
        </CardTitle>
        <CardDescription>
          Choose your preferred theme and style
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Light/Dark Mode */}
        <div className="space-y-3">
          <Label>Mode</Label>
          <div className="grid grid-cols-3 gap-3">
            <Button
              variant={theme === 'light' ? 'default' : 'outline'}
              className="flex flex-col gap-2 h-16"
              onClick={() => setTheme('light')}
            >
              <Sun className="h-5 w-5" />
              <span className="text-xs">Light</span>
            </Button>
            <Button
              variant={theme === 'dark' ? 'default' : 'outline'}
              className="flex flex-col gap-2 h-16"
              onClick={() => setTheme('dark')}
            >
              <Moon className="h-5 w-5" />
              <span className="text-xs">Dark</span>
            </Button>
            <Button
              variant={theme === 'system' ? 'default' : 'outline'}
              className="flex flex-col gap-2 h-16"
              onClick={() => setTheme('system')}
            >
              <Monitor className="h-5 w-5" />
              <span className="text-xs">System</span>
            </Button>
          </div>
        </div>

        {/* Theme Presets - Visual Cards */}
        <div className="space-y-3">
          <Label>Theme Preset</Label>
          <div className="grid gap-3">
            {themeCards.map((themeCard) => {
              const colors = isDark ? themeCard.darkColors : themeCard.lightColors;
              const isSelected = preset === themeCard.id;
              
              return (
                <button
                  key={themeCard.id}
                  onClick={() => setPreset(themeCard.id)}
                  className={cn(
                    "relative flex items-center gap-4 p-4 rounded-lg border-2 transition-all text-left",
                    isSelected 
                      ? "border-primary ring-2 ring-primary/20" 
                      : "border-border hover:border-primary/50"
                  )}
                >
                  {/* Theme Preview */}
                  <div 
                    className="w-16 h-12 rounded-md border shadow-sm flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: colors.bg }}
                  >
                    <div className="flex gap-1">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: colors.primary }}
                      />
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: colors.accent }}
                      />
                    </div>
                  </div>

                  {/* Theme Info */}
                  <div className="flex-1">
                    <div className="font-medium">{themeCard.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {themeCard.description}
                    </div>
                  </div>

                  {/* Selected Indicator */}
                  {isSelected && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                        <Check className="h-3 w-3 text-primary-foreground" />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            Theme presets completely transform the dashboard's look and feel
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
