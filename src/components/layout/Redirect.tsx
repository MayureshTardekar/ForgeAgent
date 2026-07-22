import { Navigate, useParams, useSearchParams } from 'react-router-dom';

/** Map legacy dashboard URLs into the new product IA. */
export function RedirectTo({ to }: { to: string }) {
  return <Navigate to={to} replace />;
}

export function RedirectBotToStudio({ step }: { step: string }) {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/dashboard/agents/${id}?step=${step}`} replace />;
}

export function RedirectDocuments() {
  return <Navigate to="/dashboard/agents" replace />;
}

export function RedirectWithTab({ base, tab }: { base: string; tab: string }) {
  const [params] = useSearchParams();
  const next = new URLSearchParams(params);
  next.set('tab', tab);
  return <Navigate to={`${base}?${next.toString()}`} replace />;
}
