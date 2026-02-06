import { Bot, Github, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
    return (
        <footer className="bg-card border-t border-border py-12">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                            <Bot className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <span className="text-xl font-bold text-foreground">AgentForge</span>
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

                    {/* Social Links */}
                    <div className="flex items-center gap-4">
                        <a
                            href="https://github.com/MayureshTardekar"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <Github className="h-5 w-5" />
                        </a>
                        <a
                            href="https://linkedin.com/in/mayuresh-tardekar"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <Linkedin className="h-5 w-5" />
                        </a>
                        <a
                            href="mailto:mayutardekar1205@gmail.com"
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <Mail className="h-5 w-5" />
                        </a>
                    </div>
                </div>

                {/* Copyright */}
                <div className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground">
                    <p>
                        © {new Date().getFullYear()} AgentForge. Built with ❤️ by Mayuresh Tardekar
                    </p>
                </div>
            </div>
        </footer>
    );
}
