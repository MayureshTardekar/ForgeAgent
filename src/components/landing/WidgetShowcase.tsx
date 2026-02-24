import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { WIDGET_THEMES, themeConfigs } from '@/components/chat/widget-themes';
import { Bot } from 'lucide-react';

function MiniWidget({ id }: { id: typeof WIDGET_THEMES[number] }) {
  const config = themeConfigs[id];
  return (
    <div
      className="relative w-[200px] h-[280px] rounded-xl overflow-hidden shrink-0 border border-border/50 shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer group"
      style={{ fontFamily: config.fontFamily || undefined }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 p-3"
        style={{ background: config.vars['--wt-header-bg'], color: config.vars['--wt-header-text'] }}
      >
        <Bot className="h-4 w-4" />
        <span className="text-xs font-semibold truncate">{config.label}</span>
      </div>

      {/* Body */}
      <div
        className="flex-1 p-3 space-y-2"
        style={{ background: config.vars['--wt-body-bg'], color: config.vars['--wt-body-text'], height: 'calc(100% - 88px)' }}
      >
        {/* Bot message */}
        <div
          className="text-[10px] px-2 py-1.5 max-w-[80%]"
          style={{
            background: config.vars['--wt-bot-bubble'],
            color: config.vars['--wt-bot-text'],
            borderRadius: config.vars['--wt-bubble-radius'],
          }}
        >
          Hello! How can I help?
        </div>
        {/* User message */}
        <div
          className="text-[10px] px-2 py-1.5 max-w-[80%] ml-auto"
          style={{
            background: config.vars['--wt-user-bubble'],
            color: config.vars['--wt-user-text'],
            borderRadius: config.vars['--wt-bubble-radius'],
          }}
        >
          Tell me more!
        </div>
        {/* Bot reply */}
        <div
          className="text-[10px] px-2 py-1.5 max-w-[85%]"
          style={{
            background: config.vars['--wt-bot-bubble'],
            color: config.vars['--wt-bot-text'],
            borderRadius: config.vars['--wt-bubble-radius'],
          }}
        >
          Sure! I&apos;d love to help you today.
        </div>
      </div>

      {/* Input */}
      <div
        className="flex items-center gap-2 p-2 border-t"
        style={{
          background: config.vars['--wt-input-bg'],
          borderColor: config.vars['--wt-input-border'],
        }}
      >
        <div
          className="flex-1 h-5 rounded-full text-[9px] px-2 flex items-center opacity-50"
          style={{ background: config.vars['--wt-input-bg'], border: `1px solid ${config.vars['--wt-input-border']}` }}
        >
          Type...
        </div>
      </div>

      {/* Label overlay */}
      <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-3">
        <span className="text-white text-xs font-semibold">{config.description}</span>
      </div>
    </div>
  );
}

export function WidgetShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section ref={ref} className="py-24 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          className="text-3xl sm:text-4xl font-bold text-foreground text-center"
        >
          12 Stunning Widget Themes
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground text-center mt-3 max-w-xl mx-auto"
        >
          From glassmorphic to brutalist — pick the perfect look for your brand.
        </motion.p>
      </div>

      {/* Horizontal scroll carousel */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ delay: 0.2 }}
        className="flex gap-5 overflow-x-auto px-6 pb-4 snap-x snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: 'none' }}
      >
        {WIDGET_THEMES.map((id) => (
          <div key={id} className="snap-center">
            <MiniWidget id={id} />
          </div>
        ))}
      </motion.div>
    </section>
  );
}
