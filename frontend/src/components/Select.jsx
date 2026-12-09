import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

function extractText(node) {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement(node)) return extractText(node.props.children);
  return "";
}

function parseOptions(children) {
  const list = [];
  React.Children.forEach(children, (child) => {
    if (!child) return;
    if (Array.isArray(child)) {
      list.push(...parseOptions(child));
      return;
    }
    if (!React.isValidElement(child)) return;
    if (child.type === React.Fragment || child.type === "optgroup") {
      list.push(...parseOptions(child.props.children));
      return;
    }
    if (child.type === "option") {
      const label = extractText(child.props.children).trim();
      const val = child.props.value !== undefined ? String(child.props.value) : label;
      list.push({
        value: val,
        label: label || val,
        disabled: Boolean(child.props.disabled),
      });
    }
  });
  return list;
}

// Separate container sizing/grid utility tokens from trigger styling tokens
const CONTAINER_TOKEN_RE = /^(w-full|flex-1|shrink-0|min-w-|max-w-|col-span-|sm:col-span-|md:col-span-|lg:col-span-|m[trblxy]?-)/;

export default function Select({
  value,
  defaultValue = "",
  onChange,
  required = false,
  disabled = false,
  className = "",
  name,
  id,
  "aria-label": ariaLabel,
  children,
}) {
  const options = useMemo(() => parseOptions(children), [children]);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(() =>
    defaultValue !== undefined ? String(defaultValue) : options[0]?.value ?? ""
  );

  const currentValue = isControlled ? String(value ?? "") : internalValue;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [menuStyle, setMenuStyle] = useState({});

  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === currentValue) || options[0] || null,
    [options, currentValue]
  );

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, search]);

  const { containerClasses, triggerExtraClasses } = useMemo(() => {
    const tokens = String(className || "").split(/\s+/).filter(Boolean);
    const container = [];
    const trigger = [];
    for (const tok of tokens) {
      if (CONTAINER_TOKEN_RE.test(tok)) {
        container.push(tok);
      } else if (!/^px-|^py-|^border|^outline-none$/.test(tok)) {
        trigger.push(tok);
      }
    }
    const hasFullWidth = container.some((t) => t === "w-full" || t === "flex-1" || t.includes("col-span"));
    return {
      containerClasses: `${hasFullWidth ? "block w-full" : "inline-block min-w-[155px]"} relative ${container.join(" ")}`.trim(),
      triggerExtraClasses: trigger.join(" "),
    };
  }, [className]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const estimatedHeight = Math.min(310, Math.max(120, options.length * 40 + (options.length >= 8 ? 52 : 16)));
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const width = Math.max(rect.width, 210);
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
    const idx = filteredOptions.findIndex((o) => o.value === currentValue);
    setHighlightIndex(idx >= 0 ? idx : 0);

    const handleOutside = (e) => {
      if (
        wrapperRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    const timer = setTimeout(() => {
      if (options.length >= 8) {
        searchRef.current?.focus();
      }
    }, 10);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, options.length]);

  const commitValue = (nextVal) => {
    if (!isControlled) setInternalValue(nextVal);
    if (onChange) {
      onChange({ target: { value: nextVal, name: name || "" } });
    }
    setOpen(false);
    setSearch("");
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setSearch("");
      triggerRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(filteredOptions.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredOptions[highlightIndex];
      if (target && !target.disabled) {
        commitValue(target.value);
      }
    }
  };

  const isPlaceholder = !currentValue && selectedOption?.value === "";
  const isCompact = /\btext-xs\b/.test(className);

  return (
    <div ref={wrapperRef} className={containerClasses}>
      {/* Hidden native select preserves HTML5 form required validation */}
      <select
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        required={required}
        disabled={disabled}
        value={currentValue}
        onChange={() => {}}
        className="ql-select-proxy"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => {
          if (!disabled) {
            setSearch("");
            setOpen((prev) => !prev);
          }
        }}
        onKeyDown={handleKeyDown}
        className={`ql-select-trigger ${open ? "ql-select-trigger--open" : ""} ${
          isCompact ? "ql-select-trigger--compact" : ""
        } ${triggerExtraClasses}`.trim()}
      >
        <span className={`truncate text-left ${isPlaceholder ? "ql-select-placeholder" : ""}`}>
          {selectedOption ? selectedOption.label : "Select option"}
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

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={menuStyle}
            onKeyDown={handleKeyDown}
            className="ql-select-menu"
          >
            {options.length >= 8 && (
              <div className="ql-select-search-wrap">
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setHighlightIndex(0);
                  }}
                  placeholder="Search options..."
                  className="ql-select-search"
                />
              </div>
            )}

            <div className="ql-select-list">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-3 text-center text-xs text-slate-400">No matching options</div>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = opt.value === currentValue;
                  const isHighlighted = idx === highlightIndex;
                  return (
                    <button
                      key={`${opt.value}-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      onMouseEnter={() => setHighlightIndex(idx)}
                      onClick={() => !opt.disabled && commitValue(opt.value)}
                      className={`ql-select-option ${
                        isSelected
                          ? "ql-select-option--selected"
                          : isHighlighted
                            ? "ql-select-option--active"
                            : ""
                      }`.trim()}
                    >
                      <span className="truncate text-left">{opt.label}</span>
                      {isSelected && (
                        <svg className="h-4 w-4 shrink-0 text-[#087f83]" viewBox="0 0 20 20" fill="none">
                          <path
                            d="M5 10.5l3.2 3.2L15 7"
                            stroke="currentColor"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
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
