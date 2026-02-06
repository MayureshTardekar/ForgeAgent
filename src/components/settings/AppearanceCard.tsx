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
import { Monitor, Moon, Palette, Sun, Zap, Waves } from 'lucide-react';
import { useTheme } from 'next-themes';

interface ThemePreset {
  id: ThemePresetId;
  name: string;
  icon: React.ReactNode;
  description: string;
  preview: { primary: string; accent: string };
}

const themePresets: ThemePreset[] = [
  {
    id: 'default',
    name: 'Default',
    icon: <Palette className="h-4 w-4" />,
    description: 'Clean and professional',
    preview: { primary: '#1e293b', accent: '#f1f5f9' },
  },
  {
    id: 'cyber',
    name: 'Cyber',
    icon: <Zap className="h-4 w-4" />,
    description: 'Neon accents, futuristic',
    preview: { primary: '#a855f7', accent: '#22d3ee' },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    icon: <Waves className="h-4 w-4" />,
    description: 'Calm blue tones',
    preview: { primary: '#0284c7', accent: '#38bdf8' },
  },
];

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();
  const { preset, setPreset } = useThemePreset();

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
              className="flex flex-col gap-2 h-20"
              onClick={() => setTheme('light')}
            >
              <Sun className="h-5 w-5" />
              <span className="text-xs">Light</span>
            </Button>
            <Button
              variant={theme === 'dark' ? 'default' : 'outline'}
              className="flex flex-col gap-2 h-20"
              onClick={() => setTheme('dark')}
            >
              <Moon className="h-5 w-5" />
              <span className="text-xs">Dark</span>
            </Button>
            <Button
              variant={theme === 'system' ? 'default' : 'outline'}
              className="flex flex-col gap-2 h-20"
              onClick={() => setTheme('system')}
            >
              <Monitor className="h-5 w-5" />
              <span className="text-xs">System</span>
            </Button>
          </div>
        </div>

        {/* Theme Presets */}
        <div className="space-y-3">
          <Label>Theme Preset</Label>
          <Select value={preset} onValueChange={(value: ThemePresetId) => setPreset(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a theme preset" />
            </SelectTrigger>
            <SelectContent>
              {themePresets.map((presetItem) => (
                <SelectItem key={presetItem.id} value={presetItem.id}>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <div 
                        className="h-4 w-4 rounded-full border"
                        style={{ backgroundColor: presetItem.preview.primary }}
                      />
                      <div 
                        className="h-4 w-4 rounded-full border"
                        style={{ backgroundColor: presetItem.preview.accent }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium">{presetItem.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {presetItem.description}
                      </span>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Theme presets change the primary colors across your dashboard
          </p>
        </div>

        {/* Preview */}
        <div className="space-y-3">
          <Label>Preview</Label>
          <div className="flex gap-2">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground text-xs font-bold">P</span>
            </div>
            <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
              <span className="text-accent-foreground text-xs font-bold">A</span>
            </div>
            <div className="h-10 flex-1 rounded-lg border bg-card flex items-center px-3">
              <span className="text-xs text-muted-foreground">Current theme colors</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
