import { useEffect, useState } from "react";

/**
 * Global floating toast listener rendered at router root so notifications
 * persist smoothly across route transitions (e.g. Login -> Dashboard).
 */
export default function LoginToast() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let timerId;

    const handleToast = (event) => {
      const detail = event?.detail;
      if (!detail) return;
      clearTimeout(timerId);
      setToast({
        title: detail.title || "Success",
        message: detail.message || "",
      });
      timerId = setTimeout(() => {
        setToast(null);
      }, detail.duration || 3800);
    };

    window.addEventListener("ql:toast", handleToast);
    return () => {
      clearTimeout(timerId);
      window.removeEventListener("ql:toast", handleToast);
    };
  }, []);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-5 top-5 z-[10000] flex max-w-sm items-start gap-3 rounded-2xl border border-emerald-200 bg-white/95 px-4 py-3.5 shadow-[0_18px_40px_-10px_rgba(16,40,63,0.22)] backdrop-blur-md"
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs">
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M5 10.5l3.2 3.2L15 7"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-[#10283f]">{toast.title}</p>
        {toast.message && <p className="mt-0.5 text-xs text-slate-600">{toast.message}</p>}
      </div>
      <button
        type="button"
        aria-label="Close notification"
        onClick={() => setToast(null)}
        className="rounded-lg px-1.5 py-0.5 text-xs font-bold text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        ✕
      </button>
    </div>
  );
}
