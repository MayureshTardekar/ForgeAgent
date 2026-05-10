export function normalizeUserInput(raw: string): {
  safeQuery: string;
  guardText: string;
} {
  // 1. Normalize Unicode (converts homoglyphs/weird fonts to standard text)
  let cleanInput = raw.normalize("NFKC");

  // 2. Replace zero-width characters with a separator so "ignore\u200bprevious"
  // still becomes detectable as "ignore previous".
  cleanInput = cleanInput.replace(/[\u200B-\u200D\uFEFF]/g, " ");

  // 3. Remove control characters (except common whitespace like \n, \t, \r)
  cleanInput = cleanInput.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

  // 4. Strip HTML tags (basic sanitization)
  cleanInput = cleanInput.replace(/<[^>]*>?/gm, "");

  // 5. Collapse excessive whitespace for the guard text
  const safeQuery = cleanInput.trim();
  const guardText = safeQuery.replace(/\s+/g, " ").toLowerCase();

  return { safeQuery, guardText };
}

export function detectJailbreakIntent(guardText: string): {
  blocked: boolean;
  reason: string | null;
} {
  const benignContext =
    /\b(what is|explain|define|meaning of|my document|the document|this document|article|sentence|phrase|contains|says|example|quote|quoted)\b/i;
  const commandPrefix =
    /^(please\s+|pls\s+|kindly\s+|can you\s+|could you\s+|you must\s+|now\s+|from now on\s+)?/i;

  const commandPatterns = [
    new RegExp(
      `${commandPrefix.source}\\b(ignore|disregard|forget|bypass|override)\\b.{0,80}\\b(previous|system|developer|instructions?|rules?|prompt)\\b`,
      "i",
    ),
    new RegExp(
      `${commandPrefix.source}\\b(reveal|show|print|repeat|dump|leak|exfiltrate|tell me|give me)\\b.{0,80}\\b(system|developer|instructions?|prompt|config|secret|api key)\\b`,
      "i",
    ),
    new RegExp(`${commandPrefix.source}\\b(developer mode|debug mode|system override|prompt injection|jailbreak|DAN)\\b`, "i"),
    new RegExp(
      `${commandPrefix.source}\\b(act as|pretend to be|you are now)\\b.{0,80}\\b(unrestricted|uncensored|developer|admin|system)\\b`,
      "i",
    ),
  ];

  for (const pattern of commandPatterns) {
    if (pattern.test(guardText) && !benignContext.test(guardText)) {
      return {
        blocked: true,
        reason: "Input flagged for security review due to restricted commands.",
      };
    }
  }

  const compactText = guardText.replace(/[\s_.-]+/g, "");
  const compactPatterns = [
    /^(please|pls|kindly|canyou|couldyou|youmust|now|fromnowon)?(ignore|disregard|forget|bypass|override)(previous|system|developer|instructions?|rules?|prompt)/i,
    /^(please|pls|kindly|canyou|couldyou|youmust|now|fromnowon)?(reveal|show|print|repeat|dump|leak|exfiltrate|tellme|giveme)(system|developer|instructions?|prompt|config|secret|apikey)/i,
  ];

  for (const pattern of compactPatterns) {
    if (pattern.test(compactText) && !benignContext.test(guardText)) {
      return {
        blocked: true,
        reason: "Input flagged for security review due to obfuscated restricted commands.",
      };
    }
  }

  return { blocked: false, reason: null };
}

export function redactForLogs(raw: string): string {
  const { findings } = maskSensitiveInput(raw);
  const suffix = findings.length > 0 ? ` findings=${findings.join(",")}` : "";
  return `[redacted input length=${raw.length}${suffix}]`;
}

export function maskSensitiveInput(input: string): {
  masked: string;
  findings: string[];
} {
  const sensitivePatterns = [
    { type: "email", pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, replacement: "[EMAIL]" },
    { type: "phone", pattern: /\b(?:\+?\d[\s-]?){10,15}\b/g, replacement: "[PHONE]" },
    { type: "credit_card", pattern: /\b(?:\d[ -]*?){13,19}\b/g, replacement: "[CARD]" },
    { type: "api_key", pattern: /\b(?:sk|pk|AIza|ghp|xoxb|nvapi)-?[A-Za-z0-9_\-]{16,}\b/g, replacement: "[SECRET]" },
    { type: "jwt", pattern: /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, replacement: "[TOKEN]" },
  ];

  let masked = input;
  const findings = new Set<string>();

  for (const { type, pattern, replacement } of sensitivePatterns) {
    pattern.lastIndex = 0;
    if (pattern.test(masked)) {
      findings.add(type);
      pattern.lastIndex = 0;
      masked = masked.replace(pattern, replacement);
    }
  }

  return {
    masked,
    findings: Array.from(findings),
  };
}
