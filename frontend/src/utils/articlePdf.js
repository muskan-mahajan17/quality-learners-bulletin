import { escapeHtml, toDisplayHtml } from "./htmlFormat";

/**
 * Render an article into a clean A4 print document inside a hidden iframe
 * so the user can save a formatted PDF without modal scrolling/clipping issues.
 */
export function exportArticlePdf(article) {
  if (!article || typeof document === "undefined") return;

  const refCode = article.ref_code || "Article";
  const safeTitle = String(article.title || "Manuscript").trim();
  const docTitle = `${refCode} - ${safeTitle}`.replace(/[\\/:*?"<>|]+/g, "-");

  const metaParts = [
    article.author_name && `Author: ${article.author_name}`,
    article.coauthor_name && `Co-Author: ${article.coauthor_name}`,
    article.designation && article.designation,
    article.organization && article.organization,
    article.author_email && article.author_email,
  ].filter(Boolean);

  const bodyHtml = toDisplayHtml(article.content) || "<p><em>No manuscript body recorded.</em></p>";

  const commentsHtml = (article.comments || []).length
    ? `
      <section class="block">
        <div class="label">Editorial Comments</div>
        ${article.comments
      .map(
        (c) => `
          <div class="card">
            <div class="card-head">
              <strong>${escapeHtml(c.section_name || "Body")} · ${escapeHtml(c.author_name || "Reviewer")} (${escapeHtml(c.author_role || "")})</strong>
              <span class="tag ${c.is_resolved ? "tag-green" : "tag-amber"}">${c.is_resolved ? "Resolved" : "Open"}</span>
            </div>
            <p class="small">${escapeHtml(c.comment_text || "")}</p>
          </div>`
      )
      .join("")}
      </section>`
    : "";

  const historyHtml = (article.history || []).length
    ? `
      <section class="block">
        <div class="label">Review Timeline & E-Signatures</div>
        <ul class="timeline">
          ${article.history
      .slice()
      .reverse()
      .map(
        (h) => `
            <li>
              <strong>${escapeHtml(h.message || "")}</strong>
              <span class="muted">${escapeHtml(h.by || "")}${h.at ? ` · ${escapeHtml(new Date(h.at).toLocaleString())}` : ""}</span>
              ${h.note ? `<div class="note">${escapeHtml(h.note)}</div>` : ""}
            </li>`
      )
      .join("")}
        </ul>
      </section>`
    : "";

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(docTitle)}</title>
  <style>
    @page { size: A4; margin: 16mm 16mm 18mm 16mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Arial, Helvetica, sans-serif;
      color: #0f172a;
      line-height: 1.6;
      font-size: 11pt;
      margin: 0;
      padding: 0;
    }
    .masthead {
      border-bottom: 2.5px solid #087f83;
      padding-bottom: 12px;
      margin-bottom: 18px;
    }
    .brand {
      font-size: 9pt;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #087f83;
    }
    .refline {
      margin-top: 6px;
      font-size: 9.5pt;
      font-weight: 700;
      color: #334155;
    }
    h1 {
      margin: 6px 0 4px 0;
      font-size: 19pt;
      line-height: 1.25;
      color: #10283f;
    }
    .subtitle {
      margin: 0 0 8px 0;
      font-size: 11.5pt;
      color: #475569;
      font-weight: 500;
    }
    .meta {
      font-size: 9.5pt;
      color: #475569;
    }
    .keywords {
      margin-top: 6px;
      font-size: 9pt;
      color: #0f766e;
      font-weight: 600;
    }
    .block {
      margin-top: 16px;
    }
    .label {
      font-size: 8.5pt;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #64748b;
      margin-bottom: 6px;
    }
    .abstract {
      background: #f8fafc;
      border-left: 4px solid #087f83;
      padding: 10px 14px;
      border-radius: 0 8px 8px 0;
    }
    .ql-rich { line-height: 1.68; word-break: break-word; }
    .ql-rich h2 { font-size: 13.5pt; font-weight: 700; color: #10283f; margin: 14px 0 6px; page-break-after: avoid; }
    .ql-rich h3 { font-size: 11.8pt; font-weight: 700; color: #10283f; margin: 12px 0 5px; page-break-after: avoid; }
    .ql-rich h4 { font-size: 10.8pt; font-weight: 700; color: #1e293b; margin: 10px 0 4px; page-break-after: avoid; }
    .ql-rich p { margin: 0 0 8px; }
    .ql-rich ul { list-style: disc; padding-left: 20px; margin: 6px 0 10px; }
    .ql-rich ol { list-style: decimal; padding-left: 20px; margin: 6px 0 10px; }
    .ql-rich li { margin-bottom: 3px; }
    .ql-rich blockquote {
      border-left: 3px solid #087f83;
      background: #f8fafc;
      padding: 6px 12px;
      margin: 8px 0;
      color: #334155;
      font-style: italic;
    }
    .ql-rich a { color: #2563eb; text-decoration: underline; }
    .ql-rich table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 9.5pt; }
    .ql-rich th, .ql-rich td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
    .ql-rich th { background: #f1f5f9; font-weight: 700; }
    .ql-rich img { max-width: 100%; height: auto; border-radius: 6px; }
    .prewrap { white-space: pre-wrap; font-size: 10pt; color: #334155; }
    .card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 8px 10px;
      margin-bottom: 8px;
      break-inside: avoid;
    }
    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 9.5pt;
      color: #10283f;
    }
    .tag { font-size: 8.5pt; font-weight: 700; }
    .tag-green { color: #047857; }
    .tag-amber { color: #b45309; }
    .small { margin: 4px 0 0; font-size: 9.5pt; color: #334155; }
    .timeline {
      border-left: 2px solid #99f6e4;
      padding-left: 14px;
      margin: 6px 0 0;
      list-style: none;
    }
    .timeline li { margin-bottom: 8px; font-size: 9.5pt; break-inside: avoid; }
    .muted { color: #64748b; margin-left: 6px; font-size: 8.5pt; }
    .note { color: #475569; margin-top: 2px; font-size: 9pt; }
    .footer {
      margin-top: 22px;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
      font-size: 8.5pt;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <header class="masthead">
    <div class="brand">Quality Learners™ · Bulletin Manuscript</div>
    <div class="refline">
      ${escapeHtml(refCode)} · ${escapeHtml(article.status || "Draft")}
      ${article.category ? ` · ${escapeHtml(article.category)}` : ""}
      ${article.current_version ? ` · v${escapeHtml(article.current_version)}` : ""}
      ${article.bulletin_ref || article.bulletin_title ? ` · ${escapeHtml(article.bulletin_ref || article.bulletin_title)}` : ""}
    </div>
    <h1>${escapeHtml(safeTitle)}</h1>
    ${article.subtitle ? `<p class="subtitle">${escapeHtml(article.subtitle)}</p>` : ""}
    ${metaParts.length ? `<div class="meta">${escapeHtml(metaParts.join(" · "))}</div>` : ""}
    ${article.keywords ? `<div class="keywords">Keywords: ${escapeHtml(article.keywords)}</div>` : ""}
  </header>

  ${article.abstract
      ? `<section class="block abstract">
          <div class="label">Abstract</div>
          <div class="ql-rich">${toDisplayHtml(article.abstract)}</div>
        </section>`
      : ""
    }

  <section class="block">
    <div class="label">Manuscript Body</div>
    <div class="ql-rich">${bodyHtml}</div>
  </section>

  ${article.reference_list
      ? `<section class="block">
          <div class="label">References</div>
          <div class="ql-rich prewrap">${toDisplayHtml(article.reference_list)}</div>
        </section>`
      : ""
    }

  ${article.coi_details
      ? `<section class="block">
          <div class="label">Conflict of Interest Disclosure</div>
          <div class="ql-rich prewrap">${toDisplayHtml(article.coi_details)}</div>
        </section>`
      : ""
    }

  ${
    article.supporting_notes
      ? `<section class="block">
          <div class="label">About the Author</div>
          <div class="ql-rich prewrap">${toDisplayHtml(article.supporting_notes)}</div>
        </section>`
      : ""
  }

  ${commentsHtml}
  ${historyHtml}

  <footer class="footer">
    <span>Generated from Quality Learners™ Bulletin Management System</span>
    <span>Exported: ${escapeHtml(new Date().toLocaleString())}</span>
  </footer>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const prevTitle = document.title;
  const cleanup = () => {
    document.title = prevTitle;
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!frameDoc) {
    cleanup();
    return;
  }

  frameDoc.open();
  frameDoc.write(html);
  frameDoc.close();

  const triggerPrint = () => {
    const win = iframe.contentWindow;
    if (!win) {
      cleanup();
      return;
    }
    document.title = docTitle;
    win.onafterprint = cleanup;
    win.focus();
    win.print();
    setTimeout(cleanup, 60000);
  };

  setTimeout(triggerPrint, 120);
}
