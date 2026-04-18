import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { randomUUID } from '@/lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

export interface Notification {
  id: string;
  type: 'handoff' | 'bot_created' | 'document_processed' | 'system';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  metadata?: Record<string, unknown>;
}

// For now, we'll use localStorage to store notifications since there's no notifications table
// This can be migrated to Supabase later
const STORAGE_KEY = 'forgeagent-notifications';

function getStoredNotifications(userId: string): Notification[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(`${STORAGE_KEY}-${userId}`);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function setStoredNotifications(userId: string, notifications: Notification[]) {
  localStorage.setItem(`${STORAGE_KEY}-${userId}`, JSON.stringify(notifications));
}

export function useNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id || 'guest';

  // Fetch notifications
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => getStoredNotifications(userId),
    staleTime: 1000 * 60, // 1 minute
  });

  // Count unread
  const unreadCount = notifications.filter(n => !n.read).length;

  // Mark as read
  const markAsRead = useMutation({
    mutationFn: async (notificationId: string) => {
      const updated = notifications.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      );
      setStoredNotifications(userId, updated);
      return updated;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['notifications', userId], updated);
    },
  });

  // Mark all as read
  const markAllAsRead = useMutation({
    mutationFn: async () => {
      const updated = notifications.map(n => ({ ...n, read: true }));
      setStoredNotifications(userId, updated);
      return updated;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['notifications', userId], updated);
    },
  });

  // Clear all notifications
  const clearAll = useMutation({
    mutationFn: async () => {
      setStoredNotifications(userId, []);
      return [];
    },
    onSuccess: () => {
      queryClient.setQueryData(['notifications', userId], []);
    },
  });

  // Add notification
  const addNotification = useMutation({
    mutationFn: async (notification: Omit<Notification, 'id' | 'created_at' | 'read'>) => {
      const newNotification: Notification = {
        ...notification,
        id: randomUUID(),
        created_at: new Date().toISOString(),
        read: false,
      };
      const updated = [newNotification, ...notifications].slice(0, 50); // Keep max 50
      setStoredNotifications(userId, updated);
      return updated;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['notifications', userId], updated);
    },
  });

  // Listen for real-time handoff events
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel('handoff-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'human_handoffs',
        },
        (payload) => {
          addNotification.mutate({
            type: 'handoff',
            title: 'New Handoff Request',
            message: payload.new.reason || 'A user requested human support',
            metadata: { handoffId: payload.new.id },
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Seed some initial notifications for demo purposes
  useEffect(() => {
    if (notifications.length === 0 && user?.id) {
      const seedNotifications: Notification[] = [
        {
          id: randomUUID(),
          type: 'system',
          title: 'Welcome to ForgeAgent!',
          message: 'Get started by creating your first bot.',
          read: false,
          created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 mins ago
        },
        {
          id: randomUUID(),
          type: 'handoff',
          title: 'Handoff Request',
          message: 'A user needs help with billing questions.',
          read: false,
          created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
        },
      ];
      setStoredNotifications(userId, seedNotifications);
      queryClient.setQueryData(['notifications', userId], seedNotifications);
    }
  }, [user?.id, notifications.length, userId, queryClient]);

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead: markAsRead.mutate,
    markAllAsRead: markAllAsRead.mutate,
    clearAll: clearAll.mutate,
    addNotification: addNotification.mutate,
  };
}
