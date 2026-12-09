// Safe HTML formatting, sanitization, and plain-text fallback helpers
import { splitTextWithLinks } from "./linkUtils";

const ALLOWED_TAGS = new Set([
  "P",
  "BR",
  "DIV",
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "S",
  "H2",
  "H3",
  "H4",
  "UL",
  "OL",
  "LI",
  "BLOCKQUOTE",
  "A",
  "TABLE",
  "THEAD",
  "TBODY",
  "TR",
  "TD",
  "TH",
  "PRE",
  "CODE",
  "HR",
  "IMG",
]);

const STRIP_WITH_CONTENT = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "SVG"]);
const HTML_TAG_REGEX = /<\/?[a-z][\s\S]*>/i;

export function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeHref(href) {
  const trimmed = String(href || "").trim();
  if (!trimmed) return false;
  return /^(https?:|mailto:|#)/i.test(trimmed);
}

function isSafeImageSrc(src) {
  const trimmed = String(src || "").trim();
  if (!trimmed) return false;
  return (
    /^https?:\/\//i.test(trimmed) ||
    /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(trimmed)
  );
}

function sanitizeNode(node, doc, insideSkipTag = false) {
  if (node.nodeType === Node.TEXT_NODE) {
    const rawText = node.textContent || "";
    if (!insideSkipTag) {
      const segments = splitTextWithLinks(rawText);
      if (segments.some((s) => s.type === "link")) {
        const frag = doc.createDocumentFragment();
        for (const seg of segments) {
          if (seg.type === "link") {
            const a = doc.createElement("a");
            a.setAttribute("href", seg.href);
            a.setAttribute("target", "_blank");
            a.setAttribute("rel", "noopener noreferrer");
            a.textContent = seg.value;
            frag.appendChild(a);
          } else {
            frag.appendChild(doc.createTextNode(seg.value));
          }
        }
        return frag;
      }
    }
    return doc.createTextNode(rawText);
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const tag = node.tagName.toUpperCase();
  if (STRIP_WITH_CONTENT.has(tag)) {
    return null;
  }

  const nextSkip = insideSkipTag || tag === "A" || tag === "CODE" || tag === "PRE";
  const children = [];
  for (const child of Array.from(node.childNodes)) {
    const cleanChild = sanitizeNode(child, doc, nextSkip);
    if (cleanChild) children.push(cleanChild);
  }

  if (!ALLOWED_TAGS.has(tag)) {
    const frag = doc.createDocumentFragment();
    children.forEach((c) => frag.appendChild(c));
    return frag;
  }

  const el = doc.createElement(tag.toLowerCase());
  if (tag === "A") {
    const href = node.getAttribute("href");
    if (isSafeHref(href)) {
      el.setAttribute("href", href.trim());
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  } else if (tag === "IMG") {
    const src = node.getAttribute("src");
    if (!isSafeImageSrc(src)) {
      return null;
    }
    el.setAttribute("src", src.trim());
    const alt = node.getAttribute("alt");
    el.setAttribute("alt", alt ? alt.trim().slice(0, 200) : "Article image");
    return el;
  }
  children.forEach((c) => el.appendChild(c));
  return el;
}

/**
 * Sanitize user-provided HTML using an allowlist of safe formatting tags.
 */
export function sanitizeHtml(rawHtml) {
  const input = String(rawHtml || "");
  if (!input.trim()) return "";
  if (typeof document === "undefined") {
    return escapeHtml(input);
  }

  const tpl = document.createElement("template");
  tpl.innerHTML = input;

  const out = document.createElement("div");
  for (const child of Array.from(tpl.content.childNodes)) {
    const clean = sanitizeNode(child, document);
    if (clean) out.appendChild(clean);
  }
  return out.innerHTML;
}

/**
 * Convert plain text with blank-line paragraphs / line breaks into clean HTML.
 */
export function plainTextToHtml(text) {
  const normalized = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!normalized) return "";
  const formatLine = (line) =>
    splitTextWithLinks(line)
      .map((seg) =>
        seg.type === "link"
          ? `<a href="${escapeHtml(seg.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(seg.value)}</a>`
          : escapeHtml(seg.value)
      )
      .join("");
  return normalized
    .split(/\n{2,}/)
    .map((para) => `<p>${para.split("\n").map(formatLine).join("<br>")}</p>`)
    .join("");
}

/**
 * Extract readable plain text from an HTML or plain-text string.
 */
export function stripHtmlText(raw) {
  const input = String(raw || "");
  if (!input.trim()) return "";
  if (typeof document === "undefined") {
    return input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  const tpl = document.createElement("template");
  tpl.innerHTML = input
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h2|h3|h4|blockquote|tr|pre)>/gi, "\n");
  return (tpl.content.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Prepare HTML or legacy plain-text article content for safe rendering.
 */
export function toDisplayHtml(raw) {
  const input = String(raw || "").trim();
  if (!input) return "";
  if (HTML_TAG_REGEX.test(input)) {
    return sanitizeHtml(input);
  }
  return plainTextToHtml(input);
}

export function looksLikeHtml(raw) {
  return HTML_TAG_REGEX.test(String(raw || ""));
}
