import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const benefits = [
    'No credit card required',
    'Set up in under 5 minutes',
    'Unlimited test conversations',
    'Free forever plan available',
];

export function CTA() {
    return (
        <section className="bg-gradient-to-r from-indigo-600 to-purple-600 py-24">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        Ready to build your AI assistant?
                    </h2>
                    <p className="mt-4 text-lg text-indigo-100">
                        Join thousands of businesses using AgentForge to automate customer support
                        and boost engagement.
                    </p>

                    {/* Benefits */}
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
                        {benefits.map((benefit) => (
                            <div key={benefit} className="flex items-center gap-2 text-white">
                                <CheckCircle2 className="h-5 w-5 text-indigo-200" />
                                <span className="text-sm font-medium">{benefit}</span>
                            </div>
                        ))}
                    </div>

                    {/* CTA Button */}
                    <div className="mt-10">
                        <Button
                            asChild
                            size="lg"
                            className="bg-white text-indigo-600 hover:bg-indigo-50 px-8 py-6 text-lg font-semibold shadow-lg"
                        >
                            <Link to="/dashboard">
                                Start Building Now
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
