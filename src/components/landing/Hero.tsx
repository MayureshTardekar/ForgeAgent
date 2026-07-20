import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  ChevronRight,
  Code2,
  Copy,
  FileText,
  Github,
  Menu,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

const navLinks = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'GitHub', href: GITHUB_URL, external: true },
];

function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/10 bg-[#0b0d0f]/85 px-4 py-3 shadow-2xl shadow-black/20 backdrop-blur-xl sm:px-5"
      >
        <a href="#top" className="group flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#dfff68] text-[#0b0d0f] transition-transform duration-300 group-hover:-rotate-6">
            <Bot className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-[-0.02em] text-white sm:text-base">ForgeAgent</span>
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noreferrer' : undefined}
              className="flex items-center gap-1 text-sm text-white/60 transition-colors hover:text-white"
            >
              {link.label}
              {link.external && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link to="/auth" className="rounded-xl px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:text-white">
            Sign in
          </Link>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#0b0d0f] transition-transform hover:-translate-y-0.5"
          >
            Build an agent
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-white md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/10 bg-[#111416] p-3 shadow-2xl md:hidden"
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noreferrer' : undefined}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/5 hover:text-white"
            >
              {link.label}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ))}
          <Link
            to="/auth"
            onClick={() => setOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#dfff68] px-4 py-3 text-sm font-semibold text-[#0b0d0f]"
          >
            Build an agent
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </motion.div>
      )}
    </header>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[680px] rounded-[28px] border border-white/10 bg-[#15191b] p-2 shadow-[0_40px_120px_rgba(0,0,0,0.5)] sm:p-3">
      <div className="overflow-hidden rounded-[22px] border border-white/10 bg-[#f5f3eb] text-[#101314]">
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
            </div>
            <span className="hidden text-[11px] font-medium text-black/45 sm:inline">forgeagent / support-agent</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dfff68] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0b0d0f]" />
            Live
          </span>
        </div>

        <div className="grid min-h-[430px] grid-cols-1 sm:grid-cols-[150px_1fr]">
          <aside className="hidden border-r border-black/10 bg-[#efede4] p-4 sm:block">
            <div className="mb-5 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#0b0d0f] text-[#dfff68]">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold">Acme support</p>
                <p className="text-[9px] text-black/45">Friendly · concise</p>
              </div>
            </div>
            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-black/35">Knowledge</p>
            {['Product guide.pdf', 'Shipping policy.md', 'FAQ.txt'].map((document) => (
              <div key={document} className="mb-2 flex items-center gap-2 rounded-lg bg-white/70 px-2.5 py-2">
                <FileText className="h-3 w-3 text-black/45" />
                <span className="truncate text-[9px] text-black/65">{document}</span>
              </div>
            ))}
            <div className="mt-5 rounded-xl border border-dashed border-black/15 p-3 text-center">
              <span className="text-[9px] text-black/40">+ Add knowledge</span>
            </div>
          </aside>

          <div className="flex flex-col p-4 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-black/35">Preview conversation</p>
                <h3 className="mt-1 text-sm font-semibold sm:text-base">Grounded answers, in your voice</h3>
              </div>
              <button type="button" aria-label="Search conversation" className="grid h-8 w-8 place-items-center rounded-lg border border-black/10 text-black/45">
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-md bg-[#0b0d0f] px-4 py-3 text-xs leading-relaxed text-white/90">
                Can I change my delivery address after ordering?
              </div>
              <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-black/10 bg-white px-4 py-3 shadow-sm">
                <div className="mb-2 flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-[#dfff68]">
                    <Sparkles className="h-3 w-3" />
                  </span>
                  <span className="text-[10px] font-semibold">Acme support</span>
                </div>
                <p className="text-xs leading-relaxed text-black/70">
                  Yes. You can update the address before the order is packed. Open your order and choose <strong>Change delivery details</strong>.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#f0eee6] px-2 py-1 text-[9px] text-black/55">
                    <FileText className="h-2.5 w-2.5" /> Shipping policy · p. 2
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#f0eee6] px-2 py-1 text-[9px] text-black/55">
                    <Check className="h-2.5 w-2.5" /> 94% match
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-auto flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2.5">
              <span className="flex-1 text-[10px] text-black/35">Ask a question…</span>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#0b0d0f] text-white">
                <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#202527]/95 px-4 py-3 text-white shadow-xl backdrop-blur sm:left-auto sm:right-6 sm:w-[340px]">
        <Code2 className="h-4 w-4 shrink-0 text-[#dfff68]" />
        <code className="min-w-0 flex-1 truncate text-[9px] text-white/55 sm:text-[10px]">&lt;script src=&quot;/widget.js&quot; data-bot=&quot;acme&quot;&gt;</code>
        <Copy className="h-3.5 w-3.5 shrink-0 text-white/40" />
      </div>
    </div>
  );
}

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const previewY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const documentY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const codeY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 240]);

  return (
    <section ref={heroRef} id="top" className="relative min-h-screen overflow-hidden bg-[#0b0d0f] pb-24 pt-32 text-white sm:pt-40 lg:pb-32">
      <LandingNav />

      <motion.div
        aria-hidden="true"
        style={{ y: reduceMotion ? 0 : glowY }}
        className="absolute -right-40 -top-44 h-[620px] w-[620px] rounded-full bg-[#dfff68]/10 blur-[120px]"
      />
      <div aria-hidden="true" className="landing-grid absolute inset-0 opacity-30" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:px-8">
        <div className="relative z-10">
          <motion.a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white/60 transition-colors hover:border-[#dfff68]/40 hover:text-white"
          >
            <Github className="h-3.5 w-3.5" />
            Open source. Built in public.
            <ArrowUpRight className="h-3.5 w-3.5" />
          </motion.a>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="landing-display max-w-3xl text-[clamp(3.2rem,7vw,6.7rem)] font-semibold leading-[0.88] tracking-[-0.075em]"
          >
            Your docs.
            <span className="block text-white/35">A useful agent.</span>
            <span className="block text-[#dfff68]">One line of code.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-8 max-w-xl text-base leading-7 text-white/58 sm:text-lg sm:leading-8"
          >
            Turn PDFs, Markdown, and product knowledge into a source-grounded AI agent. Shape its voice, embed it anywhere, and keep control of the stack.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.26 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              to="/auth"
              className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-[#dfff68] px-6 py-4 text-sm font-semibold text-[#0b0d0f] transition-transform hover:-translate-y-1"
            >
              Build your agent
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 px-6 py-4 text-sm font-medium text-white transition-colors hover:bg-white/5"
            >
              <Github className="h-4 w-4" />
              View on GitHub
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.38 }}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[11px] font-medium uppercase tracking-[0.12em] text-white/35"
          >
            <span>PDF · MD · TXT</span>
            <span className="hidden h-4 w-px bg-white/10 sm:block" />
            <span>Gemini + Groq</span>
            <span className="hidden h-4 w-px bg-white/10 sm:block" />
            <span>Supabase + pgvector</span>
          </motion.div>
        </div>

        <div className="relative min-h-[520px] lg:min-h-[640px]">
          <motion.div style={{ y: reduceMotion ? 0 : previewY }} className="absolute inset-x-0 top-0 lg:top-8">
            <ProductPreview />
          </motion.div>

          <motion.div
            aria-hidden="true"
            style={{ y: reduceMotion ? 0 : documentY }}
            className="absolute -left-2 top-24 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#202527]/90 px-3 py-2.5 shadow-xl backdrop-blur-xl sm:flex lg:-left-8"
          >
            <FileText className="h-4 w-4 text-[#dfff68]" />
            <span className="text-[10px] text-white/70">Knowledge indexed</span>
            <Check className="h-3.5 w-3.5 text-[#dfff68]" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            style={{ y: reduceMotion ? 0 : codeY }}
            className="absolute -right-3 bottom-20 hidden rounded-xl border border-white/10 bg-[#202527]/90 px-3 py-2.5 text-[10px] text-white/60 shadow-xl backdrop-blur-xl sm:block lg:-right-7"
          >
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#dfff68]" />
            Widget connected
          </motion.div>
        </div>
      </div>
    </section>
  );
}
