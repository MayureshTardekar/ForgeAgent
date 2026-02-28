import type { CallBackProps, Step } from 'react-joyride';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

const STORAGE_PREFIX = 'forgeagent-tour-dashboard-';

const steps: Step[] = [
    {
        target: '[data-tour="sidebar-nav"]',
        title: 'Navigation',
        content:
            'Use the sidebar to navigate between your bots, analytics, documents, and settings.',
        placement: 'right',
        disableBeacon: true,
    },
    {
        target: '[data-tour="create-bot"]',
        title: 'Create Your First Bot',
        content:
            'Click here to create a new AI chatbot. Choose from 8 templates or start from scratch.',
        placement: 'bottom',
    },
    {
        target: '[data-tour="stats-grid"]',
        title: 'Dashboard Overview',
        content:
            'Track your bots, conversations, documents, and handoffs at a glance.',
        placement: 'bottom',
    },
    {
        target: '[data-tour="bots-section"]',
        title: 'Your Bots',
        content:
            'Your bots will appear here. Each bot card lets you preview chat, configure settings, or manage documents.',
        placement: 'top',
    },
    {
        target: '[data-tour="search"]',
        title: 'Search',
        content: 'Quickly find any bot or document using the search bar.',
        placement: 'bottom',
    },
    {
        target: '[data-tour="user-menu"]',
        title: 'Account',
        content:
            'Access your profile, settings, and sign out from here.',
        placement: 'bottom-end',
    },
];

export function useDashboardTour() {
    const { user } = useAuth();
    const [run, setRun] = useState(false);

    useEffect(() => {
        if (!user?.id) return;
        const key = STORAGE_PREFIX + user.id;
        if (localStorage.getItem(key) !== 'completed') {
            // Small delay so DOM elements are rendered before Joyride measures them
            const timer = setTimeout(() => setRun(true), 500);
            return () => clearTimeout(timer);
        }
    }, [user?.id]);

    const handleCallback = useCallback(
        (data: CallBackProps) => {
            const { status } = data;
            const finished = status === 'finished' || status === 'skipped';
            if (finished && user?.id) {
                localStorage.setItem(STORAGE_PREFIX + user.id, 'completed');
                setRun(false);
            }
        },
        [user?.id],
    );

    const restart = useCallback(() => {
        setRun(true);
    }, []);

    return { run, steps, handleCallback, restart };
}
