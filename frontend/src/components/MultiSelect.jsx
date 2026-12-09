import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Multi-select dropdown matching .ql-select-* styling, supporting Select All,
 * Clear, search filtering, removable summary chips, and portal positioning.
 */
export default function MultiSelect({
  options = [],
  value = [],
  onChange,
  placeholder = "Select options...",
  searchPlaceholder = "Search roles...",
  itemPlural = "roles",
  emptyText = "No matching roles",
  required = false,
  disabled = false,
  className = "",
}) {
  const normalizedOptions = useMemo(
    () =>
      (options || []).map((opt) =>
        typeof opt === "string"
          ? { value: opt, label: opt, description: "" }
          : { value: String(opt.value), label: opt.label || String(opt.value), description: opt.description || "" }
      ),
    [options]
  );

  const selectedList = useMemo(
    () => (Array.isArray(value) ? value.map(String) : []),
    [value]
  );
  const selectedSet = useMemo(() => new Set(selectedList), [selectedList]);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [menuStyle, setMenuStyle] = useState({});

  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.description.toLowerCase().includes(q)
    );
  }, [normalizedOptions, search]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const estimatedHeight = 320;
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const width = Math.max(rect.width, 280);
    const maxLeft = window.innerWidth - width - 12;
    const left = Math.max(12, Math.min(rect.left, maxLeft));

    setMenuStyle({
      position: "fixed",
      left: `${left}px`,
      width: `${width}px`,
      zIndex: 9999,
      ...(openUpward
        ? { bottom: `${window.innerHeight - rect.top + 6}px` }
        : { top: `${rect.bottom + 6}px` }),
    });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e) => {
      if (wrapperRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) {
        return;
      }
      setOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    const timer = setTimeout(() => searchRef.current?.focus(), 10);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open]);

  const toggleValue = (val) => {
    const next = new Set(selectedSet);
    if (next.has(val)) next.delete(val);
    else next.add(val);
    onChange?.(Array.from(next));
  };

  const allSelected =
    normalizedOptions.length > 0 &&
    normalizedOptions.every((o) => selectedSet.has(o.value));

  const triggerText = useMemo(() => {
    if (selectedList.length === 0) return placeholder;
    if (allSelected && normalizedOptions.length > 2) {
      return `All ${normalizedOptions.length} ${itemPlural} selected`;
    }
    if (selectedList.length <= 2) {
      return selectedList
        .map((v) => normalizedOptions.find((o) => o.value === v)?.label || v)
        .join(", ");
    }
    const first = normalizedOptions.find((o) => o.value === selectedList[0])?.label || selectedList[0];
    return `${selectedList.length} ${itemPlural} selected (${first} +${selectedList.length - 1})`;
  }, [selectedList, allSelected, normalizedOptions, placeholder, itemPlural]);

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`.trim()}>
      {/* Hidden proxy input preserves native HTML5 required validation */}
      <input
        tabIndex={-1}
        aria-hidden="true"
        required={required}
        value={selectedList.length > 0 ? selectedList.join(",") : ""}
        onChange={() => {}}
        className="ql-select-proxy"
      />

      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!disabled) {
            setSearch("");
            setOpen((prev) => !prev);
          }
        }}
        className={`ql-select-trigger ${open ? "ql-select-trigger--open" : ""}`}
      >
        <span className={`truncate text-left ${selectedList.length === 0 ? "ql-select-placeholder" : ""}`}>
          {triggerText}
        </span>
        <span className={`ql-select-chevron-badge ${open ? "ql-select-chevron-badge--open" : ""}`} aria-hidden="true">
          <svg
            className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            viewBox="0 0 20 20"
            fill="none"
          >
            <path
              d="M5.5 7.5L10 12l4.5-4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      {selectedList.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selectedList.map((val) => {
            const label = normalizedOptions.find((o) => o.value === val)?.label || val;
            return (
              <span
                key={val}
                className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#065f63]"
              >
                {label}
                <button
                  type="button"
                  aria-label={`Remove ${label}`}
                  onClick={() => toggleValue(val)}
                  className="ml-0.5 rounded-full px-1 text-[11px] font-bold text-[#087f83] hover:bg-teal-100"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div ref={menuRef} role="listbox" aria-multiselectable="true" style={menuStyle} className="ql-select-menu">
            <div className="ql-select-search-wrap space-y-2">
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="ql-select-search"
              />
              <div className="flex items-center justify-between px-1 text-[11px]">
                <span className="font-semibold text-slate-500">
                  {selectedList.length} / {normalizedOptions.length} selected
                </span>
                <div className="flex items-center gap-3">
                  {!allSelected && (
                    <button
                      type="button"
                      onClick={() => onChange?.(normalizedOptions.map((o) => o.value))}
                      className="font-semibold text-[#087f83] hover:underline"
                    >
                      Select All
                    </button>
                  )}
                  {selectedList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onChange?.([])}
                      className="font-semibold text-rose-600 hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-md bg-[#087f83] px-2 py-0.5 font-semibold text-white hover:bg-[#06686b]"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>

            <div className="ql-select-list">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-3 text-center text-xs text-slate-400">{emptyText}</div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = selectedSet.has(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => toggleValue(opt.value)}
                      className={`ql-select-option ${isSelected ? "ql-select-option--selected" : ""}`}
                    >
                      <span className="flex min-w-0 items-start gap-2.5 text-left">
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold transition ${
                            isSelected
                              ? "border-[#087f83] bg-[#087f83] text-white"
                              : "border-slate-300 bg-white text-transparent"
                          }`}
                        >
                          ✓
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{opt.label}</span>
                          {opt.description && (
                            <span className="block truncate text-[10px] font-normal opacity-75">
                              {opt.description}
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
