import { WIDGET_THEMES, themeConfigs, type WidgetTheme } from '@/components/chat/widget-themes';

interface WidgetThemePickerProps {
  value: WidgetTheme;
  onChange: (theme: WidgetTheme) => void;
}

export function WidgetThemePicker({ value, onChange }: WidgetThemePickerProps) {
  return (
    <div className="md-stack">
      <div>
        <p className="md-typescale-title-medium m-0">Widget theme</p>
        <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          Choose the visual style your visitors will see in the embedded widget.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 min-[440px]:grid-cols-3 sm:grid-cols-4">
        {WIDGET_THEMES.map((id) => {
          const config = themeConfigs[id];
          const isActive = value === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className="relative flex min-w-0 flex-col items-center gap-1.5 rounded-xl p-3"
              style={{
                background: isActive
                  ? 'var(--md-sys-color-secondary-container)'
                  : 'var(--md-sys-color-surface-container)',
                color: isActive
                  ? 'var(--md-sys-color-on-secondary-container)'
                  : 'var(--md-sys-color-on-surface)',
                boxShadow: isActive
                  ? 'inset 0 0 0 2px var(--md-sys-color-primary)'
                  : 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
                border: 0,
                cursor: 'pointer',
                font: 'inherit',
              }}
              aria-pressed={isActive}
            >
              {isActive && (
                <span
                  className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full"
                  style={{
                    background: 'var(--md-sys-color-primary)',
                    color: 'var(--md-sys-color-on-primary)',
                  }}
                >
                  <md-icon style={{ fontSize: '0.875rem' }}>check</md-icon>
                </span>
              )}
              <div
                className="h-12 w-full rounded-lg"
                style={{ background: config.previewGradient }}
              />
              <span className="w-full break-words text-center md-typescale-label-medium">
                {config.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
