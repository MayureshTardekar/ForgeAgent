import { useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from '@/hooks/useGsapScrollTrigger';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Headphones, TrendingUp, HelpCircle, UserPlus,
  Target, MessageSquare, Calendar, Sparkles, Bot,
} from 'lucide-react';

const AGENTS = [
  { icon: Headphones, type: 'Support Agent', desc: 'Handle customer queries 24/7', color: 'hsl(217 91% 60%)' },
  { icon: TrendingUp, type: 'Sales Agent', desc: 'Qualify leads automatically', color: 'hsl(142 71% 45%)' },
  { icon: HelpCircle, type: 'FAQ Bot', desc: 'Instant answers from your docs', color: 'hsl(262 83% 58%)' },
  { icon: UserPlus, type: 'Onboarding Guide', desc: 'Guide new users step by step', color: 'hsl(199 89% 48%)' },
  { icon: Target, type: 'Lead Gen Bot', desc: 'Capture and convert visitors', color: 'hsl(24 95% 53%)' },
  { icon: MessageSquare, type: 'Feedback Bot', desc: 'Collect user feedback smartly', color: 'hsl(340 82% 52%)' },
  { icon: Calendar, type: 'Booking Bot', desc: 'Schedule meetings automatically', color: 'hsl(172 66% 50%)' },
  { icon: Sparkles, type: 'Custom Bot', desc: 'Build anything you imagine', color: 'hsl(47 96% 53%)' },
] as const;

// ── Mobile: Simple vertical stack ──
function MobileAgentShowcase() {
  return (
    <section id="showcase" className="py-20 px-6 bg-background">
      <div className="max-w-3xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-center mb-4 text-foreground"
        >
          Meet Your AI Agents
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-center text-muted-foreground mb-12"
        >
          8 specialized agent types, each built for a specific job.
        </motion.p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {AGENTS.map((agent, i) => (
            <motion.div
              key={agent.type}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-start gap-4 p-5 rounded-xl border border-border bg-card"
            >
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: agent.color + '20', color: agent.color }}
              >
                <agent.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{agent.type}</h3>
                <p className="text-sm text-muted-foreground mt-1">{agent.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Desktop: GSAP pinned scroll showcase ──
function DesktopAgentShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const robotRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const [visibleIndex, setVisibleIndex] = useState(0);

  // useLayoutEffect so GSAP unpins before React detaches the section on unmount.
  useLayoutEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Pin the section
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${AGENTS.length * 300}`,
          pin: true,
          scrub: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              AGENTS.length - 1,
              Math.floor(self.progress * AGENTS.length)
            );
            setVisibleIndex(idx);
          },
        },
      });

      // Animate robot from center to left
      tl.fromTo(
        robotRef.current,
        { x: '0%' },
        { x: '-10%', duration: 0.2 },
        0
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="showcase"
      className="relative h-screen flex items-center bg-background overflow-hidden"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />

      <div className="relative w-full max-w-7xl mx-auto px-8 flex items-center gap-12">
        {/* Left side: Robot/Agent character */}
        <div
          ref={robotRef}
          className="w-2/5 flex flex-col items-center justify-center"
        >
          <div className="relative">
            {/* Pulsing glow */}
            <div
              className="absolute inset-0 rounded-full blur-3xl opacity-20 transition-colors duration-500"
              style={{ backgroundColor: AGENTS[visibleIndex]?.color }}
            />
            {/* Robot body */}
            <div className="relative flex h-40 w-40 items-center justify-center rounded-3xl bg-card border-2 border-border shadow-2xl">
              <Bot className="h-20 w-20 text-primary transition-transform duration-300" />
            </div>
          </div>

          <h2 className="mt-8 text-3xl font-bold text-foreground text-center">
            Meet Your AI Agents
          </h2>
          <p className="mt-2 text-muted-foreground text-center text-sm">
            Scroll to explore 8 specialized agent types
          </p>

          {/* Progress dots */}
          <div className="flex gap-2 mt-6">
            {AGENTS.map((_, i) => (
              <div
                key={i}
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: i === visibleIndex ? 24 : 8,
                  backgroundColor: i === visibleIndex
                    ? AGENTS[visibleIndex].color
                    : 'hsl(var(--muted))',
                }}
              />
            ))}
          </div>
        </div>

        {/* Right side: Agent cards */}
        <div ref={cardsRef} className="w-3/5 relative h-[300px]">
          <AnimatePresence mode="wait">
            {AGENTS.map((agent, i) =>
              i === visibleIndex ? (
                <motion.div
                  key={agent.type}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="absolute inset-0 flex flex-col justify-center"
                >
                  {/* Speech bubble */}
                  <div className="relative bg-card border border-border rounded-2xl p-8 shadow-xl max-w-lg">
                    {/* Bubble tail */}
                    <div className="absolute left-0 top-1/2 -translate-x-3 -translate-y-1/2 w-6 h-6 bg-card border-l border-b border-border rotate-45" />

                    <div className="flex items-center gap-4 mb-4">
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-2xl transition-colors duration-300"
                        style={{ backgroundColor: agent.color + '20', color: agent.color }}
                      >
                        <agent.icon className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-foreground">{agent.type}</h3>
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: agent.color + '20', color: agent.color }}
                        >
                          Step {i + 1} of {AGENTS.length}
                        </span>
                      </div>
                    </div>

                    <p className="text-lg text-muted-foreground leading-relaxed">
                      {agent.desc}
                    </p>

                    {/* Feature chips */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      {['No-code', 'AI-powered', 'Embeddable'].map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-3 py-1 rounded-full border border-border text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : null
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export function AgentShowcase() {
  const isMobile = useIsMobile();
  return isMobile ? <MobileAgentShowcase /> : <DesktopAgentShowcase />;
}
