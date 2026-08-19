// ============================================================
// post-processor.ts — Output Sanitizer, Handoffs & Webhooks
// ============================================================

import type { WebhookContext } from "./pipeline-types.ts";

export function sanitizeAnswer(text: string): string {
    let t = text.trim();
    if (t.includes("NULL_RESULT")) {
        return "I'm sorry, but I don't have enough verified information to answer that question.";
    }

    const PREAMBLE_RE = /^(Based on the (?:context|documents?|information|provided)[,.]?\s*|According to the (?:context|documents?|information|provided)[,.]?\s*|The (?:provided |context |documents? )?information (?:states?|indicates?|shows?|suggests?)[^.]*\.\s*|From the (?:context|documents?)[,.]?\s*|It (?:appears|seems)[^.]*,\s*)/i;
    t = t.replace(PREAMBLE_RE, "");

    const TRAILING_RE = /[\s.]*(?:Let me know if (?:you (?:need|have)|there(?:'s| is) anything)|Feel free to ask|Hope (?:that|this) (?:helps?|answers?))[^.]*\.?$/i;
    t = t.replace(TRAILING_RE, "").trim();

    return t.replace(/\s*\[Chunk-\d+\]\s*/g, " ").replace(/\s{2,}/g, " ").trim();
}

export function detectConfidence(text: string): "high" | "low" | "unanswered" {
    const lower = text.toLowerCase();
    if (
        lower.includes("null_result") ||
        lower.includes("i don't have information") ||
        lower.includes("i don't know") ||
        lower.includes("not in my knowledge") ||
        lower.includes("not enough data")
    ) {
        return "unanswered";
    }
    if (
        lower.includes("i'm not sure") ||
        lower.includes("might be") ||
        lower.includes("i think") ||
        lower.includes("unclear")
    ) {
        return "low";
    }
    return "high";
}

export async function checkAutoHandoff(
    supabaseAdmin: any,
    confidence: string,
    conversationId: string | null,
    query: string,
): Promise<boolean> {
    if (confidence !== "unanswered" || !conversationId) return false;
    try {
        const { data: existing } = await supabaseAdmin
            .from("human_handoffs")
            .select("id")
            .eq("conversation_id", conversationId)
            .in("status", ["pending", "in_progress"])
            .limit(1);

        if (existing && existing.length > 0) return false;

        const { data: recentMsgs } = await supabaseAdmin
            .from("messages")
            .select("confidence")
            .eq("conversation_id", conversationId)
            .eq("role", "assistant")
            .order("created_at", { ascending: false })
            .limit(5);

        const consecutiveUnanswered = (recentMsgs ?? []).filter(
            (m: any) => m.confidence === "unanswered",
        ).length;

        if (consecutiveUnanswered >= 4) {
            await supabaseAdmin.from("human_handoffs").insert({
                conversation_id: conversationId,
                reason: `Auto-escalated: Bot unable to answer query: "${query.slice(0, 150)}"`,
                status: "pending",
            });
            return true;
        }
    } catch (err) {
        console.error("[post-processor] Auto-handoff check failed:", err);
    }
    return false;
}

export async function fireWebhooksAsync(
    supabaseAdmin: any,
    userId: string,
    botId: string,
    ctx: WebhookContext,
): Promise<void> {
    const firedEvents: string[] = [];
    if (ctx.isNewConversation) firedEvents.push("conversation.created");
    if (ctx.confidence === "unanswered") firedEvents.push("message.unanswered");

    if (firedEvents.length === 0) return;

    const { data: webhooks } = await supabaseAdmin
        .from("webhooks")
        .select("url, events, secret")
        .eq("user_id", userId)
        .eq("is_active", true);

    if (!webhooks || webhooks.length === 0) return;

    const payload = {
        event: firedEvents,
        bot_id: botId,
        conversation_id: ctx.conversationId,
        query: ctx.query,
        confidence: ctx.confidence,
        timestamp: new Date().toISOString(),
    };

    for (const wh of webhooks) {
        if (!(wh.events as string[]).some((e: string) => firedEvents.includes(e))) continue;
        try {
            const headers: Record<string, string> = { "Content-Type": "application/json" };
            if (wh.secret) headers["X-Webhook-Secret"] = wh.secret;
            fetch(wh.url, { method: "POST", headers, body: JSON.stringify(payload) }).catch((err) =>
                console.error(`[webhook] Delivery failed to ${wh.url}:`, err.message),
            );
        } catch (err) {
            console.error(`[webhook] Error triggering ${wh.url}:`, err);
        }
    }
}
