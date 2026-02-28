import { useEffect, useRef } from 'react';
import { Bot, Code2, FileText, MessageSquare, Palette, Shield, Users, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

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
    description: 'Instant responses powered by Gemini AI with context-aware conversations.',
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
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!headingRef.current || !cardsRef.current) return;

    // Heading reveal
    gsap.fromTo(
      headingRef.current,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: headingRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );

    // Cards stagger
    const cards = cardsRef.current.querySelectorAll('.feature-card');
    gsap.fromTo(
      cards,
      { opacity: 0, y: 80 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: cardsRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );

    // Icon scale on scroll
    const icons = cardsRef.current.querySelectorAll('.feature-icon');
    icons.forEach((icon) => {
      gsap.fromTo(
        icon,
        { scale: 0, rotation: -45 },
        {
          scale: 1,
          rotation: 0,
          duration: 0.5,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: icon,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <section ref={sectionRef} id="features" className="bg-secondary/30 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div ref={headingRef} className="mx-auto max-w-2xl text-center">
          <h2 className="text-base font-semibold leading-7 text-primary">
            Everything You Need
          </h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Build powerful AI chatbots without writing code
          </p>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            ForgeAgent combines the latest AI technology with an intuitive interface
            to help you create, train, and deploy chatbots in minutes.
          </p>
        </div>

        <div ref={cardsRef} className="mx-auto mt-16 max-w-5xl">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <motion.div
                key={feature.name}
                whileHover={{ y: -8, boxShadow: '0 20px 40px -15px hsl(var(--primary) / 0.2)' }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="feature-card group relative rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
              >
                <div className="feature-icon flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {feature.name}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
