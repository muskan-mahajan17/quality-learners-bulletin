import { splitTextWithLinks } from "../utils/linkUtils";

/**
 * Render plain text while automatically turning any URLs (https://, http://, www.)
 * into blue clickable links that open in a new tab.
 */
export default function LinkText({ text, className = "", linkClassName = "" }) {
  const value = String(text ?? "");
  if (!value) return null;

  const segments = splitTextWithLinks(value);
  if (segments.length === 0) return null;

  const anchorClass =
    linkClassName ||
    "font-medium text-blue-600 underline decoration-blue-400 underline-offset-2 hover:text-blue-800 break-all";

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.type === "link" ? (
          <a
            key={`${seg.href}-${idx}`}
            href={seg.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={anchorClass}
          >
            {seg.value}
          </a>
        ) : (
          <span key={idx}>{seg.value}</span>
        )
      )}
    </span>
  );
}
