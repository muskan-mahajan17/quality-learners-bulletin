const icons = {
  book: "M4 19V4h6q2 0 2 2v14q-1-1-3-1Zm8 1q1-1 3-1h5V4h-6q-2 0-2 2",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  doc: "M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6",
  send: "m3 10 18-7-7 18-3-8-8-3Zm8 3L21 3",
  pen: "m4 20 4-1L20 7l-3-3L5 16zm10-13 3 3",
  check: "m5 12 4 4L19 6",
  library: "M4 4h4v16H4zm6 0h4v16h-4zm6 2 4-1 3 14-4 1z",
  cal: "M3 6h18v15H3zm4-3v6m10-6v6M3 11h18m-13 5h2m4 0h2",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18m-9-9q8 9 0 18-8-9 0-18",
  flag: "M5 21V4m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0",
  layout: "M3 4h18v16H3zm0 5h18m-7 0v11",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-4-10 3 3 5-6",
  archive: "M3 4h18v4H3zm2 4v12h14V8m-10 4h6",
  users: "M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM3 20v-2a6 6 0 0 1 12 0v2m2-16a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 5v2",
  chart: "M4 4v16h17M8 16l4-5 4 2 5-7",
  bell: "M5 17h14l-2-4V9A5 5 0 0 0 7 9v4l-2 4Zm5 3h4",
  settings: "M3 10l3-1 1-2-1-3 3-1 2 2h2l2-2 3 1-1 3 1 2 3 1v4l-3 1-1 2 1 3-3 1-2-2h-2l-2 2-3-1 1-3-1-2-3-1zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
};

const menuGroups = [
  {
    title: "Workspace",
    items: [
      ["Executive Dashboard", "grid"],
      ["Bulletin Management", "doc"],
      ["Call for Articles", "send"],
      ["Article Submissions", "pen"],
      ["My Articles", "doc"],
    ],
  },
  {
    title: "Editorial",
    items: [
      ["Editorial Review Desk", "check"],
      ["Editor-in-Chief Approval", "shield"],
      ["Content Library", "library"],
      ["Sunday Learning Journey", "cal"],
      ["Global Regulatory Intelligence", "globe"],
      ["Indian Regulatory Intelligence", "flag"],
    ],
  },
  {
    title: "Publishing",
    items: [
      ["Bulletin Studio", "layout"],
      ["Proofreading & Quality Check", "check"],
      ["Final Bulletin Approval", "shield"],
      ["Published Editions", "archive"],
    ],
  },
  {
    title: "Administration",
    items: [
      ["Contributor & Editorial Directory", "users"],
      ["Analytics & Reports", "chart"],
      ["Notifications", "bell"],
      ["Settings & Data Management", "settings"],
    ],
  },
];

const readerMenuGroups = [
  {
    title: "Workspace",
    items: [
      ["Executive Dashboard", "grid"],
    ],
  },
  {
    title: "Publishing",
    items: [
      ["Published Editions", "archive"],
    ],
  },
  {
    title: "Administration",
    items: [
      ["Notifications", "bell"],
      ["Settings & Data Management", "settings"],
    ],
  },
];

function Icon({ name, className = "h-[18px] w-[18px]" }) {
  return (
    <svg
      className={`shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name] || icons.doc} />
    </svg>
  );
}

function Sidebar({ onNavigate, activePage, role }) {
  const visibleMenuGroups =
    role === "reader" ? readerMenuGroups : menuGroups;

  return (
    <aside className="sticky top-0 z-20 flex h-dvh w-[260px] shrink-0 flex-col overflow-hidden border-r border-white/10 bg-gradient-to-b from-[#10283f] via-[#112f46] to-[#0b2034] text-[#e6f2fa] shadow-[8px_0_30px_rgba(16,40,63,0.08)]">

      {/* Brand */}
      <div className="relative border-b border-white/10 px-4 py-5">
        <div className="absolute left-0 top-0 h-24 w-24 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#aee5d5]/30 bg-gradient-to-br from-[#aee5d5] to-[#55bba5] text-[#103849] shadow-lg shadow-black/20">
            <Icon name="book" className="h-6 w-6" />
          </div>

          <div className="min-w-0">
            <b className="block text-[13px] font-extrabold tracking-[0.09em] text-white">
              QUALITY LEARNERS™
            </b>
            <small className="mt-1 block text-[11px] font-medium tracking-wide text-[#a9c0d1]">
              Bulletin Management Studio
            </small>
          </div>
        </div>

        <div className="relative mt-4 flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#81d4ba] shadow-[0_0_9px_#81d4ba]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#c0d9e2]">
            Editorial Workspace
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-scrollbar flex-1 overflow-y-auto px-3 py-4">
        {visibleMenuGroups.map((group) => (
          <details
            key={group.title}
            open
            className="group mb-4 last:mb-1"
          >
            <summary className="mb-2 flex cursor-pointer list-none items-center justify-between rounded-lg px-2 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#89aabd] transition-colors hover:bg-white/[0.04] hover:text-[#aee5d5]">
              <span className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#81d4ba]" />
                {group.title}
              </span>

              <span className="text-sm font-normal text-[#7897aa] transition-transform group-open:rotate-180">
                ⌄
              </span>
            </summary>

            <div className="space-y-1">
              {group.items.map(([item, icon]) => {
                const isActive = item === activePage;

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onNavigate(item)}
                    aria-current={isActive ? "page" : undefined}
                    className={`group/item relative flex min-h-[39px] w-full items-center gap-3 overflow-hidden rounded-xl border px-3 py-2 text-left text-[12px] leading-[1.35] transition-all duration-200 ${
                      isActive
                        ? "border-[#aee5d5]/20 bg-gradient-to-r from-[#087f83]/80 to-[#176d70]/50 font-bold text-white shadow-md shadow-black/10"
                        : "border-transparent text-[#c3d4df] hover:translate-x-1 hover:border-white/[0.07] hover:bg-white/[0.07] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#aee5d5] shadow-[0_0_10px_#aee5d5]" />
                    )}

                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-all duration-200 ${
                        isActive
                          ? "bg-white/15 text-[#aee5d5]"
                          : "bg-white/[0.045] text-[#91afc2] group-hover/item:bg-white/10 group-hover/item:text-[#aee5d5]"
                      }`}
                    >
                      <Icon name={icon} className="h-[16px] w-[16px]" />
                    </span>

                    <span className="min-w-0 flex-1">{item}</span>

                    {isActive && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#aee5d5] shadow-[0_0_7px_#aee5d5]" />
                    )}
                  </button>
                );
              })}
            </div>
          </details>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 bg-black/[0.10] px-4 py-4">
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-3">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#81d4ba]/15 text-[#aee5d5]">
            <Icon name="shield" className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-bold text-white">
              Workspace Status
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#a9c0d1]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#81d4ba]" />
              Saved locally
            </p>
          </div>

          <span className="ml-auto text-[10px] font-semibold text-[#81d4ba]">
            ACTIVE
          </span>
        </div>

        <p className="mt-3 text-center text-[9px] tracking-wide text-[#718da0]">
          QUALITY LEARNERS™ · BULLETIN STUDIO
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
