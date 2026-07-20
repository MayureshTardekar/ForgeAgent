import { ApiKeyManagement } from '@/components/settings/ApiKeyManagement';
import { AppearanceCard } from '@/components/settings/AppearanceCard';
import { DangerZoneCard } from '@/components/settings/DangerZoneCard';
import { NotificationsCard } from '@/components/settings/NotificationsCard';
import { ProfileCard } from '@/components/settings/ProfileCard';
import { WebhooksCard } from '@/components/settings/WebhooksCard';
import { Button } from '@/components/ui/button';
import { useProfile } from '@/hooks/useProfile';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

export default function Settings() {
  const { profile, isLoading, updateProfile, isError } = useProfile();

  if (isLoading) {
    return <PageLoadingState label="Loading settings" />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-destructive">Failed to load profile settings.</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageHeader
        eyebrow="Workspace control"
        title="Settings"
        description="Manage identity, providers, notifications, integrations, and appearance."
      />

      <div className="grid gap-6">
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
