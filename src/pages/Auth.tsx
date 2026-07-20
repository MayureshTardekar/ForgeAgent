import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

type AuthView = 'auth' | 'forgot-password';

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export default function Auth() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [view, setView] = useState<AuthView>('auth');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) navigate('/dashboard', { replace: true });
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/dashboard', { replace: true });
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      toast.error('Please enter your email');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    return true;
  };

  const validateInputs = () => {
    if (!validateEmail(email)) return false;
    if (!password) {
      toast.error('Please enter your password');
      return false;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    if (!validateInputs()) return;
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        if (error.message.includes('Invalid login credentials')) toast.error('Invalid email or password');
        else if (error.message.includes('Email not confirmed')) toast.error('Please verify your email before signing in');
        else toast.error(error.message);
        return;
      }
      toast.success('Welcome back!');
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (event: FormEvent) => {
    event.preventDefault();
    if (!validateInputs()) return;
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: window.location.origin + '/dashboard' },
      });
      if (error) {
        if (error.message.includes('already registered')) {
          toast.error('This email is already registered. Try signing in instead.');
        } else {
          toast.error(error.message);
        }
        return;
      }
      toast.success('Account created! Check your email to verify your account.');
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!validateEmail(email)) return;
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin + '/auth',
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success('Password reset email sent! Check your inbox.');
      setView('auth');
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + '/dashboard' },
      });
      if (error) toast.error(error.message);
    } catch {
      toast.error('Failed to sign in with Google');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const passwordControl = (id: string, autoComplete: string) => (
    <div className="relative">
      <Input
        id={id}
        type={showPassword ? 'text' : 'password'}
        placeholder="At least 6 characters"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={isLoading}
        autoComplete={autoComplete}
        className="pr-11"
      />
      <button
        type="button"
        onClick={() => setShowPassword((value) => !value)}
        className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
      </button>
    </div>
  );

  return (
    <div className="auth-shell min-h-screen bg-[#0b0d0f] lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden min-h-screen overflow-hidden p-10 text-white lg:flex lg:flex-col xl:p-14">
        <div aria-hidden="true" className="landing-grid absolute inset-0 opacity-30" />
        <div aria-hidden="true" className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-[#dfff68]/10 blur-[100px]" />

        <Link to="/" className="relative z-10 inline-flex w-fit items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#dfff68] text-[#0b0d0f]">
            <Bot className="h-[18px] w-[18px]" />
          </span>
          <span className="font-semibold tracking-[-0.025em]">ForgeAgent</span>
        </Link>

        <div className="relative z-10 my-auto max-w-2xl py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#dfff68]">Your knowledge, at work</p>
          <h1 className="app-page-title mt-6 text-6xl font-semibold leading-[0.9] tracking-[-0.07em] xl:text-7xl">
            Build the agent your docs already know how to be.
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/48">
            Upload source material, shape the voice, and deploy a grounded AI agent without stitching the infrastructure together yourself.
          </p>

          <div className="mt-10 max-w-xl rounded-[26px] border border-white/10 bg-white/[0.045] p-4 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-[10px] text-white/45">
                <Sparkles className="h-3.5 w-3.5 text-[#dfff68]" />
                Support agent
              </div>
              <span className="inline-flex items-center gap-1.5 text-[9px] text-[#dfff68]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#dfff68]" />
                Grounded
              </span>
            </div>
            <div className="mt-4 grid grid-cols-[0.85fr_1.15fr] gap-3">
              <div className="space-y-2">
                {['Product guide.pdf', 'Shipping.md', 'Returns.txt'].map((name) => (
                  <div key={name} className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/15 px-3 py-2.5">
                    <FileText className="h-3 w-3 text-[#dfff68]" />
                    <span className="truncate text-[9px] text-white/45">{name}</span>
                    <Check className="ml-auto h-3 w-3 text-[#dfff68]" />
                  </div>
                ))}
              </div>
              <div className="rounded-2xl bg-[#f4f1e8] p-3 text-[#0b0d0f]">
                <p className="text-[9px] font-semibold">Can I update my delivery address?</p>
                <p className="mt-2 text-[9px] leading-4 text-black/55">
                  Yes—until your order is packed. Open the order and choose <strong>Change delivery details</strong>.
                </p>
                <span className="mt-3 inline-flex rounded-md bg-black/[0.06] px-2 py-1 text-[8px] text-black/45">Shipping.md · p.2</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-[10px] font-medium uppercase tracking-[0.12em] text-white/25">
          <span>Source grounded</span>
          <span className="h-3 w-px bg-white/10" />
          <span>Multi-model</span>
          <span className="h-3 w-px bg-white/10" />
          <span>Open source</span>
        </div>
      </section>

      <section className="flex min-h-screen items-center bg-background px-5 py-10 sm:px-10 lg:px-12 xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <Link to="/" className="group flex items-center gap-2.5">
              <span className="app-icon-tile grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Bot className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold">ForgeAgent</span>
            </Link>
            <Link to="/" className="text-xs font-medium text-muted-foreground hover:text-foreground">Back home</Link>
          </div>

          {view === 'forgot-password' ? (
            <div>
              <button
                type="button"
                onClick={() => setView('auth')}
                className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to sign in
              </button>
              <p className="app-kicker">Account recovery</p>
              <h2 className="app-page-title mt-3 text-4xl font-semibold tracking-[-0.055em]">Reset your password.</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Enter the email attached to your workspace and we’ll send a secure reset link.</p>
              <form onSubmit={handleForgotPassword} className="mt-8 space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email address</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={isLoading}
                    autoComplete="email"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                  {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending link…</> : <>Send reset link <ArrowRight className="h-4 w-4" /></>}
                </Button>
              </form>
            </div>
          ) : (
            <div>
              <p className="app-kicker">Welcome to ForgeAgent</p>
              <h2 className="app-page-title mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">Enter your workspace.</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Sign in to manage agents, knowledge, conversations, and performance.</p>

              <Button
                variant="outline"
                size="lg"
                className="mt-8 w-full"
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading || isLoading}
              >
                {isGoogleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
                Continue with Google
              </Button>

              <div className="my-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/60">
                <span className="h-px flex-1 bg-border" />
                Or use email
                <span className="h-px flex-1 bg-border" />
              </div>

              <Tabs defaultValue="signin" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Sign in</TabsTrigger>
                  <TabsTrigger value="signup">Create account</TabsTrigger>
                </TabsList>

                <TabsContent value="signin" className="mt-6">
                  <form onSubmit={handleSignIn} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="signin-email">Email address</Label>
                      <Input
                        id="signin-email"
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        disabled={isLoading}
                        autoComplete="email"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="signin-password">Password</Label>
                        <button type="button" onClick={() => setView('forgot-password')} className="text-xs font-semibold text-muted-foreground hover:text-foreground">
                          Forgot password?
                        </button>
                      </div>
                      {passwordControl('signin-password', 'current-password')}
                    </div>
                    <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                      {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : <>Sign in <ArrowRight className="h-4 w-4" /></>}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup" className="mt-6">
                  <form onSubmit={handleSignUp} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email address</Label>
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        disabled={isLoading}
                        autoComplete="email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Password</Label>
                      {passwordControl('signup-password', 'new-password')}
                    </div>
                    <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                      {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating workspace…</> : <>Create workspace <ArrowRight className="h-4 w-4" /></>}
                    </Button>
                    <div className="flex items-start gap-2 rounded-xl border border-border bg-card/60 p-3 text-[11px] leading-5 text-muted-foreground">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" />
                      Your agents, documents, and conversations remain isolated inside your account.
                    </div>
                  </form>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
