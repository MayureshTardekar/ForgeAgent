import { Bot, Code2, FileText, MessageSquare, Palette, Shield, Users, Zap } from 'lucide-react';

const features = [
    {
        name: '8 Bot Templates',
        description: 'Choose from Support, Sales, FAQ, Onboarding, and more pre-built templates.',
        icon: Bot,
    },
    {
        name: 'RAG-Powered AI',
        description: 'Upload documents and get intelligent answers based on your content.',
        icon: FileText,
    },
    {
        name: 'One-Line Embed',
        description: 'Copy a single script tag to add the chat widget to any website.',
        icon: Code2,
    },
    {
        name: 'Customizable Design',
        description: 'Match your brand with custom colors, welcome messages, and personality.',
        icon: Palette,
    },
    {
        name: 'Human Handoff',
        description: 'Seamlessly transfer complex conversations to human agents.',
        icon: Users,
    },
    {
        name: 'Real-time Chat',
        description: 'Instant responses powered by GPT-4 with context-aware conversations.',
        icon: MessageSquare,
    },
    {
        name: 'Enterprise Security',
        description: 'Row-level security, multi-tenant architecture, and secure storage.',
        icon: Shield,
    },
    {
        name: 'Fast Performance',
        description: 'Edge functions and vector search for lightning-fast responses.',
        icon: Zap,
    },
];

export function Features() {
    return (
        <section id="features" className="bg-secondary/30 py-24">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <h2 className="text-base font-semibold leading-7 text-primary">
                        Everything You Need
                    </h2>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                        Build powerful AI chatbots without writing code
                    </p>
                    <p className="mt-6 text-lg leading-8 text-muted-foreground">
                        AgentForge combines the latest AI technology with an intuitive interface
                        to help you create, train, and deploy chatbots in minutes.
                    </p>
                </div>

                <div className="mx-auto mt-16 max-w-5xl">
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map((feature) => (
                            <div
                                key={feature.name}
                                className="group relative rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:bg-card hover:shadow-lg"
                            >
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md transition-transform group-hover:scale-110">
                                    <feature.icon className="h-6 w-6" />
                                </div>
                                <h3 className="mt-4 text-lg font-semibold text-foreground">
                                    {feature.name}
                                </h3>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
