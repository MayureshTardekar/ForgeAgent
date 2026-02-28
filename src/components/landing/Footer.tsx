import { useRef, useState } from 'react';
import { Bot, Github, Linkedin, Mail, Twitter, ArrowRight, Zap, Users, Globe, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';

const productLinks = [
  { label: 'AI Chatbot Builder', href: '/dashboard', badge: null },
  { label: 'RAG Engine', href: '#features', badge: null },
  { label: 'Chat Widget', href: '#features', badge: null },
  { label: 'AI Actions', href: '#features', badge: 'NEW' },
  { label: 'Analytics', href: '/dashboard', badge: null },
];

const companyLinks = [
  { label: 'About Us', href: '#', badge: null },
  { label: 'Careers', href: '#', badge: 'HIRING' },
  { label: 'Blog', href: '#', badge: null },
  { label: 'Contact', href: 'mailto:mayutardekar1205@gmail.com', badge: null },
  { label: 'Partners', href: '#', badge: null },
];

const resourceLinks = [
  { label: 'Documentation', href: '#', badge: null },
  { label: 'API Reference', href: '#', badge: null },
  { label: 'Templates', href: '/dashboard', badge: null },
  { label: 'Changelog', href: '#', badge: 'NEW' },
  { label: 'Status Page', href: '#', badge: null },
];

const legalLinks = [
  { label: 'Privacy Policy', href: '#', badge: null },
  { label: 'Terms of Service', href: '#', badge: null },
  { label: 'Cookie Policy', href: '#', badge: null },
  { label: 'GDPR', href: '#', badge: null },
  { label: 'Security', href: '#', badge: null },
];

const stats = [
  { value: '99.9%', label: 'Uptime', icon: Zap },
  { value: '10k+', label: 'Bots Created', icon: Users },
  { value: '2M+', label: 'Messages Sent', icon: Globe },
  { value: '50ms', label: 'Avg Response', icon: Timer },
];

const socialLinks = [
  { href: 'https://x.com', icon: Twitter, label: 'Twitter/X' },
  { href: 'https://github.com/MayureshTardekar/agent-forge', icon: Github, label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/mayuop', icon: Linkedin, label: 'LinkedIn' },
  { href: 'mailto:mayutardekar1205@gmail.com', icon: Mail, label: 'Email' },
];

function FooterLinkGroup({ title, links }: { title: string; links: typeof productLinks }) {
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wider text-[#e8e8f0] mb-4">{title}</h4>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            {link.href.startsWith('mailto') || link.href.startsWith('http') ? (
              <a
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-2 text-sm text-[#9090a8] transition-all duration-300 hover:text-[#00d4ff] hover:translate-x-1"
              >
                <span className="relative">
                  {link.label}
                  <span className="absolute bottom-0 left-0 h-[1px] w-0 bg-[#00d4ff] transition-all duration-300 group-hover:w-full" />
                </span>
                {link.badge && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    link.badge === 'HIRING' ? 'bg-green-500/20 text-green-400' : 'bg-[#00d4ff]/20 text-[#00d4ff]'
                  }`}>
                    {link.badge}
                  </span>
                )}
              </a>
            ) : (
              <Link
                to={link.href}
                className="group flex items-center gap-2 text-sm text-[#9090a8] transition-all duration-300 hover:text-[#00d4ff] hover:translate-x-1"
              >
                <span className="relative">
                  {link.label}
                  <span className="absolute bottom-0 left-0 h-[1px] w-0 bg-[#00d4ff] transition-all duration-300 group-hover:w-full" />
                </span>
                {link.badge && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    link.badge === 'HIRING' ? 'bg-green-500/20 text-green-400' : 'bg-[#00d4ff]/20 text-[#00d4ff]'
                  }`}>
                    {link.badge}
                  </span>
                )}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer
      ref={ref}
      className="relative overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #0a0a0f 0%, #050508 100%)' }}
    >
      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
      />

      {/* Gradient top border */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#00d4ff] to-transparent opacity-60" />

      {/* Floating badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="absolute top-6 right-8 hidden lg:block"
      >
        <div className="relative">
          <div className="animate-pulse absolute inset-0 rounded-full bg-[#00d4ff]/20 blur-md" />
          <div className="relative rounded-full border border-[#00d4ff]/30 bg-[#00d4ff]/10 px-4 py-1.5 text-xs font-medium text-[#00d4ff]">
            Trusted by 10k+ teams
          </div>
        </div>
      </motion.div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Top Section — Brand + Link Columns */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="grid grid-cols-1 gap-12 pt-16 pb-12 md:grid-cols-3 lg:grid-cols-6"
        >
          {/* Brand + Newsletter (spans 2 cols on lg) */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00d4ff] to-[#0088cc] shadow-lg shadow-[#00d4ff]/20">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-[#e8e8f0]">ForgeAgent</span>
            </div>
            <p className="text-sm text-[#9090a8] mb-6 max-w-xs leading-relaxed">
              Build, train, and deploy AI chatbots for your website in minutes. No coding required.
            </p>

            {/* Newsletter */}
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-white/[0.06] bg-white/[0.03] px-4 py-2.5 text-sm text-[#e8e8f0] placeholder-[#5a5a70] outline-none transition-all duration-300 focus:border-[#00d4ff]/50 focus:shadow-[0_0_15px_rgba(0,212,255,0.15)]"
                  required
                />
              </div>
              <button
                type="submit"
                className={`flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                  subscribed
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-[#00d4ff] text-[#050508] hover:bg-[#00bce0] hover:shadow-[0_0_20px_rgba(0,212,255,0.3)]'
                }`}
              >
                {subscribed ? 'Subscribed!' : (
                  <>
                    Subscribe
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Link Groups */}
          <FooterLinkGroup title="Product" links={productLinks} />
          <FooterLinkGroup title="Company" links={companyLinks} />
          <FooterLinkGroup title="Resources" links={resourceLinks} />
          <FooterLinkGroup title="Legal" links={legalLinks} />
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-2 gap-4 py-10 lg:grid-cols-4"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.4, delay: 0.4 + i * 0.1 }}
              className="group relative overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 transition-all duration-300 hover:border-[#00d4ff]/20 hover:bg-white/[0.04]"
            >
              {/* Top accent line */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#00d4ff]/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="flex items-center gap-3">
                <stat.icon className="h-4 w-4 text-[#00d4ff]/60" />
                <span className="text-2xl font-bold text-[#e8e8f0]">{stat.value}</span>
              </div>
              <p className="mt-1 text-xs text-[#5a5a70]">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-white/[0.06]" />

        {/* Bottom Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col items-center justify-between gap-6 py-8 md:flex-row"
        >
          {/* Left: Copyright + legal */}
          <div className="flex flex-col items-center gap-3 md:flex-row md:items-center">
            <p className="text-sm text-[#5a5a70]">
              © {new Date().getFullYear()} ForgeAgent. All rights reserved.
            </p>
            <div className="hidden md:block h-3 w-[1px] bg-white/[0.1]" />
            <div className="flex items-center gap-4 text-xs text-[#5a5a70]">
              <a href="#" className="transition-colors hover:text-[#9090a8]">Privacy</a>
              <a href="#" className="transition-colors hover:text-[#9090a8]">Terms</a>
              <a href="#" className="transition-colors hover:text-[#9090a8]">Cookies</a>
            </div>
          </div>

          {/* Right: Social icons */}
          <div className="flex items-center gap-3">
            {socialLinks.map((social, i) => (
              <motion.a
                key={social.label}
                href={social.href}
                target={social.href.startsWith('mailto') ? undefined : '_blank'}
                rel={social.href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                aria-label={social.label}
                initial={{ opacity: 0, scale: 0 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.4, delay: 0.7 + i * 0.1, type: 'spring', stiffness: 200 }}
                whileHover={{ y: -3, boxShadow: '0 4px 15px rgba(0, 212, 255, 0.2)' }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] text-[#9090a8] transition-colors duration-300 hover:border-[#00d4ff]/30 hover:text-[#00d4ff]"
              >
                <social.icon className="h-4 w-4" />
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
