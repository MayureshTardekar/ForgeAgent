import { Button } from '@/components/ui/button';
import { ArrowRight, Bot, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Hero() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pt-20 pb-32">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
                <div className="absolute top-60 -left-40 h-80 w-80 rounded-full bg-purple-500/20 blur-3xl" />
                <div className="absolute bottom-0 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
            </div>

            <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mx-auto max-w-3xl text-center">
                    {/* Badge */}
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-300 ring-1 ring-indigo-500/20">
                        <Sparkles className="h-4 w-4" />
                        AI-Powered No-Code Chatbot Builder
                    </div>

                    {/* Headline */}
                    <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
                        Build Smart Chatbots{' '}
                        <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                            in Minutes
                        </span>
                    </h1>

                    {/* Subheadline */}
                    <p className="mt-6 text-lg leading-8 text-slate-300 sm:text-xl">
                        Train AI chatbots with your documents. Embed on your website.
                        No coding required. Get intelligent responses powered by RAG.
                    </p>

                    {/* CTA Buttons */}
                    <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button
                            asChild
                            size="lg"
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-6 text-lg"
                        >
                            <Link to="/dashboard">
                                Get Started Free
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white px-8 py-6 text-lg"
                        >
                            <a href="#features">
                                See Features
                            </a>
                        </Button>
                    </div>
                </div>

                {/* Hero Image / Bot Icon */}
                <div className="mt-16 flex justify-center">
                    <div className="relative">
                        <div className="absolute inset-0 animate-pulse rounded-3xl bg-gradient-to-r from-indigo-500 to-purple-500 opacity-20 blur-xl" />
                        <div className="relative flex h-32 w-32 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-2xl">
                            <Bot className="h-16 w-16 text-white" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
