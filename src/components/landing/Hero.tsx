import { Button } from '@/components/ui/button';
import { Bot, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Hero() {
    return (
        <section className="relative overflow-hidden bg-background pt-20 pb-32">
            {/* Background decoration - uses theme accent color */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
                <div className="absolute top-60 -left-40 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
                <div className="absolute bottom-0 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
            </div>

            <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mx-auto max-w-3xl text-center">
                    {/* Badge */}
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary ring-1 ring-primary/20">
                        <Sparkles className="h-4 w-4" />
                        AI-Powered No-Code Platform
                    </div>

                    {/* Logo + Headline */}
                    <div className="flex items-center justify-center gap-4 mb-6">
                        <div className="relative">
                            <div className="absolute inset-0 animate-pulse rounded-2xl bg-gradient-to-r from-primary to-accent opacity-30 blur-lg" />
                            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-2xl">
                                <Bot className="h-10 w-10 text-primary-foreground" />
                            </div>
                        </div>
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground">
                            AgentForge
                        </h1>
                    </div>

                    {/* Subheadline */}
                    <p className="mt-6 text-lg leading-8 text-muted-foreground sm:text-xl max-w-2xl mx-auto">
                        Build, train, and deploy intelligent chatbots for your website in minutes. No coding required.
                    </p>

                    {/* CTA Buttons */}
                    <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button
                            asChild
                            size="lg"
                            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg"
                        >
                            <Link to="/dashboard">
                                Get Started Free
                                <Sparkles className="ml-2 h-5 w-5" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="border-border text-foreground hover:bg-muted px-8 py-6 text-lg"
                        >
                            <a href="#features">
                                View Documentation
                            </a>
                        </Button>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="mt-20 flex justify-center">
                    <div className="grid grid-cols-3 gap-8 sm:gap-16 text-center">
                        <div>
                            <div className="text-3xl sm:text-4xl font-bold text-foreground">8+</div>
                            <div className="text-sm text-muted-foreground mt-1">Bot Templates</div>
                        </div>
                        <div>
                            <div className="text-3xl sm:text-4xl font-bold text-primary">RAG</div>
                            <div className="text-sm text-muted-foreground mt-1">Powered AI</div>
                        </div>
                        <div>
                            <div className="text-3xl sm:text-4xl font-bold text-foreground">1-Click</div>
                            <div className="text-sm text-muted-foreground mt-1">Embed Widget</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
