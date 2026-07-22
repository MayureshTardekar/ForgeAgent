import { useState } from 'react';
import { toast } from 'sonner';

interface EmbedCodeGeneratorProps {
  botId: string;
  avatarUrl?: string | null;
}

export function EmbedCodeGenerator({ botId, avatarUrl }: EmbedCodeGeneratorProps) {
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [position, setPosition] = useState('bottom-right');
  const [color, setColor] = useState('#c53628');
  const [offsetX, setOffsetX] = useState('20');
  const [offsetY, setOffsetY] = useState('20');

  const widgetUrl = import.meta.env.VITE_WIDGET_URL || `${window.location.origin}/widget.js`;
  const jsString = (value: string) => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  const dataAttrs: string[] = [`s.dataset.botId = '${jsString(botId)}';`];
  if (avatarUrl) dataAttrs.push(`s.dataset.avatarUrl = '${jsString(avatarUrl)}';`);
  if (position !== 'bottom-right') dataAttrs.push(`s.dataset.position = '${position}';`);
  if (color !== '#c53628') dataAttrs.push(`s.dataset.color = '${color}';`);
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
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">Embed code</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Paste this into your site&apos;s HTML just before the closing &lt;/body&gt; tag
          </p>
        </div>
      </div>
      <div className="md-card__body md-stack">
        <div className="relative">
          <pre
            className="m-0 overflow-x-auto rounded-xl p-4 font-mono text-xs leading-6"
            style={{
              background: '#1a1110',
              color: '#f4d3ce',
              minHeight: '11rem',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {embedCode}
          </pre>
          <div className="absolute right-2 top-2">
            <md-filled-tonal-button type="button" onClick={handleCopy}>
              <md-icon slot="icon">{copied ? 'check' : 'content_copy'}</md-icon>
              {copied ? 'Copied' : 'Copy code'}
            </md-filled-tonal-button>
          </div>
        </div>

        <md-text-button type="button" onClick={() => setShowAdvanced((v) => !v)}>
          <md-icon slot="icon">{showAdvanced ? 'expand_less' : 'expand_more'}</md-icon>
          Advanced options
        </md-text-button>

        {showAdvanced && (
          <div
            className="md-stack rounded-xl p-4"
            style={{ background: 'var(--md-sys-color-surface-container)' }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <md-outlined-select
                label="Position"
                value={position}
                onChange={(event) => {
                  const value = (event.target as HTMLElement & { value?: string }).value;
                  if (value) setPosition(value);
                }}
              >
                <md-select-option value="bottom-right">
                  <div slot="headline">Bottom right</div>
                </md-select-option>
                <md-select-option value="bottom-left">
                  <div slot="headline">Bottom left</div>
                </md-select-option>
              </md-outlined-select>

              <div className="flex items-end gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  aria-label="Button color"
                  className="h-14 w-14 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-1"
                />
                <md-filled-text-field
                  label="Button color"
                  value={color}
                  style={{ flex: 1, width: '100%' }}
                  onInput={(event) => setColor((event.target as HTMLInputElement).value)}
                />
              </div>

              <md-filled-text-field
                label="Offset X (px)"
                type="number"
                value={offsetX}
                onInput={(event) => setOffsetX((event.target as HTMLInputElement).value)}
              />
              <md-filled-text-field
                label="Offset Y (px)"
                type="number"
                value={offsetY}
                onInput={(event) => setOffsetY((event.target as HTMLInputElement).value)}
              />
            </div>

            <pre
              className="m-0 overflow-x-auto rounded-xl p-4 font-mono text-xs"
              style={{ background: '#1a1110', color: '#f4d3ce', whiteSpace: 'pre-wrap' }}
            >{`/* CSS override example */
#forgeagent-widget {
  bottom: 100px !important;
  right: 30px !important;
}

/* JS API */
window.ForgeAgent.open();
window.ForgeAgent.close();
window.ForgeAgent.toggle();`}</pre>
          </div>
        )}

        <div
          className="rounded-xl p-4"
          style={{ background: 'var(--md-sys-color-surface-container)' }}
        >
          <p className="md-typescale-title-small m-0 mb-2">Installation</p>
          <ol
            className="md-typescale-body-medium m-0 list-decimal space-y-1 pl-5"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
          >
            <li>Copy the embed code above</li>
            <li>Open your website&apos;s HTML file</li>
            <li>Paste the code just before the closing &lt;/body&gt; tag</li>
            <li>Save and publish your changes</li>
          </ol>
        </div>
      </div>
    </section>
  );
}
