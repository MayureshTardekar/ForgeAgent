const ALLOWED_ORIGINS = [
  "https://forgeagent.in",
  "https://www.forgeagent.in",
  "http://localhost:8080",
  "http://localhost:5173",
];

/** Typical Vite / preview / dev server ports — only used with private LAN or loopback hosts. */
const DEV_HTTP_PORTS = new Set(["80", "3000", "4173", "5173", "5174", "8080", "8081"]);

function isPrivateLanHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h === "127.0.0.1" || h === "::1") return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  // 172.16.0.0 – 172.31.255.255
  if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  return false;
}

/**
 * Reflect Origin for local / LAN dev (e.g. http://192.168.56.1:8080 from VirtualBox or phone testing).
 * Public widget/embed origins not in ALLOWED_ORIGINS still fall back to "*".
 */
function shouldReflectDevOrigin(origin: string): boolean {
  try {
    const u = new URL(origin);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    const port = u.port || (u.protocol === "https:" ? "443" : "80");
    if (!DEV_HTTP_PORTS.has(port)) return false;
    return isPrivateLanHost(u.hostname);
  } catch {
    return false;
  }
}

function resolveAllowOrigin(origin: string): string {
  if (!origin) return "*";
  if (ALLOWED_ORIGINS.includes(origin)) return origin;
  if (shouldReflectDevOrigin(origin)) return origin;
  return "*";
}

/**
 * Returns CORS headers with origin validation.
 * Allows listed origins explicitly; reflects common LAN/localhost dev URLs; falls back to wildcard
 * for widget/embed requests (external sites load our iframe, which makes requests from our origin).
 */
export function getCorsHeaders(request?: Request): Record<string, string> {
  const origin = request?.headers?.get("origin") ?? "";
  const allowedOrigin = resolveAllowOrigin(origin);
  const headers: Record<string, string> = {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-widget-embed-secret, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Max-Age": "86400",
  };
  if (allowedOrigin !== "*") {
    headers.Vary = "Origin";
  }
  return headers;
}

/** @deprecated Use getCorsHeaders(req) instead for proper origin validation */
export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-widget-embed-secret, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
