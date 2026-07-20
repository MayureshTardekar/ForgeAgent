import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useThemePreset, type ThemePresetId } from '@/hooks/useThemePreset';
import { Monitor, Moon, Palette, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

interface ThemeOption {
  id: ThemePresetId;
  name: string;
  description: string;
  lightColors: { bg: string; primary: string; accent: string };
  darkColors: { bg: string; primary: string; accent: string };
}

const themeOptions: ThemeOption[] = [
  {
    id: 'default',
    name: 'Forge',
    description: 'Warm canvas with electric lime',
    lightColors: { bg: '#f4f1e8', primary: '#dfff68', accent: '#0b0d0f' },
    darkColors: { bg: '#0b0d0f', primary: '#dfff68', accent: '#f4f1e8' },
  },
  {
    id: 'neon',
    name: 'Neon Gaming',
    description: 'Purple/Pink neon glow',
    lightColors: { bg: '#faf5ff', primary: '#8b5cf6', accent: '#ec4899' },
    darkColors: { bg: '#0f0a1a', primary: '#a855f7', accent: '#f472b6' },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Deep greens, natural tones',
    lightColors: { bg: '#f0fdf4', primary: '#166534', accent: '#a16207' },
    darkColors: { bg: '#0a1f0a', primary: '#22c55e', accent: '#ca8a04' },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm orange and pink',
    lightColors: { bg: '#fff7ed', primary: '#f97316', accent: '#f43f5e' },
    darkColors: { bg: '#1a0a0a', primary: '#fb923c', accent: '#fb7185' },
  },
];

export function AppearanceCard() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { preset, setPreset } = useThemePreset();
  const isDark = resolvedTheme === 'dark';

  const selectedTheme = themeOptions.find(t => t.id === preset);
  const colors = selectedTheme ? (isDark ? selectedTheme.darkColors : selectedTheme.lightColors) : null;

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
        {/* Mode & Theme in one row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Light/Dark Mode */}
          <div className="space-y-2">
            <Label>Mode</Label>
            <div className="flex gap-2">
              <Button
                variant={theme === 'light' ? 'default' : 'outline'}
                size="sm"
                className="flex-1 gap-2"
                onClick={() => setTheme('light')}
              >
                <Sun className="h-4 w-4" />
                Light
              </Button>
              <Button
                variant={theme === 'dark' ? 'default' : 'outline'}
                size="sm"
                className="flex-1 gap-2"
                onClick={() => setTheme('dark')}
              >
                <Moon className="h-4 w-4" />
                Dark
              </Button>
              <Button
                variant={theme === 'system' ? 'default' : 'outline'}
                size="sm"
                className="flex-1 gap-2"
                onClick={() => setTheme('system')}
              >
                <Monitor className="h-4 w-4" />
                Auto
              </Button>
            </div>
          </div>

          {/* Theme Preset Dropdown */}
          <div className="space-y-2">
            <Label>Theme Preset</Label>
            <Select value={preset} onValueChange={(value: ThemePresetId) => setPreset(value)}>
              <SelectTrigger className="w-full">
                <SelectValue>
                  <div className="flex items-center gap-2">
                    {colors && (
                      <div className="flex gap-0.5">
                        <div 
                          className="w-3 h-3 rounded-full border"
                          style={{ backgroundColor: colors.primary }}
                        />
                        <div 
                          className="w-3 h-3 rounded-full border"
                          style={{ backgroundColor: colors.accent }}
                        />
                      </div>
                    )}
                    <span>{selectedTheme?.name || 'Select theme'}</span>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {themeOptions.map((option) => {
                  const optionColors = isDark ? option.darkColors : option.lightColors;
                  return (
                    <SelectItem key={option.id} value={option.id}>
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-6 rounded border flex items-center justify-center gap-0.5"
                          style={{ backgroundColor: optionColors.bg }}
                        >
                          <div 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: optionColors.primary }}
                          />
                          <div 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: optionColors.accent }}
                          />
                        </div>
                        <div>
                          <div className="font-medium text-sm">{option.name}</div>
                          <div className="text-xs text-muted-foreground">{option.description}</div>
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
