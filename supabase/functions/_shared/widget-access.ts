/** Shared widget gate: allowed domains + optional per-bot embed secret (timing-safe). */

export function effectiveRequestOrigin(req: Request): string | null {
    const o = req.headers.get("Origin");
    if (o) return o;
    const ref = req.headers.get("Referer");
    if (!ref) return null;
    try {
        return new URL(ref).origin;
    } catch {
        return null;
    }
}

export function isOriginAllowedForWidget(
    origin: string | null,
    allowedRows: { domain: string }[] | null,
): boolean {
    if (!allowedRows || allowedRows.length === 0) {
        return true;
    }
    if (!origin) {
        return false;
    }
    return allowedRows.some(
        (d) =>
            d.domain === "*" ||
            origin === d.domain ||
            origin.endsWith(d.domain),
    );
}

function timingSafeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let r = 0;
    for (let i = 0; i < a.length; i++) {
        r |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return r === 0;
}

/** If `expected` is null/empty, always valid. Otherwise `provided` must match. */
export function widgetEmbedSecretValid(
    provided: string | null | undefined,
    expected: string | null | undefined,
): boolean {
    const exp = expected?.trim();
    if (!exp) return true;
    const got = (provided ?? "").trim();
    return timingSafeEqual(got, exp);
}

export function readWidgetSecretFromRequest(
    req: Request,
    bodySecret: string | null | undefined,
): string | null {
    const h = req.headers.get("X-Widget-Embed-Secret");
    if (h?.trim()) return h.trim();
    if (bodySecret?.trim()) return bodySecret.trim();
    return null;
}
