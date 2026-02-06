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
import { Monitor, Moon, Palette, Sun, Zap } from 'lucide-react';
import { useTheme } from 'next-themes';

interface ThemePreset {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
}

const themePresets: ThemePreset[] = [
  {
    id: 'default',
    name: 'Default',
    icon: <Palette className="h-4 w-4" />,
    description: 'Clean and professional',
  },
  {
    id: 'cyber',
    name: 'Cyber',
    icon: <Zap className="h-4 w-4" />,
    description: 'Neon accents, futuristic',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    icon: <span className="h-4 w-4">🌊</span>,
    description: 'Calm blue tones',
  },
];

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();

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
          <Select defaultValue="default">
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a theme preset" />
            </SelectTrigger>
            <SelectContent>
              {themePresets.map((preset) => (
                <SelectItem key={preset.id} value={preset.id}>
                  <div className="flex items-center gap-2">
                    {preset.icon}
                    <div className="flex flex-col">
                      <span className="font-medium">{preset.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {preset.description}
                      </span>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Theme presets customize the overall look and feel of your dashboard
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
