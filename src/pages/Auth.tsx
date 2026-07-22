import { Brand } from '@/components/m3/Brand';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

type AuthView = 'auth' | 'forgot-password';
type AuthMode = 'signin' | 'signup';

function GoogleIcon() {
  return (
    // slot is for Material Web icon projection
    <svg {...{ slot: 'icon' }} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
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
  const [mode, setMode] = useState<AuthMode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const tabsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) navigate('/dashboard', { replace: true });
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/dashboard', { replace: true });
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;
    const onChange = () => {
      const index = (tabs as HTMLElement & { activeTabIndex?: number }).activeTabIndex ?? 0;
      setMode(index === 0 ? 'signin' : 'signup');
    };
    tabs.addEventListener('change', onChange);
    return () => tabs.removeEventListener('change', onChange);
  }, [view]);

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
        options: { emailRedirectTo: `${window.location.origin}/dashboard` },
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
        redirectTo: `${window.location.origin}/auth`,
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
        options: { redirectTo: `${window.location.origin}/dashboard` },
      });
      if (error) toast.error(error.message);
    } catch {
      toast.error('Failed to sign in with Google');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="md-auth">
      <div className="md-auth-grid">
        <section className="md-auth-brand" aria-label="ForgeAgent product story">
          <div className="md-auth-brand-inner">
            <Brand to="/" markVariant="on-primary" meta="Source-grounded agents" />

            <div className="my-auto py-10">
              <span className="md-chip" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff8f6' }}>
                Source-grounded workspace
              </span>
              <h1 className="md-typescale-display-small mt-5 max-w-lg" style={{ color: '#fff8f6' }}>
                Build agents that show their work.
              </h1>
              <p className="md-typescale-body-large mt-4 max-w-md opacity-90" style={{ color: '#fff8f6' }}>
                Upload knowledge, configure grounding, and embed a cited agent — without stitching the retrieval stack yourself.
              </p>

              <figure className="md-auth-art">
                <img
                  src="/auth-brand-illustration.png"
                  alt="Abstract documents and citation chips representing grounded knowledge retrieval"
                  width={1600}
                  height={1000}
                  decoding="async"
                  fetchPriority="high"
                />
                <figcaption className="md-auth-art-caption">
                  <span>Knowledge → retrieval → cited answer</span>
                  <span style={{ opacity: 0.85 }}>Evidence visible</span>
                </figcaption>
              </figure>
            </div>

            <div className="md-typescale-label-medium flex flex-wrap gap-4 opacity-75">
              <span>Source grounded</span>
              <span aria-hidden="true">·</span>
              <span>Multi-model</span>
              <span aria-hidden="true">·</span>
              <span>Open source</span>
            </div>
          </div>
        </section>

        <section className="md-auth-panel">
          <div className="md-auth-form">
            <div className="mb-2 flex items-center justify-between lg:hidden">
              <Brand to="/" meta="Workspace access" />
              <md-text-button href="/">Home</md-text-button>
            </div>

            {view === 'forgot-password' ? (
              <div className="grid gap-4">
                <md-text-button type="button" onClick={() => setView('auth')}>
                  <md-icon slot="icon">arrow_back</md-icon>
                  Back to sign in
                </md-text-button>
                <p className="md-typescale-label-medium m-0" style={{ color: 'var(--md-sys-color-primary)' }}>
                  Account recovery
                </p>
                <h2 className="md-typescale-headline-small m-0">Reset your password</h2>
                <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Enter the email for your workspace and we will send a secure reset link.
                </p>
                <form onSubmit={handleForgotPassword} className="grid gap-4">
                  <md-filled-text-field
                    label="Email address"
                    type="email"
                    name="email"
                    autocomplete="email"
                    value={email}
                    disabled={isLoading || undefined}
                    onInput={(event) => setEmail((event.target as HTMLInputElement).value)}
                  />
                  <md-filled-button type="submit" disabled={isLoading || undefined}>
                    {isLoading ? 'Sending link…' : 'Send reset link'}
                    {!isLoading && <md-icon slot="icon">arrow_forward</md-icon>}
                  </md-filled-button>
                </form>
              </div>
            ) : (
              <div className="grid gap-4">
                <p className="md-typescale-label-medium m-0" style={{ color: 'var(--md-sys-color-primary)' }}>
                  Welcome to ForgeAgent
                </p>
                <h2 className="md-typescale-headline-small m-0">
                  {mode === 'signin' ? 'Sign in to your workspace' : 'Create your workspace'}
                </h2>
                <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Manage agents, knowledge, conversations, and answer quality.
                </p>

                <md-tabs ref={tabsRef as never} activeTabIndex={mode === 'signin' ? 0 : 1}>
                  <md-primary-tab>Sign in</md-primary-tab>
                  <md-primary-tab>Create account</md-primary-tab>
                </md-tabs>

                <md-outlined-button
                  type="button"
                  disabled={isGoogleLoading || isLoading || undefined}
                  onClick={handleGoogleSignIn}
                >
                  <GoogleIcon />
                  {isGoogleLoading ? 'Connecting…' : 'Continue with Google'}
                </md-outlined-button>

                <md-divider />

                <form onSubmit={mode === 'signin' ? handleSignIn : handleSignUp} className="grid gap-4">
                  <md-filled-text-field
                    label="Email address"
                    type="email"
                    name="email"
                    autocomplete="email"
                    value={email}
                    disabled={isLoading || undefined}
                    onInput={(event) => setEmail((event.target as HTMLInputElement).value)}
                  />

                  <div className="relative grid gap-1">
                    <md-filled-text-field
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autocomplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      value={password}
                      disabled={isLoading || undefined}
                      supporting-text={mode === 'signup' ? 'At least 6 characters' : undefined}
                      onInput={(event) => setPassword((event.target as HTMLInputElement).value)}
                    />
                    <div className="flex items-center justify-between">
                      {mode === 'signin' ? (
                        <md-text-button type="button" onClick={() => setView('forgot-password')}>
                          Forgot password?
                        </md-text-button>
                      ) : <span />}
                      <md-icon-button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((value) => !value)}
                      >
                        <md-icon>{showPassword ? 'visibility_off' : 'visibility'}</md-icon>
                      </md-icon-button>
                    </div>
                  </div>

                  <md-filled-button type="submit" disabled={isLoading || undefined}>
                    {isLoading
                      ? (mode === 'signin' ? 'Signing in…' : 'Creating workspace…')
                      : (mode === 'signin' ? 'Sign in' : 'Create workspace')}
                    {!isLoading && <md-icon slot="icon">arrow_forward</md-icon>}
                  </md-filled-button>

                  {mode === 'signup' && (
                    <div
                      className="md-typescale-body-medium flex items-start gap-2 rounded-xl p-3"
                      style={{
                        background: 'var(--md-sys-color-secondary-container)',
                        color: 'var(--md-sys-color-on-secondary-container)',
                      }}
                    >
                      <md-icon style={{ fontSize: 20 }}>verified_user</md-icon>
                      <span>Your agents, documents, and conversations stay isolated inside your account.</span>
                    </div>
                  )}
                </form>
              </div>
            )}

            <p className="md-typescale-body-small m-0 text-center" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              By continuing you agree to the ForgeAgent terms and privacy policy.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
