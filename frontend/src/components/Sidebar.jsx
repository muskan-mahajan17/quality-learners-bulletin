
const icons = {
  book: "M4 19V4h6q2 0 2 2v14q-1-1-3-1Zm8 1q1-1 3-1h5V4h-6q-2 0-2 2",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  doc: "M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6",
  send: "m3 10 18-7-7 18-3-8-8-3Zm8 3L21 3",
  pen: "m4 20 4-1L20 7l-3-3L5 16zm10-13 3 3",
  check: "m5 12 4 4L19 6",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-4-10 3 3 5-6",
  library: "M4 4h4v16H4zm6 0h4v16h-4zm6 2 4-1 3 14-4 1z",
  cal: "M3 6h18v15H3zm4-3v6m10-6v6M3 11h18m-13 5h2m4 0h2",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18m-9-9q8 9 0 18-8-9 0-18",
  flag: "M5 21V4m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0",
  layout: "M3 4h18v16H3zm0 5h18m-7 0v11",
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

function Icon({ name, className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}

function Sidebar() {
  return (
    <aside className="ql-sidebar w-[242px] h-dvh sticky top-0 shrink-0 bg-[#10283f] text-[#e6f2fa] flex flex-col z-10">

      {/* Brand */}
      <div className="flex items-center gap-[11px] px-4 py-5 border-b border-white/15">
        <div className="w-[37px] h-[37px] shrink-0 rounded-[10px] bg-[#aee5d5] text-[#13404a] grid place-items-center">
          <Icon name="book" className="w-[23px] h-[23px]" />
        </div>

        <div>
          <b className="block text-[13px] tracking-[0.08em]">
            QUALITY LEARNERS™
          </b>
          <small className="text-[#a9bed0] text-xs">
            Bulletin Management Studio
          </small>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-[10px]">
        {menuGroups.map((group) => (
          <details key={group.title} open className="mb-[9px]">
            <summary className="ql-nav-heading cursor-pointer list-none px-2 py-[5px] text-[11px] text-[#a9c0d1] uppercase tracking-[0.11em] font-bold">
              {group.title}
            </summary>

            <div>
              {group.items.map(([item, icon]) => (
                <button
                  key={item}
                  type="button"
                  className={`ql-nav-item w-full flex items-center gap-2 min-h-[33px] text-left rounded-lg px-2 py-1.5 text-[13px] leading-[1.25] ${
                    item === "Executive Dashboard" ? "active" : ""
                  }`}
                >
                  <Icon
                    name={icon}
                    className="w-4 h-4 shrink-0 text-[#aec5d8]"
                  />
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </details>
        ))}
      </nav>

      {/* Storage */}
      <div className="px-4 py-3 border-t border-white/15 text-[12px] text-[#c0d2df]">
        <span className="inline-block w-2 h-2 rounded-full bg-[#81d4ba] mr-2" />
        Saved locally
      </div>
    </aside>
  );
}

export default Sidebar;
