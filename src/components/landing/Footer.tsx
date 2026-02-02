import { Bot, Github, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
    return (
        <footer className="bg-slate-900 py-12">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
                            <Bot className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white">AgentForge</span>
                    </div>

                    {/* Links */}
                    <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-slate-400">
                        <Link to="/dashboard" className="hover:text-white transition-colors">
                            Dashboard
                        </Link>
                        <a href="#features" className="hover:text-white transition-colors">
                            Features
                        </a>
                        <a
                            href="https://github.com/MayureshTardekar/agent-forge"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white transition-colors"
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
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Github className="h-5 w-5" />
                        </a>
                        <a
                            href="https://linkedin.com/in/mayuresh-tardekar"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Linkedin className="h-5 w-5" />
                        </a>
                        <a
                            href="mailto:mayutardekar1205@gmail.com"
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            <Mail className="h-5 w-5" />
                        </a>
                    </div>
                </div>

                {/* Copyright */}
                <div className="mt-8 border-t border-slate-800 pt-8 text-center text-sm text-slate-500">
                    <p>
                        © {new Date().getFullYear()} AgentForge. Built with ❤️ by Mayuresh Tardekar
                    </p>
                </div>
            </div>
        </footer>
    );
}
