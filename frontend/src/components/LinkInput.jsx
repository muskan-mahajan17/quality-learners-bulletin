import { useMemo } from "react";
import { extractUrls, openExternalUrl } from "../utils/linkUtils";

/**
 * Link-aware input or textarea:
 * - Text turns blue as soon as a URL (http://, https://, www.) is entered.
 * - Ctrl/Cmd+Click inside the field or a normal single click on the live blue link
 *   preview below opens the target page in a new tab immediately.
 */
export default function LinkInput({
  multiline = false,
  value = "",
  onChange,
  className = "",
  type = "text",
  ...rest
}) {
  const urls = useMemo(() => extractUrls(value), [value]);
  const hasLinks = urls.length > 0;

  const linkStyledClass = hasLinks
    ? `${className} text-blue-600 font-medium${multiline ? "" : " underline decoration-blue-400"}`
    : className;

  const handleFieldClick = (e) => {
    rest.onClick?.(e);
    if ((e.ctrlKey || e.metaKey) && hasLinks) {
      e.preventDefault();
      openExternalUrl(urls[0].href);
    }
  };

  return (
    <div>
      {multiline ? (
        <textarea
          {...rest}
          value={value}
          onChange={onChange}
          onClick={handleFieldClick}
          className={linkStyledClass}
        />
      ) : (
        <input
          {...rest}
          type={type}
          value={value}
          onChange={onChange}
          onClick={handleFieldClick}
          className={linkStyledClass}
        />
      )}

      {hasLinks && (
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {urls.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              title={`Open ${item.href}`}
              className="inline-flex max-w-full items-center gap-1 rounded-md border border-blue-200 bg-blue-50/80 px-2 py-0.5 text-[11px] font-semibold text-blue-600 underline decoration-blue-400 transition hover:bg-blue-100 hover:text-blue-800"
            >
              <span className="truncate">{item.label}</span>
              <span aria-hidden="true" className="shrink-0 no-underline">↗</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
