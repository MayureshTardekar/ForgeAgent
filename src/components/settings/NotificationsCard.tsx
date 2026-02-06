import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Bell } from 'lucide-react';
import { useState } from 'react';

export function NotificationsCard() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [handoffAlerts, setHandoffAlerts] = useState(true);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications
        </CardTitle>
        <CardDescription>
          Configure how you want to be notified
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Email Notifications</Label>
            <p className="text-sm text-muted-foreground">
              Receive emails about important updates
            </p>
          </div>
          <Switch
            checked={emailNotifications}
            onCheckedChange={setEmailNotifications}
          />
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Handoff Alerts</Label>
            <p className="text-sm text-muted-foreground">
              Get notified when a user requests human support
            </p>
          </div>
          <Switch
            checked={handoffAlerts}
            onCheckedChange={setHandoffAlerts}
          />
        </div>
      </CardContent>
    </Card>
  );
}
