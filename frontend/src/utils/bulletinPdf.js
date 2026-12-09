/**
 * Print a rendered multi-section bulletin DOM element inside a hidden iframe
 * so the full multi-page A4 document exports cleanly to PDF without modal clipping.
 */
export function printBulletinContainerAsPdf(containerEl, title = "Quality-Learners-Bulletin") {
  if (!containerEl || typeof document === "undefined") return;

  const safeTitle = String(title || "Quality-Learners-Bulletin").replace(/[\\/:*?"<>|]+/g, "-");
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
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  };

  const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!frameDoc) {
    cleanup();
    return;
  }

  const headNodes = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((el) => el.outerHTML)
    .join("\n");

  frameDoc.open();
  frameDoc.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${safeTitle.replace(/</g, "&lt;")}</title>
  ${headNodes}
  <style>
    @page { size: A4; margin: 12mm; }
    html, body { background: #ffffff !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .a4-paper { break-after: page; box-shadow: none !important; margin: 0 0 12px 0 !important; border: 1px solid #e2e8f0; }
    .a4-paper:last-child { break-after: auto; }
  </style>
</head>
<body class="p-2">
  ${containerEl.innerHTML}
</body>
</html>`);
  frameDoc.close();

  setTimeout(() => {
    const win = iframe.contentWindow;
    if (!win) {
      cleanup();
      return;
    }
    document.title = safeTitle;
    win.onafterprint = cleanup;
    win.focus();
    win.print();
    setTimeout(cleanup, 60000);
  }, 250);
}
