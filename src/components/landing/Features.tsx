import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Braces,
  Check,
  Database,
  FileText,
  Layers3,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

const cardMotion = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-70px' },
};

export function Features() {
  return (
    <section id="features" className="relative overflow-hidden bg-[#0b0d0f] py-28 text-white sm:py-36">
      <div aria-hidden="true" className="absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full bg-[#dfff68]/5 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.65fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#dfff68]">Built for the real work</p>
            <h2 className="landing-display mt-6 max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.065em] sm:text-6xl lg:text-7xl">
              Everything important. Nothing ornamental.
            </h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-white/48 lg:justify-self-end">
            Grounded retrieval, resilient model routing, a flexible widget, and clear feedback loops—assembled into one focused open-source product.
          </p>
        </div>

        <div className="mt-16 grid gap-4 lg:grid-cols-12">
          <motion.article
            {...cardMotion}
            transition={{ duration: 0.55 }}
            className="group relative overflow-hidden rounded-[28px] border border-white/10 bg-[#15191b] p-6 sm:p-8 lg:col-span-7 lg:min-h-[430px]"
          >
            <div className="relative z-10 max-w-md">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#dfff68] text-[#0b0d0f]">
                <Database className="h-5 w-5" />
              </span>
              <h3 className="mt-7 text-2xl font-semibold tracking-[-0.035em]">Answers that show their work.</h3>
              <p className="mt-3 text-sm leading-6 text-white/45">
                Retrieve the most relevant chunks with pgvector, keep the answer inside your source material, and surface citations in the conversation.
              </p>
            </div>

            <div className="relative mt-10 rounded-2xl border border-white/10 bg-[#0f1213] p-4 sm:ml-16 sm:p-5">
              <div className="flex items-center gap-2 text-[10px] text-white/30">
                <FileText className="h-3.5 w-3.5 text-[#dfff68]" />
                Matched context
                <span className="ml-auto rounded-full bg-[#dfff68]/10 px-2 py-1 text-[#dfff68]">94%</span>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {[
                  ['Shipping policy.md', '“Address changes are available until packing begins…”'],
                  ['Order guide.pdf', '“Open the order page and select delivery details…”'],
                ].map(([name, quote]) => (
                  <div key={name} className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                    <p className="text-[9px] font-medium text-white/60">{name}</p>
                    <p className="mt-2 text-[9px] leading-4 text-white/30">{quote}</p>
                  </div>
                ))}
              </div>
              <div className="absolute -right-3 -top-3 grid h-8 w-8 place-items-center rounded-full border border-[#dfff68]/30 bg-[#15191b] text-[#dfff68] shadow-lg">
                <Check className="h-3.5 w-3.5" />
              </div>
            </div>
          </motion.article>

          <motion.article
            {...cardMotion}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="relative overflow-hidden rounded-[28px] bg-[#dfff68] p-6 text-[#0b0d0f] sm:p-8 lg:col-span-5 lg:min-h-[430px]"
          >
            <div className="flex items-start justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#0b0d0f] text-[#dfff68]">
                <Braces className="h-5 w-5" />
              </span>
              <ArrowUpRight className="h-5 w-5 opacity-35" />
            </div>
            <h3 className="mt-7 text-2xl font-semibold tracking-[-0.035em]">A widget that gets out of the way.</h3>
            <p className="mt-3 max-w-sm text-sm leading-6 text-black/55">
              One script tag, responsive by default, and themeable enough to feel native on any website.
            </p>

            <div className="mt-10 rounded-2xl bg-[#0b0d0f] p-4 text-white shadow-2xl">
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#dfff68]" />
                  <span className="text-[10px] font-medium">Acme support</span>
                </div>
                <span className="text-[9px] text-white/30">Online</span>
              </div>
              <div className="max-w-[88%] rounded-xl rounded-bl-sm bg-white/10 px-3 py-2.5 text-[10px] leading-4 text-white/60">
                Hi! Ask me anything about orders, shipping, or returns.
              </div>
              <div className="mt-5 flex items-center rounded-xl border border-white/10 px-3 py-2.5">
                <span className="flex-1 text-[9px] text-white/25">Type your question…</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#dfff68]" />
              </div>
            </div>
          </motion.article>

          <motion.article
            {...cardMotion}
            transition={{ duration: 0.55 }}
            className="rounded-[28px] border border-white/10 bg-[#15191b] p-6 sm:p-8 lg:col-span-4"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/[0.06] text-[#dfff68]">
                <RefreshCw className="h-5 w-5" />
              </span>
              <span className="text-[9px] font-medium uppercase tracking-[0.14em] text-white/25">Auto failover</span>
            </div>
            <h3 className="mt-7 text-xl font-semibold tracking-[-0.03em]">Resilient by design.</h3>
            <p className="mt-3 text-sm leading-6 text-white/42">Route between Gemini and Groq when availability or limits change.</p>
            <div className="mt-8 space-y-2">
              {[
                ['Gemini Flash', 'Primary', true],
                ['LLaMA via Groq', 'Standby', false],
              ].map(([model, state, active]) => (
                <div key={String(model)} className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-3">
                  <span className={'h-2 w-2 rounded-full ' + (active ? 'bg-[#dfff68]' : 'bg-white/20')} />
                  <span className="flex-1 text-[10px] text-white/60">{model}</span>
                  <span className="text-[9px] text-white/25">{state}</span>
                </div>
              ))}
            </div>
          </motion.article>

          <motion.article
            {...cardMotion}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="rounded-[28px] border border-white/10 bg-[#15191b] p-6 sm:p-8 lg:col-span-4"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/[0.06] text-[#dfff68]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <Layers3 className="h-5 w-5 text-white/15" />
            </div>
            <h3 className="mt-7 text-xl font-semibold tracking-[-0.03em]">Your agents stay separated.</h3>
            <p className="mt-3 text-sm leading-6 text-white/42">Multi-tenant row-level security keeps bots, documents, and conversations inside their own boundary.</p>
            <div className="mt-8 grid grid-cols-3 gap-2">
              {['Agents', 'Docs', 'Chats'].map((item) => (
                <div key={item} className="rounded-xl border border-white/10 p-3 text-center">
                  <ShieldCheck className="mx-auto h-3.5 w-3.5 text-[#dfff68]" />
                  <span className="mt-2 block text-[9px] text-white/35">{item}</span>
                </div>
              ))}
            </div>
          </motion.article>

          <motion.article
            {...cardMotion}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="rounded-[28px] border border-white/10 bg-[#15191b] p-6 sm:p-8 lg:col-span-4"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/[0.06] text-[#dfff68]">
                <BarChart3 className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1.5 text-[9px] text-white/25">
                <Activity className="h-3 w-3" /> Live signals
              </span>
            </div>
            <h3 className="mt-7 text-xl font-semibold tracking-[-0.03em]">See what your docs do not answer.</h3>
            <p className="mt-3 text-sm leading-6 text-white/42">Use conversation analytics and knowledge gaps to improve the material behind the agent.</p>
            <div className="mt-8 flex h-20 items-end gap-1.5" aria-label="Illustrative conversation activity chart">
              {[34, 48, 42, 66, 58, 82, 74, 96, 72, 88, 64, 78].map((height, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-t-sm bg-[#dfff68] opacity-70"
                  style={{ height: height + '%' }}
                />
              ))}
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
