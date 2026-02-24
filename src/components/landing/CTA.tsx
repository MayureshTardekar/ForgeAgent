import { useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';

const benefits = [
  'No credit card required',
  'Set up in under 5 minutes',
  'Unlimited test conversations',
  'Free forever plan available',
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export function CTA() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const buttonRef = useRef<HTMLDivElement>(null);
  const [magneticOffset, setMagneticOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.15;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.15;
    setMagneticOffset({ x, y });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setMagneticOffset({ x: 0, y: 0 });
  }, []);

  return (
    <section ref={ref} className="bg-gradient-to-r from-primary to-accent py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
            Ready to build your AI assistant?
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/80">
            Join thousands of businesses using AgentForge to automate customer support
            and boost engagement.
          </p>

          {/* Benefits */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4"
          >
            {benefits.map((benefit) => (
              <motion.div key={benefit} variants={itemVariants} className="flex items-center gap-2 text-primary-foreground">
                <CheckCircle2 className="h-5 w-5 text-primary-foreground/80" />
                <span className="text-sm font-medium">{benefit}</span>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA Button with magnetic effect */}
          <div className="mt-10">
            <motion.div
              ref={buttonRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              animate={{ x: magneticOffset.x, y: magneticOffset.y }}
              transition={{ type: 'spring', stiffness: 150, damping: 15 }}
              className="inline-block"
            >
              <Button
                asChild
                size="lg"
                className="bg-background text-foreground hover:bg-background/90 px-8 py-6 text-lg font-semibold shadow-lg"
              >
                <Link to="/dashboard">
                  Start Building Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
