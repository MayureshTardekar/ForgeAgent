import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface EmbedCodeGeneratorProps {
  botId: string;
  avatarUrl?: string | null;
}

export function EmbedCodeGenerator({ botId, avatarUrl }: EmbedCodeGeneratorProps) {
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Advanced options
  const [position, setPosition] = useState('bottom-right');
  const [color, setColor] = useState('#dfff68');
  const [offsetX, setOffsetX] = useState('20');
  const [offsetY, setOffsetY] = useState('20');

  // Use environment variable for widget URL, with fallback for development
  const widgetUrl = import.meta.env.VITE_WIDGET_URL || `${window.location.origin}/widget.js`;
  const jsString = (value: string) => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  // Build data attributes string
  const dataAttrs: string[] = [`s.dataset.botId = '${jsString(botId)}';`];
  if (avatarUrl) dataAttrs.push(`s.dataset.avatarUrl = '${jsString(avatarUrl)}';`);
  if (position !== 'bottom-right') dataAttrs.push(`s.dataset.position = '${position}';`);
  if (color !== '#dfff68') dataAttrs.push(`s.dataset.color = '${color}';`);
  if (offsetX !== '20') dataAttrs.push(`s.dataset.offsetX = '${offsetX}';`);
  if (offsetY !== '20') dataAttrs.push(`s.dataset.offsetY = '${offsetY}';`);

  const embedCode = `<!-- ForgeAgent Chat Widget -->
<script>
  (function() {
    var s = document.createElement('script');
    s.src = '${widgetUrl}';
    s.async = true;
    ${dataAttrs.join('\n    ')}
    document.body.appendChild(s);
  })();
</script>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      toast.success('Embed code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy code');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Embed Code</CardTitle>
        <CardDescription>
          Copy and paste this code into your website's HTML, just before the closing &lt;/body&gt; tag
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Textarea
            value={embedCode}
            readOnly
            className="min-h-[180px] bg-[#0b0d0f] font-mono text-xs leading-6 text-[#dfff68]"
          />
          <Button
            onClick={handleCopy}
            className="absolute top-2 right-2"
            size="sm"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copy Code
              </>
            )}
          </Button>
        </div>

        {/* Advanced Options */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          Advanced Options
        </button>

        {showAdvanced && (
          <div className="space-y-4 rounded-2xl border border-border bg-muted/30 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Position</Label>
                <Select value={position} onValueChange={setPosition}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bottom-right">Bottom Right</SelectItem>
                    <SelectItem value="bottom-left">Bottom Left</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Button Color</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-12 h-9 p-1 cursor-pointer"
                  />
                  <Input
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="#dfff68"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Offset X (px)</Label>
                <Input
                  type="number"
                  value={offsetX}
                  onChange={(e) => setOffsetX(e.target.value)}
                  min="0"
                  max="200"
                />
              </div>

              <div className="space-y-2">
                <Label>Offset Y (px)</Label>
                <Input
                  type="number"
                  value={offsetY}
                  onChange={(e) => setOffsetY(e.target.value)}
                  min="0"
                  max="200"
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-xl bg-[#0b0d0f] p-4 text-[#f4f1e8]">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#dfff68]">CSS Override Example</h4>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-[#f4f1e8]/60">{`/* Reposition the floating button */
#forgeagent-widget {
  bottom: 100px !important;
  right: 30px !important;
}

/* Resize the chat window */
#forgeagent-frame {
  width: 420px !important;
  height: 650px !important;
}`}</pre>
            </div>

            <div className="overflow-hidden rounded-xl bg-[#0b0d0f] p-4 text-[#f4f1e8]">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#dfff68]">JS API</h4>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-[#f4f1e8]/60">{`// Open/close chat programmatically
window.ForgeAgent.open();
window.ForgeAgent.close();
window.ForgeAgent.toggle();
window.ForgeAgent.destroy();`}</pre>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-border/70 bg-muted/45 p-4">
          <h4 className="font-semibold mb-2 text-sm">Installation Instructions:</h4>
          <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
            <li>Copy the embed code above</li>
            <li>Open your website's HTML file</li>
            <li>Paste the code just before the closing &lt;/body&gt; tag</li>
            <li>Save and publish your changes</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
