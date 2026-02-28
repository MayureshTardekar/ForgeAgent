import { useRef } from 'react';
import { Bot, Github, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';

const socialLinks = [
  { href: 'https://github.com/MayureshTardekar', icon: Github, label: 'GitHub' },
  { href: 'https://linkedin.com/in/mayuresh-tardekar', icon: Linkedin, label: 'LinkedIn' },
  { href: 'mailto:mayutardekar1205@gmail.com', icon: Mail, label: 'Email' },
];

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <footer ref={ref} className="bg-card border-t border-border py-12">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center justify-between gap-8 md:flex-row"
        >
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Bot className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">ForgeAgent</span>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
            <Link to="/dashboard" className="hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <a href="#features" className="hover:text-foreground transition-colors">
              Features
            </a>
            <a
              href="https://github.com/MayureshTardekar/agent-forge"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              GitHub
            </a>
          </div>

          {/* Social Links - staggered scale-in */}
          <div className="flex items-center gap-4">
            {socialLinks.map((social, i) => (
              <motion.a
                key={social.label}
                href={social.href}
                target={social.href.startsWith('mailto') ? undefined : '_blank'}
                rel={social.href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                initial={{ opacity: 0, scale: 0 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.1, type: 'spring', stiffness: 200 }}
                className="text-muted-foreground hover:text-foreground transition-colors"
                whileHover={{ scale: 1.2 }}
              >
                <social.icon className="h-5 w-5" />
              </motion.a>
            ))}
          </div>
        </motion.div>

        {/* Copyright */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground"
        >
          <p>© {new Date().getFullYear()} ForgeAgent. Built with ❤️ by Mayuresh Tardekar</p>
        </motion.div>
      </div>
    </footer>
  );
}
