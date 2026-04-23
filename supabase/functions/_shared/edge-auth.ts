/**
 * Auth helpers when Edge Function gateway JWT verification is disabled (e.g. ES256 session tokens).
 * Security model: require project anon apikey on every invoke + validate session in code for dashboard routes.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import type { SupabaseClient, User } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import { errorResponse } from "./error-handler.ts";

/** Reject callers that omit or spoof the Supabase anon key (public, but project-specific). */
export function requireValidAnonApikey(
    req: Request,
    cors: Record<string, string>,
): Response | null {
    const internalExpected = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const expectedAnon = Deno.env.get("EXPECTED_ANON_KEY") ?? "";
    const provided = req.headers.get("apikey")?.trim() ?? "";
    
    if (provided !== internalExpected && provided !== expectedAnon) {
        return new Response(
            JSON.stringify({ 
                error: "Invalid or missing apikey",
                debug: {
                    expectedLen: internalExpected.length,
                    providedLen: provided.length,
                    expectedPrefix: internalExpected.substring(0, 10),
                    providedPrefix: provided.substring(0, 10),
                    authHeaderStart: req.headers.get("authorization")?.substring(0, 15)
                }
            }),
            { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } }
        );
    }
    return null;
}

export type SessionAuth =
    | { ok: false; response: Response }
    | { ok: true; client: SupabaseClient; user: User };

/** Valid apikey + non-empty Bearer + resolved Supabase user (supports ES256 access tokens). */
export async function requireSessionUser(
    req: Request,
    cors: Record<string, string>,
): Promise<SessionAuth> {
    const badKey = requireValidAnonApikey(req, cors);
    if (badKey) return { ok: false, response: badKey };

    const authHeader = req.headers.get("Authorization")?.trim() ?? "";
    if (!authHeader.startsWith("Bearer ")) {
        return { ok: false, response: errorResponse("Authentication required", 401, cors) };
    }
    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
        return { ok: false, response: errorResponse("Authentication required", 401, cors) };
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const client = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) {
        return { ok: false, response: errorResponse("Authentication required", 401, cors) };
    }

    return { ok: true, client, user };
}
