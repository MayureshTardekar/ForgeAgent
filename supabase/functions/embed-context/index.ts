import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import { requireValidAnonApikey } from "../_shared/edge-auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
    effectiveRequestOrigin,
    isOriginAllowedForWidget,
    readWidgetSecretFromRequest,
    widgetEmbedSecretValid,
} from "../_shared/widget-access.ts";

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Per-bot aggregate cap for embed bootstrap / poll (protects DB + owner). */
const EMBED_CONTEXT_PER_BOT_PER_MIN = 120;

serve(async (req) => {
    const cors = getCorsHeaders(req);

    const err = (msg: string, status: number) =>
        new Response(JSON.stringify({ error: msg }), {
            status,
            headers: { ...cors, "Content-Type": "application/json" },
        });

    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: cors });
    }

    const apiReject = requireValidAnonApikey(req, cors);
    if (apiReject) return apiReject;

    if (req.method !== "POST") {
        return err("Method not allowed", 405);
    }

    try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
        const admin = createClient(supabaseUrl, serviceKey);

        let body: {
            bot_id?: string;
            conversation_id?: string | null;
            after_created_at?: string | null;
            widget_secret?: string | null;
        };
        try {
            body = await req.json();
        } catch {
            return err("Invalid JSON body", 400);
        }

        const bot_id = body.bot_id;
        if (!bot_id || !UUID_REGEX.test(bot_id)) {
            return err("Invalid bot_id", 400);
        }
        const conversation_id = body.conversation_id?.trim() || null;
        if (conversation_id && !UUID_REGEX.test(conversation_id)) {
            return err("Invalid conversation_id", 400);
        }

        const origin = effectiveRequestOrigin(req);
        const widgetSecret = readWidgetSecretFromRequest(req, body.widget_secret);

        const [botRow, domainsResult, configResult] = await Promise.all([
            admin.from("bots").select("id, name, user_id").eq("id", bot_id).single(),
            admin.from("bot_allowed_domains").select("domain").eq("bot_id", bot_id),
            admin.from("bot_configs").select(
                "welcome_message, widget_theme, primary_color, avatar_url, quick_replies, cta_button_label, cta_button_url, widget_embed_secret",
            ).eq("bot_id", bot_id).single(),
        ]);

        if (!botRow.data) {
            return err("Bot not found", 404);
        }

        const ownerId = botRow.data.user_id as string;
        const cfg = configResult.data;

        if (!widgetEmbedSecretValid(widgetSecret, cfg?.widget_embed_secret as string | null)) {
            console.warn(`[embed-context] Bad widget secret for bot ${bot_id}`);
            return err("Forbidden", 403);
        }

        const { data: allowedDomains, error: domainErr } = domainsResult;
        if (domainErr) {
            console.error("[embed-context] domain lookup:", domainErr.message);
        }
        if (!isOriginAllowedForWidget(origin, allowedDomains ?? null)) {
            console.warn(`[embed-context] Blocked origin ${origin} for bot ${bot_id}`);
            return err("Domain not allowed", 403);
        }

        const { count: burst } = await admin
            .from("usage_logs")
            .select("*", { count: "exact", head: true })
            .eq("bot_id", bot_id)
            .eq("request_type", "embed_context")
            .gte("created_at", new Date(Date.now() - 60_000).toISOString());

        if ((burst ?? 0) >= EMBED_CONTEXT_PER_BOT_PER_MIN) {
            return err("Too many requests. Please wait a moment.", 429);
        }

        let messages: { id: string; role: string; content: string; created_at: string }[] = [];
        let handoff_pending = false;

        if (conversation_id) {
            const { data: conv, error: convErr } = await admin
                .from("conversations")
                .select("id, bot_id")
                .eq("id", conversation_id)
                .single();

            if (convErr || !conv || conv.bot_id !== bot_id) {
                return err("Conversation not found", 404);
            }

            let q = admin
                .from("messages")
                .select("id, role, content, created_at")
                .eq("conversation_id", conversation_id)
                .order("created_at", { ascending: true });

            if (body.after_created_at) {
                q = q.gt("created_at", body.after_created_at);
            }

            const { data: msgRows, error: msgErr } = await q;
            if (msgErr) throw msgErr;
            messages = (msgRows ?? []) as typeof messages;

            const { data: ho } = await admin
                .from("human_handoffs")
                .select("id")
                .eq("conversation_id", conversation_id)
                .in("status", ["pending", "in_progress"])
                .limit(1);

            handoff_pending = (ho?.length ?? 0) > 0;
        }

        await admin.from("usage_logs").insert({
            user_id: ownerId,
            bot_id,
            request_type: "embed_context",
            provider_used: "edge",
        });

        const welcome_message = cfg?.welcome_message ?? "Hello! How can I help you today?";
        const widget_theme = cfg?.widget_theme ?? "classic";
        const primary_color = cfg?.primary_color ?? "#6366f1";
        const avatar_url = cfg?.avatar_url ?? "";
        const quick_replies = cfg?.quick_replies ?? [];

        return new Response(
            JSON.stringify({
                bot: { name: botRow.data.name as string },
                config: {
                    welcome_message,
                    widget_theme,
                    primary_color,
                    avatar_url,
                    quick_replies,
                    cta_button_label: cfg?.cta_button_label ?? null,
                    cta_button_url: cfg?.cta_button_url ?? null,
                },
                messages,
                handoff_pending,
            }),
            { status: 200, headers: { ...cors, "Content-Type": "application/json" } },
        );
    } catch (e) {
        console.error("[embed-context]", e);
        return err("Internal error", 500);
    }
});
