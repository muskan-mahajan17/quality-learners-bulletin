// Shared URL detection, normalization, and safe external opening helpers

const URL_PATTERN =
  /\b((?:https?:\/\/|www\.|(?:[a-z0-9-]+\.)+(?:com|org|net|gov|edu|in|co\.uk|uk|io)\/)[^\s<>"'`]+)/gi;
const TRAILING_PUNCT_REGEX = /[.,;:!?\)\]]+$/;

/**
 * Normalize a matched URL (prepends https:// for www. or bare-domain links) and verify safe scheme.
 */
export function normalizeLinkUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";
  const hasScheme = /^(https?:\/\/|mailto:)/i.test(trimmed);
  const candidate = hasScheme
    ? trimmed
    : /^www\.|^(?:[a-z0-9-]+\.)+(?:com|org|net|gov|edu|in|co\.uk|uk|io)(?:\/|$)/i.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;
  if (/^(https?:\/\/|mailto:)/i.test(candidate)) {
    return candidate;
  }
  return "";
}

/**
 * Clean a raw URL match by stripping trailing sentence punctuation while keeping balanced parens.
 */
function trimTrailingPunctuation(match) {
  let clean = match;
  while (TRAILING_PUNCT_REGEX.test(clean)) {
    const last = clean.slice(-1);
    if (last === ")") {
      const opens = (clean.match(/\(/g) || []).length;
      const closes = (clean.match(/\)/g) || []).length;
      if (closes <= opens) break;
    }
    clean = clean.slice(0, -1);
  }
  return clean;
}

/**
 * Split plain text into ordered segments: { type: "text" | "link", value, href }.
 */
export function splitTextWithLinks(text) {
  const input = String(text || "");
  if (!input) return [];

  const segments = [];
  let lastIndex = 0;
  URL_PATTERN.lastIndex = 0;

  let m;
  while ((m = URL_PATTERN.exec(input)) !== null) {
    const start = m.index;
    const cleanRaw = trimTrailingPunctuation(m[0]);
    const href = normalizeLinkUrl(cleanRaw);

    if (start > lastIndex) {
      segments.push({ type: "text", value: input.slice(lastIndex, start) });
    }

    if (href) {
      segments.push({ type: "link", value: cleanRaw, href });
      lastIndex = start + cleanRaw.length;
      URL_PATTERN.lastIndex = lastIndex;
    } else {
      segments.push({ type: "text", value: m[0] });
      lastIndex = start + m[0].length;
    }
  }

  if (lastIndex < input.length) {
    segments.push({ type: "text", value: input.slice(lastIndex) });
  }
  return segments;
}

/**
 * Return unique normalized URLs found inside text.
 */
export function extractUrls(text) {
  const seen = new Set();
  const out = [];
  for (const seg of splitTextWithLinks(text)) {
    if (seg.type === "link" && !seen.has(seg.href)) {
      seen.add(seg.href);
      out.push({ label: seg.value, href: seg.href });
    }
  }
  return out;
}

/**
 * Safely open an external URL in a new browser tab.
 */
export function openExternalUrl(rawUrl) {
  const href = normalizeLinkUrl(rawUrl);
  if (!href || typeof window === "undefined") return false;
  window.open(href, "_blank", "noopener,noreferrer");
  return true;
}
