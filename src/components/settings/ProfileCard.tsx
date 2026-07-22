import { Profile } from '@/hooks/useProfile';
import { useEffect, useState } from 'react';

interface ProfileCardProps {
  profile: Profile | undefined;
  onSave: (data: { full_name: string }) => void;
  isSaving: boolean;
}

export function ProfileCard({ profile, onSave, isSaving }: ProfileCardProps) {
  const [fullName, setFullName] = useState('');

  useEffect(() => {
    if (profile?.full_name) setFullName(profile.full_name);
  }, [profile]);

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">Profile</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Update your personal information
          </p>
        </div>
      </div>
      <div className="md-card__body md-stack">
        <md-filled-text-field
          label="Email"
          value={profile?.email || ''}
          disabled
        />
        <md-filled-text-field
          label="Display name"
          value={fullName}
          onInput={(event) => setFullName((event.target as HTMLInputElement).value)}
        />
        <md-filled-button
          type="button"
          disabled={isSaving || undefined}
          onClick={() => onSave({ full_name: fullName })}
        >
          {isSaving ? 'Saving…' : 'Save profile'}
        </md-filled-button>
      </div>
    </section>
  );
}
