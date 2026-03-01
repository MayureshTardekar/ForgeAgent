const ALLOWED_ORIGINS = [
  'https://forgeagent.in',
  'https://www.forgeagent.in',
  'http://localhost:8080',
  'http://localhost:5173',
];

/**
 * Returns CORS headers with origin validation.
 * Allows listed origins explicitly; falls back to wildcard for widget/embed requests
 * (external sites load our iframe, which makes requests from our origin).
 */
export function getCorsHeaders(request?: Request): Record<string, string> {
  const origin = request?.headers?.get('origin') ?? '';
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : '*';
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
  };
}

/** @deprecated Use getCorsHeaders(req) instead for proper origin validation */
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};
