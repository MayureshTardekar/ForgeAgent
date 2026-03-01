import { ApiKeyManagement } from '@/components/settings/ApiKeyManagement';
import { AppearanceCard } from '@/components/settings/AppearanceCard';
import { DangerZoneCard } from '@/components/settings/DangerZoneCard';
import { NotificationsCard } from '@/components/settings/NotificationsCard';
import { ProfileCard } from '@/components/settings/ProfileCard';
import { WebhooksCard } from '@/components/settings/WebhooksCard';
import { Button } from '@/components/ui/button';
import { useProfile } from '@/hooks/useProfile';
import { Loader2 } from 'lucide-react';

export default function Settings() {
  const { profile, isLoading, updateProfile, isError } = useProfile();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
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
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>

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
