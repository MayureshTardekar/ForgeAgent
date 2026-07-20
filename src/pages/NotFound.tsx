import { ArrowLeft, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="auth-shell relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b0d0f] px-6 text-white">
    <div aria-hidden="true" className="landing-grid absolute inset-0 opacity-30" />
    <div aria-hidden="true" className="absolute h-80 w-80 rounded-full bg-[#dfff68]/10 blur-[100px]" />
    <div className="relative max-w-lg text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#dfff68] text-[#0b0d0f]">
        <Bot className="h-6 w-6" />
      </span>
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-[#dfff68]">404 · Route not found</p>
      <h1 className="app-page-title mt-4 text-5xl font-semibold tracking-[-0.065em] sm:text-6xl">This page is outside the knowledge base.</h1>
      <p className="mt-5 text-sm leading-6 text-white/45">The route may have moved or never existed. Return to ForgeAgent and keep building.</p>
      <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#dfff68] px-5 py-3 text-sm font-semibold text-[#0b0d0f] transition-transform hover:-translate-y-0.5">
        <ArrowLeft className="h-4 w-4" />
        Return home
      </Link>
    </div>
  </div>
);

export default NotFound;
