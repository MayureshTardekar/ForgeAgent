import { ApiKeyManagement } from '@/components/settings/ApiKeyManagement';
import { AppearanceCard } from '@/components/settings/AppearanceCard';
import { DangerZoneCard } from '@/components/settings/DangerZoneCard';
import { NotificationsCard } from '@/components/settings/NotificationsCard';
import { ProfileCard } from '@/components/settings/ProfileCard';
import { WebhooksCard } from '@/components/settings/WebhooksCard';
import { useProfile } from '@/hooks/useProfile';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

export default function Settings() {
  const { profile, isLoading, updateProfile, isError } = useProfile();

  if (isLoading) {
    return <PageLoadingState label="Loading settings" />;
  }

  if (isError) {
    return (
      <div className="grid min-h-[40vh] place-items-center gap-4">
        <p className="md-typescale-body-large" style={{ color: 'var(--md-sys-color-error)' }}>
          Failed to load profile settings.
        </p>
        <md-filled-button type="button" onClick={() => window.location.reload()}>
          Retry
        </md-filled-button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl md-stack-lg pb-20">
      <PageHeader
        eyebrow="Settings"
        title="Workspace"
        description="Manage identity, providers, notifications, integrations, and appearance."
      />

      <div className="md-stack">
        <ApiKeyManagement />

        <ProfileCard
          profile={profile}
          onSave={(data) => updateProfile.mutate(data)}
          isSaving={updateProfile.isPending}
        />

        <NotificationsCard />
        <WebhooksCard />
        <AppearanceCard />
        <DangerZoneCard />
      </div>
    </div>
  );
}
