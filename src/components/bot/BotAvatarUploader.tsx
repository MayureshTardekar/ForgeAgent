import { useRef, useState } from 'react';

interface BotAvatarUploaderProps {
  currentAvatar?: string;
  onAvatarChange?: (avatarUrl: string) => void;
  isSaving?: boolean;
}

export function BotAvatarUploader({
  currentAvatar,
  onAvatarChange,
  isSaving,
}: BotAvatarUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string>(currentAvatar || '');
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewUrl(result);
        onAvatarChange?.(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      setPreviewUrl(urlInput);
      onAvatarChange?.(urlInput);
    }
  };

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">Bot avatar</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Customize the avatar that appears in the chat widget.
          </p>
        </div>
      </div>
      <div className="md-card__body md-stack">
        <div className="flex items-center gap-4">
          <div
            className="grid h-20 w-20 place-items-center overflow-hidden rounded-full"
            style={{
              background: 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
              boxShadow: 'inset 0 0 0 2px var(--md-sys-color-outline-variant)',
            }}
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Agent avatar" className="h-full w-full object-cover" />
            ) : (
              <md-icon>smart_toy</md-icon>
            )}
          </div>
          <div>
            <p className="md-typescale-title-small m-0">Current avatar</p>
            <p className="md-typescale-body-small m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Shown in the chat widget header and messages
            </p>
          </div>
        </div>

        <div className="md-stack" style={{ gap: '0.5rem' }}>
          <p className="md-typescale-label-large m-0">Upload image</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <md-outlined-button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSaving || undefined}
          >
            <md-icon slot="icon">upload</md-icon>
            Choose file
          </md-outlined-button>
          <p className="md-typescale-body-small m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Recommended: square image, at least 64×64 pixels
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <md-filled-text-field
            label="Or paste image URL"
            placeholder="https://example.com/avatar.png"
            value={urlInput}
            style={{ flex: '1 1 12rem', width: '100%' }}
            onInput={(event) => setUrlInput((event.target as HTMLInputElement).value)}
          />
          <md-filled-tonal-button
            type="button"
            onClick={handleUrlSubmit}
            disabled={!urlInput.trim() || isSaving || undefined}
          >
            Apply
          </md-filled-tonal-button>
        </div>
      </div>
    </section>
  );
}
