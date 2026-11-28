import { useRef, useState } from 'react';
import { Bot, Github, Linkedin, Mail, Twitter, ArrowRight } from 'lucide-react';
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
  { label: 'Documentation', href: '/docs', badge: null },
  { label: 'API Reference', href: '/docs/reference/api/chat', badge: null },
  { label: 'Quickstart', href: '/docs/getting-started/quickstart', badge: null },
  { label: 'Security', href: '/docs/guides/security', badge: null },
  { label: 'Troubleshooting', href: '/docs/reference/troubleshooting', badge: null },
];

const legalLinks = [
  { label: 'Privacy Policy', href: '#', badge: null },
  { label: 'Terms of Service', href: '#', badge: null },
  { label: 'Cookie Policy', href: '#', badge: null },
  { label: 'GDPR', href: '#', badge: null },
  { label: 'Security', href: '#', badge: null },
];

const socialLinks = [
  { href: 'https://x.com', icon: Twitter, label: 'Twitter/X' },
  { href: 'https://github.com/MayureshTardekar/ForgeAgent', icon: Github, label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/mayuop', icon: Linkedin, label: 'LinkedIn' },
  { href: 'mailto:mayutardekar1205@gmail.com', icon: Mail, label: 'Email' },
];

function FooterLinkGroup({ title, links }: { title: string; links: typeof productLinks }) {
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground mb-4">{title}</h4>
      <ul className="space-y-3">
        {links.map((link) => {
          const className = "group flex items-center gap-2 text-sm text-muted-foreground transition-all duration-300 hover:text-primary hover:translate-x-1";
          const inner = (
            <>
              <span className="relative">
                {link.label}
                <span className="absolute bottom-0 left-0 h-[1px] w-0 bg-primary transition-all duration-300 group-hover:w-full" />
              </span>
              {link.badge && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                  link.badge === 'HIRING' ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'
                }`}>
                  {link.badge}
                </span>
              )}
            </>
          );

          if (link.href.startsWith('mailto') || link.href.startsWith('http')) {
            return (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith('http') ? '_blank' : undefined}
                  rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className={className}
                >
                  {inner}
                </a>
              </li>
            );
          }

          return (
            <li key={link.label}>
              <Link to={link.href} className={className}>
                {inner}
              </Link>
            </li>
          );
        })}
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
      className="relative overflow-hidden bg-card border-t border-border"
    >
      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--border)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
      />

      {/* Gradient top border */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-60" />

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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg">
                <Bot className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">ForgeAgent</span>
            </div>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs leading-relaxed">
              Build, train, and deploy AI chatbots for your website in minutes. No coding required.
            </p>

            {/* Newsletter */}
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none transition-all duration-300 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>
              <button
                type="submit"
                className={`flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                  subscribed
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-primary text-primary-foreground hover:bg-primary/90'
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

        {/* Divider */}
        <div className="h-[1px] w-full bg-border" />

        {/* Bottom Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col items-center justify-between gap-6 py-8 md:flex-row"
        >
          {/* Left: Copyright + legal */}
          <div className="flex flex-col items-center gap-3 md:flex-row md:items-center">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} ForgeAgent. All rights reserved.
            </p>
            <div className="hidden md:block h-3 w-[1px] bg-border" />
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <a href="#" className="transition-colors hover:text-foreground">Privacy</a>
              <a href="#" className="transition-colors hover:text-foreground">Terms</a>
              <a href="#" className="transition-colors hover:text-foreground">Cookies</a>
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
                transition={{ duration: 0.4, delay: 0.5 + i * 0.1, type: 'spring', stiffness: 200 }}
                whileHover={{ y: -3 }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors duration-300 hover:border-primary/30 hover:text-primary"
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
