// ============================================================
// auth-gate.ts — Zero-Trust Auth, Origin, Rate Limiting & Input Gate
// ============================================================

import {
    effectiveRequestOrigin,
    isOriginAllowedForWidget,
    readWidgetSecretFromRequest,
    widgetEmbedSecretValid,
} from "../widget-access.ts";
import {
    normalizeUserInput,
    detectJailbreakIntent,
    maskSensitiveInput,
    redactForLogs,
} from "../security.ts";
import type { BotContext } from "./pipeline-types.ts";

export const PLAN_DAILY_LIMITS: Record<string, number> = {
    free: 50,
    pro: 500,
    premium: Infinity,
};

export const PLAN_BURST_LIMITS: Record<string, number> = {
    free: 10,
    pro: 30,
    premium: 60,
};

export async function authorizeBotRequest(
    req: Request,
    botId: string,
    isWidget: boolean,
    widgetSecretParam: string | null | undefined,
    supabaseClient: any,
    supabaseAdmin: any,
): Promise<BotContext> {
    const origin = effectiveRequestOrigin(req);
    const widgetSecret = readWidgetSecretFromRequest(req, widgetSecretParam);

    if (isWidget) {
        const [botResult, domainsResult, botConfigResult] = await Promise.all([
            supabaseAdmin.from("bots").select("user_id, name").eq("id", botId).single(),
            supabaseAdmin.from("bot_allowed_domains").select("domain").eq("bot_id", botId),
            supabaseAdmin.from("bot_configs")
                .select("personality, welcome_message, chat_provider, embedding_provider, use_own_key, instructions, widget_embed_secret, sensitive_mode, business_context, brand_voice, response_style, handoff_guidance")
                .eq("bot_id", botId)
                .single(),
        ]);

        if (botResult.error || !botResult.data) {
            throw new Error("Bot not found");
        }
        const config = botConfigResult.data;
        if (botConfigResult.error || !config) {
            throw new Error("Bot config not found");
        }

        if (!widgetEmbedSecretValid(widgetSecret, config?.widget_embed_secret)) {
            console.warn(`[auth-gate] Blocked widget — invalid embed secret for bot ${botId}`);
            throw new Error("Forbidden");
        }

        const { data: allowedDomains } = domainsResult;
        if (!isOriginAllowedForWidget(origin, allowedDomains ?? null)) {
            console.warn(`[auth-gate] Blocked origin: ${origin} for bot ${botId}`);
            throw new Error("Domain not allowed");
        }

        return { userId: botResult.data.user_id, botConfig: config, botName: botResult.data.name, isWidget: true };
    } else {
        const [authResult, botResult, domainsResult, botConfigResult] = await Promise.all([
            supabaseClient.auth.getUser(),
            supabaseClient.from("bots").select("user_id, name").eq("id", botId).single(),
            supabaseClient.from("bot_allowed_domains").select("domain").eq("bot_id", botId),
            supabaseClient.from("bot_configs")
                .select("personality, welcome_message, chat_provider, embedding_provider, use_own_key, instructions, widget_embed_secret, sensitive_mode, business_context, brand_voice, response_style, handoff_guidance")
                .eq("bot_id", botId)
                .single(),
        ]);

        const { data: { user }, error: authError } = authResult;
        if (authError || !user) throw new Error("Unauthorized");

        if (!botResult.data || botResult.data.user_id !== user.id) {
            throw new Error("Forbidden");
        }

        const config = botConfigResult.data;
        if (botConfigResult.error || !config) {
            throw new Error("Bot config not found");
        }

        const { data: allowedDomains } = domainsResult;
        if (!isOriginAllowedForWidget(origin, allowedDomains ?? null)) {
            console.warn(`[auth-gate] Blocked origin: ${origin} for bot ${botId}`);
            throw new Error("Domain not allowed");
        }

        return { userId: user.id, botConfig: config, botName: botResult.data.name, isWidget: false };
    }
}

export async function enforcePlanAndBurstLimits(
    supabaseAdmin: any,
    userId: string,
): Promise<{ allowed: boolean; error?: string; status?: number }> {
    const { data: planRow } = await supabaseAdmin
        .from("user_plans")
        .select("plan, daily_limit")
        .eq("user_id", userId)
        .single();

    const userPlan = planRow?.plan ?? "free";
    const planLimit = planRow?.daily_limit ?? PLAN_DAILY_LIMITS[userPlan] ?? 50;

    if (planLimit !== Infinity) {
        const { count } = await supabaseAdmin
            .from("usage_logs")
            .select("*", { count: "exact", head: true })
            .eq("user_id", userId)
            .eq("request_type", "chat")
            .gte("created_at", new Date(Date.now() - 86400000).toISOString());

        if ((count ?? 0) >= planLimit) {
            return {
                allowed: false,
                error: `Daily limit reached (${planLimit} requests/day on ${userPlan} plan). Upgrade for more.`,
                status: 429,
            };
        }
    }

    const burstLimit = PLAN_BURST_LIMITS[userPlan] ?? 10;
    const { count: burstCount } = await supabaseAdmin
        .from("usage_logs")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("request_type", "chat")
        .gte("created_at", new Date(Date.now() - 60000).toISOString());

    if ((burstCount ?? 0) >= burstLimit) {
        return {
            allowed: false,
            error: "Too many requests. Please wait a moment before sending another message.",
            status: 429,
        };
    }

    return { allowed: true };
}

export function gateAndSanitizeInput(
    rawQuery: string,
    sensitiveMode = false,
): { safeQuery: string; blocked: boolean; blockReason?: string } {
    let { safeQuery, guardText } = normalizeUserInput(rawQuery);
    const { blocked, reason } = detectJailbreakIntent(guardText);

    if (blocked) {
        return { safeQuery, blocked: true, blockReason: reason };
    }

    if (sensitiveMode) {
        const { masked } = maskSensitiveInput(safeQuery);
        safeQuery = masked;
    }

    return { safeQuery, blocked: false };
}
