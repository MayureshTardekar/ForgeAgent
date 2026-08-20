/**
 * In-memory 429 cooldowns (best-effort per Edge isolate).
 * Skips providers that recently returned HTTP 429 so the router moves on immediately.
 */

const cooldownUntilMs = new Map<string, number>();

export const PROVIDER_COOLDOWN_MS = 20_000;

export function providerCooldownKeyGeminiChat(slotIndex: number): string {
    return `gemini:chat:${slotIndex}`;
}

export function providerCooldownKeyGeminiStructured(slotIndex: number): string {
    return `gemini:structured:${slotIndex}`;
}

export function providerCooldownKeyGeminiEmbed(slotIndex: number): string {
    return `gemini:embed:${slotIndex}`;
}

export function providerCooldownKeyByokGemini(): string {
    return "gemini:byok";
}

export function providerCooldownKeyByokGroq(): string {
    return "groq:byok";
}

export function providerCooldownKeyNvidiaMistral(): string {
    return "nvidia:mistral";
}

export function providerCooldownKeyNvidiaQwen(): string {
    return "nvidia:qwen";
}

export function providerCooldownKeyGroqPool(): string {
    return "groq:pool";
}

export function isInProviderCooldown(routeId: string): boolean {
    const until = cooldownUntilMs.get(routeId);
    if (until === undefined) return false;
    if (Date.now() >= until) {
        cooldownUntilMs.delete(routeId);
        return false;
    }
    return true;
}

export function markProviderCooldown(routeId: string, ms: number = PROVIDER_COOLDOWN_MS): void {
    const until = Date.now() + ms;
    cooldownUntilMs.set(routeId, until);
    console.warn(`[ai-router] cooldown ${routeId} until ${new Date(until).toISOString()} (${ms}ms)`);
}

/** On HTTP 429, start cooldown for this route. */
export function noteFailureForCooldown(err: unknown, routeId: string): void {
    const st = (err as { status?: number })?.status;
    if (st === 429) markProviderCooldown(routeId);
}

export function routerLog(phase: "try" | "ok" | "skip" | "fail", detail: string): void {
    console.log(`[ai-router] ${phase}: ${detail}`);
}
