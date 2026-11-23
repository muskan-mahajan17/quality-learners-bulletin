
const roleOptions = [
  ["admin", "System Administrator"],
  ["author", "Contributor / Author"],
  ["coord", "Editorial Coordinator"],
  ["section", "Section Editor"],
  ["tech", "Technical Reviewer"],
  ["fact", "Fact Checker"],
  ["chief", "Editor-in-Chief · Uday Sir"],
  ["design", "Graphics & Design Editor"],
  ["approver", "Final Publication Approver"],
  ["reader", "Reader"],
];

function NavbarIcon({ name, className = "w-[18px] h-[18px]" }) {
  const paths = {
    search: "m21 21-4.3-4.3M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z",
    book: "M4 19V4h6q2 0 2 2v14q-1-1-3-1H4Zm8 1q1-1 3-1h5V4h-6q-2 0-2 2",
    bell: "M5 17h14l-2-4V9A5 5 0 0 0 7 9v4l-2 4Zm5 3h4",
    menu: "M3 6h18M3 12h18M3 18h18",
  };

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function Navbar() {
  return (
    <header className="sticky top-0 z-20 min-h-16 bg-white border-b border-slate-200 flex items-center gap-[9px] px-[clamp(13px,3vw,32px)] py-[10px]">

      {/* Mobile Menu */}
      <button
        type="button"
        aria-label="Open menu"
        className="hidden max-[825px]:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700"
      >
        <NavbarIcon name="menu" />
      </button>

      {/* Breadcrumb */}
      <div className="text-[13px] text-slate-500">
        <span className="max-[825px]:hidden">Workspace / </span>
        <b className="text-slate-800 font-semibold">
          Executive Dashboard
        </b>
      </div>

      <div className="flex-1" />

      {/* Search */}
      <button
        type="button"
        aria-label="Search workspace"
        className="inline-flex items-center gap-1.5 min-h-[35px] px-[10px] py-[6px] rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:border-teal-500"
      >
        <NavbarIcon name="search" />
        <span className="max-[1130px]:hidden">Search</span>
        <span className="text-xs font-mono text-slate-500 border border-slate-200 rounded px-1 max-[825px]:hidden">
          Ctrl K
        </span>
      </button>

      {/* Application Guide */}
      <button
        type="button"
        className="inline-flex items-center gap-1.5 min-h-[35px] px-[10px] py-[6px] rounded-lg bg-[#10283f] text-[#effcf8] border border-[#10283f] text-sm font-semibold hover:bg-[#183c56]"
      >
        <NavbarIcon name="book" />
        <span>Application Guide</span>
      </button>

      {/* Notification Bell */}
      <button
        type="button"
        aria-label="Notifications"
        className="relative inline-flex items-center justify-center w-9 h-[35px] rounded-lg text-slate-700 hover:bg-slate-100"
      >
        <NavbarIcon name="bell" />
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#b64655]" />
      </button>

      {/* Role Selector */}
      <select
        aria-label="Simulated role"
        defaultValue="admin"
        className="max-w-[180px] min-w-0 min-h-[36px] rounded-lg border border-slate-200 bg-white text-slate-800 text-sm px-2 py-1"
      >
        {roleOptions.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

    </header>
  );
}

export default Navbar;
