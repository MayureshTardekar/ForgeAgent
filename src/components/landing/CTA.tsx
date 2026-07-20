import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Copy, Github, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';
const cloneCommand = 'git clone https://github.com/MayureshTardekar/ForgeAgent.git';

export function CTA() {
  const [copied, setCopied] = useState(false);

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(cloneCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="bg-[#f4f1e8] px-3 py-3 sm:px-6 sm:py-6">
      <div className="relative mx-auto max-w-[1480px] overflow-hidden rounded-[24px] bg-[#dfff68] px-5 py-16 text-[#0b0d0f] sm:rounded-[34px] sm:px-10 sm:py-24 lg:px-12 xl:px-16 xl:py-28">
        <div aria-hidden="true" className="absolute -right-20 -top-28 h-80 w-80 rounded-full border-[60px] border-black/[0.04]" />
        <div aria-hidden="true" className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full border-[50px] border-black/[0.04]" />

        <div className="relative grid min-w-0 items-end gap-10 sm:gap-14 xl:grid-cols-[minmax(0,1fr)_minmax(20rem,0.72fr)]">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            className="min-w-0"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/45">Open source, end to end</p>
            <h2 className="landing-display mt-6 max-w-4xl text-[clamp(2.65rem,12vw,5.4rem)] font-semibold leading-[0.9] tracking-[-0.065em] sm:tracking-[-0.07em]">
              Run it. Own it. Improve it.
            </h2>
            <p className="mt-7 max-w-2xl text-base leading-7 text-black/58 sm:text-lg">
              Start in the hosted builder or inspect the stack yourself. ForgeAgent keeps the path from document to deployed agent visible and adaptable.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/auth"
                className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0b0d0f] px-6 py-4 text-sm font-semibold text-white transition-transform hover:-translate-y-1"
              >
                Build an agent
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-2xl border border-black/15 px-6 py-4 text-sm font-semibold transition-colors hover:bg-black/[0.05]"
              >
                <Github className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110" />
                Explore the repository
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ delay: 0.1 }}
            className="min-w-0 rounded-[22px] bg-[#0b0d0f] p-3 text-white shadow-[0_30px_80px_rgba(0,0,0,0.2)] sm:rounded-[26px] sm:p-4 xl:max-w-xl xl:justify-self-end"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-2 pb-3">
              <div className="flex items-center gap-2 text-[10px] text-white/40">
                <Terminal className="h-3.5 w-3.5 text-[#dfff68]" />
                Start from source
              </div>
              <span className="rounded-full bg-[#dfff68]/10 px-2 py-1 text-[9px] font-medium text-[#dfff68]">GitHub</span>
            </div>
            <div className="mt-3 grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-white/[0.06] px-3 py-4 sm:px-4">
              <span className="text-[#dfff68]">$</span>
              <code className="block min-w-0 truncate text-[10px] text-white/58 sm:text-xs" title={cloneCommand}>{cloneCommand}</code>
              <button
                type="button"
                onClick={copyCommand}
                aria-label={copied ? 'Clone command copied' : 'Copy clone command'}
                className="group grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-white/45 transition-colors hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#dfff68]" /> : <Copy className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110" />}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 px-1 pt-3 min-[420px]:grid-cols-3">
              {['React', 'Supabase', 'pgvector'].map((item) => (
                <div key={item} className="rounded-xl border border-white/10 px-2 py-2.5 text-center text-[9px] text-white/38">
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
