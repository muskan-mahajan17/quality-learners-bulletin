import { useEffect, useMemo, useRef, useState } from "react";
import { looksLikeHtml, plainTextToHtml, sanitizeHtml, stripHtmlText, toDisplayHtml } from "../utils/htmlFormat";

/**
 * Article Body formatting editor with only the requested controls:
 * Bold, Italic, Underline, Heading, Bullets, Numbered, Quote, Link, Table, Image, Undo, Redo, Plain text.
 */
export default function RichTextEditor({
  value = "",
  onChange,
  placeholder = "Write your full manuscript here...",
  minHeight = "240px",
}) {
  const [plainMode, setPlainMode] = useState(false);
  const [plainDraft, setPlainDraft] = useState("");
  const [showImageBar, setShowImageBar] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageError, setImageError] = useState("");

  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const savedRangeRef = useRef(null);
  const lastHtmlRef = useRef(null);

  const normalizedHtml = useMemo(() => toDisplayHtml(value), [value]);

  // Sync external value changes (e.g. loading an existing article or clearing form) into contentEditable
  useEffect(() => {
    if (plainMode || !editorRef.current) return;
    if (lastHtmlRef.current !== value && editorRef.current.innerHTML !== normalizedHtml) {
      editorRef.current.innerHTML = normalizedHtml;
      lastHtmlRef.current = value;
    }
  }, [plainMode, value, normalizedHtml]);

  const emitHtml = (rawHtml) => {
    const clean = sanitizeHtml(rawHtml);
    lastHtmlRef.current = clean;
    onChange(clean);
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const runCommand = (cmd, cmdValue = null) => {
    if (plainMode) return;
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, cmdValue);
    emitHtml(editorRef.current.innerHTML);
  };

  const toggleBlockTag = (targetTag) => {
    if (plainMode || !editorRef.current) return;
    editorRef.current.focus();
    const current = String(document.queryCommandValue("formatBlock") || "").toUpperCase();
    document.execCommand("formatBlock", false, current === targetTag ? "P" : targetTag);
    emitHtml(editorRef.current.innerHTML);
  };

  const handleLink = () => {
    if (plainMode) return;
    saveSelection();
    const url = window.prompt("Enter link URL (https://... or mailto:...):", "https://");
    if (!url) return;
    const trimmed = url.trim();
    if (!/^(https?:|mailto:)/i.test(trimmed)) {
      window.alert("Only http://, https://, or mailto: links are allowed.");
      return;
    }
    restoreSelection();
    const sel = window.getSelection();
    if (sel && sel.isCollapsed) {
      const safeText = trimmed.replace(/[<>&"]/g, "");
      document.execCommand("insertHTML", false, `<a href="${safeText}" target="_blank" rel="noopener noreferrer">${safeText}</a>`);
    } else {
      document.execCommand("createLink", false, trimmed);
    }
    if (editorRef.current) emitHtml(editorRef.current.innerHTML);
  };

  const handleTable = () => {
    if (plainMode) return;
    const tableHtml =
      '<table><thead><tr><th>Column 1</th><th>Column 2</th><th>Column 3</th></tr></thead><tbody><tr><td>Data 1</td><td>Data 2</td><td>Data 3</td></tr></tbody></table><p><br></p>';
    runCommand("insertHTML", tableHtml);
  };

  const openImageBar = () => {
    if (plainMode) return;
    saveSelection();
    setImageError("");
    setShowImageBar((prev) => !prev);
  };

  const insertImageHtml = (src, altText) => {
    restoreSelection();
    const safeAlt = (altText || "Article image").replace(/[<>&"]/g, "");
    const safeSrc = src.replace(/"/g, "&quot;");
    document.execCommand("insertHTML", false, `<p><img src="${safeSrc}" alt="${safeAlt}" /></p><p><br></p>`);
    if (editorRef.current) emitHtml(editorRef.current.innerHTML);
    setImageUrl("");
    setImageAlt("");
    setImageError("");
    setShowImageBar(false);
  };

  const handleInsertImageUrl = () => {
    const trimmed = imageUrl.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      setImageError("Enter a valid http:// or https:// image URL, or upload an image file.");
      return;
    }
    insertImageHtml(trimmed, imageAlt.trim());
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/^image\/(png|jpe?g|gif|webp)$/i.test(file.type)) {
      setImageError("Only PNG, JPG, GIF, or WEBP images are supported.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setImageError("Image size must be 2 MB or less.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        insertImageHtml(reader.result, imageAlt.trim() || file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTogglePlainText = () => {
    if (!plainMode) {
      const currentText = stripHtmlText(editorRef.current ? editorRef.current.innerHTML : value);
      setPlainDraft(currentText);
      lastHtmlRef.current = currentText;
      onChange(currentText);
      setShowImageBar(false);
      setPlainMode(true);
    } else {
      const html = looksLikeHtml(plainDraft) ? sanitizeHtml(plainDraft) : plainTextToHtml(plainDraft);
      lastHtmlRef.current = null;
      onChange(html);
      setPlainMode(false);
    }
  };

  const stats = useMemo(() => {
    const text = plainMode ? plainDraft : stripHtmlText(value);
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    return { words, chars };
  }, [plainMode, plainDraft, value]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
      {/* Toolbar with exact requested formatting options */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-2">
        <ToolbarBtn disabled={plainMode} title="Bold" onAction={() => runCommand("bold")}>
          Bold
        </ToolbarBtn>
        <ToolbarBtn disabled={plainMode} title="Italic" onAction={() => runCommand("italic")}>
          Italic
        </ToolbarBtn>
        <ToolbarBtn disabled={plainMode} title="Underline" onAction={() => runCommand("underline")}>
          Underline
        </ToolbarBtn>
        <ToolbarBtn disabled={plainMode} title="Heading" onAction={() => toggleBlockTag("H2")}>
          Heading
        </ToolbarBtn>

        <ToolbarDivider />

        <ToolbarBtn disabled={plainMode} title="Bulleted List" onAction={() => runCommand("insertUnorderedList")}>
          Bullets
        </ToolbarBtn>
        <ToolbarBtn disabled={plainMode} title="Numbered List" onAction={() => runCommand("insertOrderedList")}>
          Numbered
        </ToolbarBtn>
        <ToolbarBtn disabled={plainMode} title="Quote" onAction={() => toggleBlockTag("BLOCKQUOTE")}>
          Quote
        </ToolbarBtn>

        <ToolbarDivider />

        <ToolbarBtn disabled={plainMode} title="Insert Link" onAction={handleLink}>
          Link
        </ToolbarBtn>
        <ToolbarBtn disabled={plainMode} title="Insert Table" onAction={handleTable}>
          Table
        </ToolbarBtn>
        <ToolbarBtn
          disabled={plainMode}
          active={showImageBar}
          title="Insert Image"
          onAction={openImageBar}
        >
          Image
        </ToolbarBtn>

        <ToolbarDivider />

        <ToolbarBtn disabled={plainMode} title="Undo" onAction={() => runCommand("undo")}>
          Undo
        </ToolbarBtn>
        <ToolbarBtn disabled={plainMode} title="Redo" onAction={() => runCommand("redo")}>
          Redo
        </ToolbarBtn>

        <ToolbarDivider />

        <ToolbarBtn
          active={plainMode}
          title="Switch between Formatted HTML and Plain Text"
          onAction={handleTogglePlainText}
        >
          Plain text
        </ToolbarBtn>
      </div>

      {/* Inline Image picker / URL panel */}
      {showImageBar && !plainMode && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-teal-50/60 px-3 py-2 text-xs">
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Paste image URL (https://...)"
            className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
            placeholder="Caption / Alt text (optional)"
            className="w-44 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={handleInsertImageUrl}
            className="rounded-lg bg-[#087f83] px-3 py-1.5 font-semibold text-white hover:bg-[#06686c]"
          >
            Insert URL
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setShowImageBar(false)}
            className="rounded-lg px-2 py-1.5 font-semibold text-slate-500 hover:bg-slate-200"
          >
            Cancel
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp"
            onChange={handleImageUpload}
            className="hidden"
          />
          {imageError && <p className="w-full text-[11px] font-medium text-rose-600">{imageError}</p>}
        </div>
      )}

      {/* Editing area */}
      {plainMode ? (
        <textarea
          rows={10}
          value={plainDraft}
          onChange={(e) => {
            const next = e.target.value;
            setPlainDraft(next);
            lastHtmlRef.current = next;
            onChange(next);
          }}
          placeholder={placeholder}
          style={{ minHeight }}
          className="w-full resize-y border-0 px-4 py-3 text-sm leading-6 text-slate-800 focus:outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={(e) => emitHtml(e.currentTarget.innerHTML)}
          onBlur={(e) => emitHtml(e.currentTarget.innerHTML)}
          style={{ minHeight }}
          className="ql-rich ql-editor-surface max-h-[420px] overflow-y-auto px-4 py-3 text-sm text-slate-800 focus:outline-none"
        />
      )}

      {/* Compact status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500">
        <span>{plainMode ? "Mode: Plain text (click Plain text again to return to formatting)" : "Mode: HTML Formatting"}</span>
        <span className="font-medium text-slate-600">
          {stats.words} words · {stats.chars} chars
        </span>
      </div>
    </div>
  );
}

function ToolbarBtn({ title, onAction, disabled = false, active = false, children }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(e) => {
        if (disabled) return;
        // Prevent contentEditable from losing current text selection
        e.preventDefault();
        onAction();
      }}
      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
        active
          ? "bg-[#087f83] text-white"
          : disabled
            ? "cursor-not-allowed text-slate-300"
            : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 active:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <span className="mx-0.5 h-4 w-px bg-slate-200" aria-hidden="true" />;
}
