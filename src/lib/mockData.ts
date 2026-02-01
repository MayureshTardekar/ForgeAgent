// Mock data matching database schema exactly
// Will be replaced with real Supabase queries when auth is added

export interface BotConfig {
  bot_id: string;
  welcome_message: string | null;
  primary_color: string | null;
  personality: string | null;
}

export interface Bot {
  id: string;
  user_id: string;
  name: string;
  template_type: string;
  is_active: boolean | null;
  created_at: string | null;
  bot_configs?: BotConfig;
}

export interface DashboardStats {
  totalBots: number;
  activeConversations: number;
  documentsUploaded: number;
  pendingHandoffs: number;
}

export const mockBots: Bot[] = [
  {
    id: 'bot-1',
    user_id: 'mock-user',
    name: 'Customer Support Bot',
    template_type: 'support',
    is_active: true,
    created_at: '2026-01-15T10:00:00Z',
    bot_configs: {
      bot_id: 'bot-1',
      welcome_message: 'Hello! How can I help you today?',
      primary_color: '#6366f1',
      personality: 'professional'
    }
  },
  {
    id: 'bot-2',
    user_id: 'mock-user',
    name: 'Sales Assistant',
    template_type: 'sales',
    is_active: true,
    created_at: '2026-01-20T14:30:00Z',
    bot_configs: {
      bot_id: 'bot-2',
      welcome_message: 'Hi! Looking for something specific?',
      primary_color: '#10b981',
      personality: 'friendly'
    }
  },
  {
    id: 'bot-3',
    user_id: 'mock-user',
    name: 'FAQ Bot',
    template_type: 'faq',
    is_active: false,
    created_at: '2026-01-25T09:15:00Z',
    bot_configs: {
      bot_id: 'bot-3',
      welcome_message: 'Welcome! Ask me anything.',
      primary_color: '#f59e0b',
      personality: 'casual'
    }
  }
];

export const mockStats: DashboardStats = {
  totalBots: 3,
  activeConversations: 24,
  documentsUploaded: 12,
  pendingHandoffs: 2
};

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
