
export const botTemplates = [
    { id: 'support', name: 'Customer Support', description: 'Handle customer inquiries and issues', icon: 'Headphones' },
    { id: 'sales', name: 'Sales Assistant', description: 'Lead qualification and product info', icon: 'TrendingUp' },
    { id: 'onboarding', name: 'Onboarding Guide', description: 'Guide new users through setup', icon: 'UserPlus' },
    { id: 'faq', name: 'FAQ Bot', description: 'Answer frequently asked questions', icon: 'HelpCircle' },
    { id: 'lead_gen', name: 'Lead Generation', description: 'Capture and qualify leads', icon: 'Target' },
    { id: 'feedback', name: 'Feedback Collector', description: 'Gather user feedback and surveys', icon: 'MessageSquare' },
    { id: 'booking', name: 'Appointment Booking', description: 'Schedule appointments and meetings', icon: 'Calendar' },
    { id: 'custom', name: 'Custom Bot', description: 'Build from scratch', icon: 'Sparkles' }
] as const;

export type TemplateType = typeof botTemplates[number]['id'];
