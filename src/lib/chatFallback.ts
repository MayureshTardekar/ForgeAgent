export function isCasualOrLowSignalInput(raw: string): boolean {
  const text = raw
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  if (!text) return true;
  if (text.length > 80) return false;
  if (/\b(what|why|how|when|where|who|explain|define|tell|ethereum|eth|blockchain|token|smart|contract|whitepaper|paper|payment|stripe|api|checkout|webhook|aws)\b/i.test(text)) {
    return false;
  }

  const compact = text.replace(/[^\p{L}\p{N}]/gu, '');
  if (compact.length <= 2) return true;
  if (/^(.)\1{3,}$/u.test(compact)) return true;

  return /^(?:(oye|arey|arre|abe|bhai|bro|yaar|ji|sir)\s+)*(hi+|hii+|hello+|hey+|yo+|sup|wassup|whats up|namaste|namaskar|gm|good morning|good afternoon|good evening|thanks?|thank you|thanku|ok|okay|cool|great|bye|goodbye|kya haal|kaise ho|kese ho|kem cho|lol+|lmao|haha+|hehe+|hmm+|umm+|uhh+|bruh+|nice+|done+)(\s+(there|dear|sir|bro|bhai|friend|bot|buddy|ji|yaar))*$/i.test(text);
}

export function casualFallbackMessage(raw: string, focus = 'the uploaded docs'): string {
  const text = raw.toLowerCase();

  if (/\b(thanks?|thank you|thanku)\b/i.test(text)) {
    return `You're welcome! Ask me anything else from ${focus}.`;
  }
  if (/\b(bye|goodbye)\b/i.test(text)) {
    return "Bye! I'll be here whenever you want to continue.";
  }
  if (/\b(namaste|namaskar)\b/i.test(text)) {
    return `Namaste! Ask me anything from ${focus}.`;
  }
  if (/\b(kaise ho|kese ho|kya haal|kem cho)\b/i.test(text)) {
    return `I'm doing well. Ask me anything from ${focus}.`;
  }
  return `Hi! Ask me a specific question from ${focus}, and I'll answer from the docs.`;
}
