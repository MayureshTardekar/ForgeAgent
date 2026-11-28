import { useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Bot, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { gsap } from 'gsap';
import { HeroScene } from './HeroScene';

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.15, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

function AnimatedCounter({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <div ref={ref}>
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={isInView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
        className="text-3xl sm:text-4xl font-bold text-foreground"
      >
        {value}
      </motion.div>
      <div className="text-xs sm:text-sm text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

export function Hero() {
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bgRef.current) return;
    const circles = bgRef.current.querySelectorAll('.parallax-circle');
    
    const handleScroll = () => {
      const scrollY = window.scrollY || (window as any).__lenis?.scroll || 0;
      circles.forEach((circle, i) => {
        const speed = (i + 1) * 0.15;
        gsap.to(circle, { y: scrollY * speed, duration: 0.3, ease: 'none' });
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="relative overflow-hidden bg-background pt-20 pb-32 min-h-[90vh] flex items-center">
      {/* Background decoration */}
      <div ref={bgRef} className="absolute inset-0 overflow-hidden">
        <div className="parallax-circle absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="parallax-circle absolute top-60 -left-40 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
        <div className="parallax-circle absolute bottom-0 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      {/* 3D Scene - behind content on desktop */}
      <HeroScene />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left column - Text */}
          <div className="text-center md:text-left">
            {/* Badge */}
            <motion.div
              custom={0}
              variants={fadeUpVariant}
              initial="hidden"
              animate="visible"
              className="mb-8 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary ring-1 ring-primary/20"
            >
              <Sparkles className="h-4 w-4" />
              AI-Powered No-Code Platform
            </motion.div>

            {/* Logo + Headline */}
            <motion.div
              custom={1}
              variants={fadeUpVariant}
              initial="hidden"
              animate="visible"
              className="flex items-center justify-center md:justify-start gap-4 mb-6"
            >
              <div className="relative">
                <div className="absolute inset-0 animate-pulse rounded-2xl bg-gradient-to-r from-primary to-accent opacity-30 blur-lg" />
                <div className="relative flex h-16 w-16 lg:h-20 lg:w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-2xl">
                  <Bot className="h-8 w-8 lg:h-10 lg:w-10 text-primary-foreground" />
                </div>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-foreground">
                ForgeAgent
              </h1>
            </motion.div>

            {/* Subheadline */}
            <motion.p
              custom={2}
              variants={fadeUpVariant}
              initial="hidden"
              animate="visible"
              className="mt-6 text-lg leading-8 text-muted-foreground sm:text-xl max-w-2xl"
            >
              Build, train, and deploy intelligent chatbots for your website in minutes. No coding required.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              custom={3}
              variants={fadeUpVariant}
              initial="hidden"
              animate="visible"
              className="mt-10 flex flex-col sm:flex-row items-center md:items-start gap-4"
            >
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
                <Link to="/docs">View Documentation</Link>
              </Button>
            </motion.div>
          </div>

          {/* Right column - space for 3D scene (rendered absolutely) */}
          <div className="hidden md:block h-[400px] lg:h-[500px]" />
        </div>

        {/* Stats Row */}
        <div className="mt-20 flex justify-center">
          <div className="grid grid-cols-3 gap-4 sm:gap-16 text-center">
            <AnimatedCounter value="8+" label="Bot Templates" />
            <AnimatedCounter value="RAG" label="Powered AI" />
            <AnimatedCounter value="1-Click" label="Embed Widget" />
          </div>
        </div>
      </div>
    </section>
  );
}
