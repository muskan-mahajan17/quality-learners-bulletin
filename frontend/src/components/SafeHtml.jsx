import React from "react";
import { toDisplayHtml } from "../utils/htmlFormat";

/**
 * Renders formatted HTML (or legacy plain text) safely inside styled .ql-rich typography.
 */
export default function SafeHtml({ html, className = "", emptyText = "—" }) {
  const cleanHtml = toDisplayHtml(html);

  if (!cleanHtml) {
    return <span className="text-slate-400">{emptyText}</span>;
  }

  return (
    <div
      className={`ql-rich ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
