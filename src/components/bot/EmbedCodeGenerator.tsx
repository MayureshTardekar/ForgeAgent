import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface EmbedCodeGeneratorProps {
  botId: string;
}

export function EmbedCodeGenerator({ botId }: EmbedCodeGeneratorProps) {
  const [copied, setCopied] = useState(false);

  // Use the current origin for the widget URL, or a placeholder for production
  const widgetBaseUrl = typeof window !== 'undefined' && window.location.origin.includes('localhost') 
    ? window.location.origin 
    : 'https://YOUR_DOMAIN.com';

  const embedCode = `<!-- AgentForge Chat Widget -->
<script>
  (function() {
    var w = window;
    var d = document;
    var s = d.createElement('script');
    s.src = '${widgetBaseUrl}/widget.js';
    s.async = true;
    s.dataset.botId = '${botId}';
    d.body.appendChild(s);
  })();
</script>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      toast.success('Embed code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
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
            className="font-mono text-sm min-h-[150px]"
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

        <div className="bg-muted p-4 rounded-lg">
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
