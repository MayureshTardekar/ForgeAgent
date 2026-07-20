import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Braces,
  Check,
  Database,
  FileText,
  MessageSquare,
  Palette,
  Sparkles,
} from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Add knowledge',
    description: 'Drop in PDFs, Markdown, or plain text. ForgeAgent chunks and indexes the content for retrieval.',
    icon: FileText,
  },
  {
    number: '02',
    title: 'Shape the agent',
    description: 'Choose a job, tone, welcome message, and visual style without writing application code.',
    icon: Palette,
  },
  {
    number: '03',
    title: 'Embed anywhere',
    description: 'Copy one script tag into a site and launch a responsive, branded chat experience.',
    icon: Braces,
  },
  {
    number: '04',
    title: 'Learn what is missing',
    description: 'Review conversations and knowledge gaps, then improve the source material that powers every answer.',
    icon: MessageSquare,
  },
];

function PipelineVisual() {
  return (
    <div className="relative min-h-[520px] overflow-hidden rounded-[32px] bg-[#0b0d0f] p-5 text-white shadow-[0_36px_90px_rgba(21,22,19,0.2)] sm:p-8">
      <div aria-hidden="true" className="landing-grid absolute inset-0 opacity-25" />
      <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#dfff68]/10 blur-[80px]" />

      <div className="relative flex items-center justify-between border-b border-white/10 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">Knowledge pipeline</p>
          <p className="mt-1 text-sm font-medium">Product support agent</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#dfff68]/20 bg-[#dfff68]/10 px-3 py-1.5 text-[10px] font-medium text-[#dfff68]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#dfff68]" />
          Ready to answer
        </span>
      </div>

      <div className="relative mt-7 grid gap-4 sm:grid-cols-[0.9fr_auto_1.1fr] sm:items-center">
        <div className="space-y-2.5">
          {[
            ['Product guide.pdf', '24 chunks'],
            ['Shipping.md', '8 chunks'],
            ['Returns.txt', '12 chunks'],
          ].map(([name, chunks], index) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-3"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/[0.06] text-white/55">
                <FileText className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-white/75">{name}</p>
                <p className="mt-0.5 text-[9px] text-white/30">{chunks}</p>
              </div>
              <Check className="h-3.5 w-3.5 text-[#dfff68]" />
            </motion.div>
          ))}
        </div>

        <div className="hidden items-center gap-1 text-white/20 sm:flex" aria-hidden="true">
          <span className="h-px w-4 bg-current" />
          <ArrowRight className="h-3.5 w-3.5" />
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#171b1d] p-4">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#dfff68] text-[#0b0d0f]">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-semibold">Forge retrieval</p>
              <p className="text-[9px] text-white/35">3 sources · 94% confidence</p>
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.06] p-3 text-[10px] leading-relaxed text-white/55">
            “Can I update my address after checkout?”
          </div>
          <div className="mt-2 rounded-xl bg-[#f5f3eb] p-3 text-[10px] leading-relaxed text-[#111416]/70">
            Yes—until the order is packed. Open your order and choose <strong>Change delivery details</strong>.
            <div className="mt-2 flex gap-1.5">
              <span className="rounded bg-black/[0.06] px-1.5 py-1 text-[8px]">Shipping.md</span>
              <span className="rounded bg-black/[0.06] px-1.5 py-1 text-[8px]">Product guide</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/[0.06] text-[#dfff68]">
              <Braces className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-medium text-white/70">Deploy to your site</p>
              <p className="text-[9px] text-white/30">One script. No framework lock-in.</p>
            </div>
          </div>
          <code className="overflow-hidden rounded-lg bg-black/30 px-3 py-2 text-[9px] text-white/45">
            &lt;script src=&quot;/widget.js&quot; data-bot=&quot;support&quot;&gt;
          </code>
        </div>
      </div>

      <div className="relative mt-5 grid grid-cols-3 gap-2">
        {[
          ['44', 'indexed chunks'],
          ['3', 'active sources'],
          ['1', 'embed snippet'],
        ].map(([value, label]) => (
          <div key={label} className="rounded-xl border border-white/10 px-3 py-3">
            <p className="text-lg font-semibold text-[#dfff68]">{value}</p>
            <p className="mt-0.5 text-[8px] uppercase tracking-[0.12em] text-white/30">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AgentShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const visualY = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const labelY = useTransform(scrollYProgress, [0, 1], [-20, 55]);

  return (
    <section ref={sectionRef} id="how-it-works" className="relative overflow-hidden bg-[#f4f1e8] py-28 text-[#111416] sm:py-36">
      <motion.span
        aria-hidden="true"
        style={{ y: reduceMotion ? 0 : labelY }}
        className="absolute -right-8 top-20 hidden text-[9rem] font-semibold leading-none tracking-[-0.08em] text-black/[0.025] xl:block"
      >
        SOURCE
      </motion.span>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-start gap-16 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20">
          <div className="lg:sticky lg:top-32">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-black/45"
            >
              <Database className="h-3.5 w-3.5" />
              How it works
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ delay: 0.08 }}
              className="landing-display mt-6 max-w-xl text-5xl font-semibold leading-[0.96] tracking-[-0.06em] sm:text-6xl"
            >
              A straight line from source material to a cited answer.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ delay: 0.14 }}
              className="mt-7 max-w-lg text-base leading-7 text-black/55"
            >
              ForgeAgent handles ingestion, retrieval, model routing, and the embedded experience. You focus on the knowledge and the voice.
            </motion.p>

            <div className="mt-10 space-y-1 border-l border-black/10 pl-5">
              {['No preprocessing workflow', 'No custom vector pipeline', 'No proprietary widget SDK'].map((item) => (
                <div key={item} className="flex items-center gap-2 py-2 text-sm text-black/60">
                  <Sparkles className="h-3.5 w-3.5 text-black" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <motion.div style={{ y: reduceMotion ? 0 : visualY }}>
            <PipelineVisual />
          </motion.div>
        </div>

        <div className="mt-24 grid border-y border-black/10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: index * 0.08 }}
              className="group border-b border-black/10 px-1 py-8 sm:px-6 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-[0.14em] text-black/35">{step.number}</span>
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-black/10 transition-colors group-hover:bg-[#dfff68]">
                  <step.icon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-8 text-lg font-semibold tracking-[-0.025em]">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-black/50">{step.description}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
