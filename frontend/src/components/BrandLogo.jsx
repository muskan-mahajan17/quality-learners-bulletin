/**
 * Official Quality Learners™ brand lockup (curved multi-ribbon emblem + wordmark).
 */
export default function BrandLogo({ dark = false, compact = false }) {
  return (
    <div className={`inline-flex items-center gap-3 ${compact ? "scale-90 origin-left" : ""}`}>
      <svg
        width={compact ? "42" : "56"}
        height={compact ? "40" : "52"}
        viewBox="0 0 64 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Quality Learners Logo"
        className="shrink-0"
      >
        <path
          d="M11 33C17 17 26 9 35 6C42 12 45 20 46 28C39 20 33 17 27 17C21 20 16 26 11 33Z"
          fill="#F58220"
        />
        <path
          d="M6 39C14 27 25 22 39 26C44 30 48 35 51 41C41 34 31 32 21 35C16 37 11 39 6 39Z"
          fill="#2B84C6"
        />
        <path
          d="M9 47C22 39 36 40 53 49C42 46 28 45 14 50C12 49 10 48 9 47Z"
          fill="#0F7B45"
        />
      </svg>

      <div
        className={`h-11 w-[3px] rounded-full ${dark ? "bg-white/80" : "bg-slate-900"}`}
        aria-hidden="true"
      />

      <div className="leading-tight">
        <div
          className={`text-lg font-extrabold tracking-wide ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          QUALITY <span className="block -mt-1">LEARNERS™</span>
        </div>
        <div
          className={`text-[11px] font-medium italic ${
            dark ? "text-[#aee5d5]" : "text-slate-600"
          }`}
        >
          - Continuous Learning -
        </div>
      </div>
    </div>
  );
}
