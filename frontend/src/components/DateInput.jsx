import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function getTodayDateString() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function toYmd(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseYmd(str) {
  if (!str) return null;
  const match = String(str).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

function formatReadableDate(str) {
  const p = parseYmd(str);
  if (!p) return "";
  return `${String(p.day).padStart(2, "0")} ${SHORT_MONTHS[p.month]} ${p.year}`;
}

/**
 * Executive calendar date picker enforcing current/future dates by default
 * (min defaults to today unless a stricter future min is passed).
 */
export default function DateInput({
  value = "",
  onChange,
  min,
  placeholder = "Select date...",
  required = false,
  disabled = false,
  className = "",
  name,
  id,
}) {
  const today = useMemo(() => getTodayDateString(), []);
  const effectiveMin = useMemo(() => {
    if (min && min > today) return min;
    return today;
  }, [min, today]);

  const parsedValue = useMemo(() => parseYmd(value), [value]);
  const parsedMin = useMemo(() => parseYmd(effectiveMin) || parseYmd(today), [effectiveMin, today]);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => parsedValue?.year || parsedMin.year);
  const [viewMonth, setViewMonth] = useState(() => (parsedValue ? parsedValue.month : parsedMin.month));
  const [menuStyle, setMenuStyle] = useState({});

  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const anchor = parsedValue && String(value).slice(0, 10) >= effectiveMin ? parsedValue : parsedMin;
    setViewYear(anchor.year);
    setViewMonth(anchor.month);
  }, [open, value, effectiveMin]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const estimatedHeight = 355;
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const width = Math.max(rect.width, 292);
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
      if (wrapperRef.current?.contains(e.target) || popoverRef.current?.contains(e.target)) {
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

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open]);

  const isPrevMonthDisabled =
    viewYear < parsedMin.year || (viewYear === parsedMin.year && viewMonth <= parsedMin.month);

  const goPrevMonth = () => {
    if (isPrevMonthDisabled) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const ymd = toYmd(viewYear, viewMonth, day);
      cells.push({
        day,
        ymd,
        isDisabled: ymd < effectiveMin,
        isToday: ymd === today,
        isSelected: String(value || "").slice(0, 10) === ymd,
      });
    }
    return cells;
  }, [viewYear, viewMonth, effectiveMin, today, value]);

  const emitDate = (nextYmd) => {
    onChange?.({ target: { value: nextYmd, name: name || "" } });
    setOpen(false);
    triggerRef.current?.focus();
  };

  const displayLabel = formatReadableDate(value);

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`.trim()}>
      {/* Native proxy input preserves HTML5 required & min form validation */}
      <input
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        required={required}
        min={effectiveMin}
        value={String(value || "").slice(0, 10)}
        onChange={() => {}}
        className="ql-select-proxy"
      />

      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`ql-select-trigger ${open ? "ql-select-trigger--open" : ""}`}
      >
        <span className={`truncate text-left ${!displayLabel ? "ql-select-placeholder" : ""}`}>
          {displayLabel || placeholder}
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {!required && displayLabel && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear date"
              onClick={(e) => {
                e.stopPropagation();
                emitDate("");
              }}
              className="rounded px-1 text-xs font-bold text-slate-400 hover:bg-slate-100 hover:text-rose-600"
            >
              ×
            </span>
          )}
          <span className={`ql-select-chevron-badge ${open ? "ql-select-chevron-badge--open" : ""}`} aria-hidden="true">
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
              <rect x="3" y="4.5" width="14" height="12.5" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="M6.5 2.5v3M13.5 2.5v3M3 8.5h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
        </span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div ref={popoverRef} role="dialog" aria-label="Calendar date picker" style={menuStyle} className="ql-date-popover">
            <div className="ql-date-header">
              <button
                type="button"
                disabled={isPrevMonthDisabled}
                aria-label="Previous month"
                onClick={goPrevMonth}
                className="ql-date-nav"
              >
                ‹
              </button>
              <span className="text-sm font-bold text-[#10283f] dark:text-slate-100">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={goNextMonth}
                className="ql-date-nav"
              >
                ›
              </button>
            </div>

            <div className="ql-date-weekdays">
              {WEEKDAYS.map((wd) => (
                <span key={wd}>{wd}</span>
              ))}
            </div>

            <div className="ql-date-grid">
              {calendarCells.map((cell, idx) =>
                cell ? (
                  <button
                    key={cell.ymd}
                    type="button"
                    disabled={cell.isDisabled}
                    onClick={() => !cell.isDisabled && emitDate(cell.ymd)}
                    className={`ql-date-day ${
                      cell.isSelected
                        ? "ql-date-day--selected"
                        : cell.isToday
                          ? "ql-date-day--today"
                          : ""
                    }`.trim()}
                  >
                    {cell.day}
                  </button>
                ) : (
                  <span key={`empty-${idx}`} />
                )
              )}
            </div>

            <div className="ql-date-footer">
              <span className="text-[10px] text-slate-400">Current &amp; future dates only</span>
              <div className="flex items-center gap-2">
                {!required && value && (
                  <button
                    type="button"
                    onClick={() => emitDate("")}
                    className="text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    Clear
                  </button>
                )}
                {today >= effectiveMin && (
                  <button
                    type="button"
                    onClick={() => emitDate(today)}
                    className="rounded-md bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-[#087f83] hover:bg-teal-100"
                  >
                    Today
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
