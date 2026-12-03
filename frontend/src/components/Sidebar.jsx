import { canAccessModule, formatRoleList } from "../utils/rbac";

const icons = {
  book: "M4 19V4h6q2 0 2 2v14q-1-1-3-1Zm8 1q1-1 3-1h5V4h-6q-2 0-2 2",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  doc: "M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6",
  send: "m3 10 18-7-7 18-3-8-8-3Zm8 3L21 3",
  pen: "m4 20 4-1L20 7l-3-3L5 16zm10-13 3 3",
  check: "m5 12 4 4L19 6",
  library: "M4 4h4v16H4zm6 0h4v16h-4zm6 2 4-1 3 14-4 1z",
  cal: "M3 6h18v15H3zm4-3v6m10-6v6M3 11h18m-13 5h2m4 0h2",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18m-9-9q8 9 0 18-8-9 0-18",
  flag: "M5 21V4m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0",
  layout: "M3 4h18v16H3zm0 5h18m-7 0v11",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-4-10 3 3 5-6",
  archive: "M3 4h18v4H3zm2 4v12h14V8m-10 4h6",
  users: "M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM3 20v-2a6 6 0 0 1 12 0v2m2-16a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 5v2",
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

function Sidebar({ onNavigate, activePage, role, isOpen = false, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 min-[826px]:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[264px] shrink-0 flex-col overflow-hidden border-r border-[#e5eeeb] bg-[#f8fbfa] text-[#263f43] shadow-[5px_0_24px_rgba(26,72,68,0.055)] transition-transform duration-200 min-[826px]:sticky min-[826px]:top-0 min-[826px]:z-20 min-[826px]:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative overflow-hidden border-b border-[#e6efeb] bg-white px-4 py-5">
          <div className="relative flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0b9589] to-[#086d70] text-white shadow-lg shadow-[#0b9589]/20">
              <Icon name="book" className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <b className="block text-[13px] font-extrabold tracking-[0.07em] text-[#173d42]">
                QUALITY LEARNERS™
              </b>
              <small className="mt-1 block text-[11px] font-medium tracking-wide text-[#839895]">
                Bulletin Management Studio
              </small>
            </div>
          </div>

          <div className="relative mt-4 flex items-center gap-2 rounded-lg border border-[#dcefe8] bg-[#f0faf6] px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-[#16a085] shadow-[0_0_7px_#16a085]" />
            <span className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-[#39766d]" title={formatRoleList(role)}>
              {formatRoleList(role) || "Editorial Workspace"}
            </span>
          </div>
        </div>

        {/* All modules remain visible for all roles per SRD §6 */}
        <nav className="sidebar-scrollbar flex-1 overflow-y-auto px-3 py-4">
          {menuGroups.map((group) => (
            <details key={group.title} open className="group mb-4 last:mb-1">
              <summary className="mb-2 flex cursor-pointer list-none items-center justify-between rounded-lg px-2 py-2 text-[10px] font-extrabold uppercase tracking-[0.17em] text-[#8a9d98] transition-colors hover:bg-[#edf6f2] hover:text-[#243f63]">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#21a58e]" />
                  {group.title}
                </span>
                <span className="text-sm font-normal text-[#91aaa3] transition-transform group-open:rotate-180">
                  ⌄
                </span>
              </summary>

              <div className="space-y-1">
                {group.items.map(([item, icon]) => {
                  const isActive = item === activePage;
                  const permitted = canAccessModule(role, item);

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        onNavigate(item);
                        onClose?.();
                      }}
                      aria-current={isActive ? "page" : undefined}
                      title={permitted ? item : `${item} (Restricted for ${formatRoleList(role)})`}
                      className={`group/item relative flex min-h-[38px] w-full items-center gap-3 overflow-hidden rounded-xl border px-3 py-2 text-left text-[12px] leading-[1.35] transition-all duration-200 ${
                        isActive
                          ? "border-[#172f4f] bg-gradient-to-r from-[#087f78] to-[#243f63] font-bold text-white shadow-[0_5px_13px_rgba(8,127,120,0.18)]"
                          : permitted
                          ? "border-transparent text-[#536d69] hover:translate-x-1 hover:border-[#dceee7] hover:bg-[#edf7f3] hover:text-[#087f78]"
                          : "border-transparent text-slate-400 opacity-75 hover:bg-slate-100"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#c5f0df]" />
                      )}

                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-all duration-200 ${
                          isActive
                            ? "bg-white/15 text-white"
                            : permitted
                            ? "bg-[#eaf4f0] text-[#328d80]"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Icon name={icon} className="h-[15px] w-[15px]" />
                      </span>

                      <span className="min-w-0 flex-1">{item}</span>

                      {!permitted && (
                        <span className="text-[10px] opacity-65" aria-label="Restricted">
                          🔒
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </details>
          ))}
        </nav>

        <div className="border-t border-[#e5eeeb] bg-white px-4 py-3.5">
          <div className="flex items-center gap-3 rounded-xl border border-[#e3eee9] bg-[#f6faf8] px-3 py-2.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#e0f3eb] text-[#243f63]">
              <Icon name="shield" className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#284b49]">Database Sync</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#81958f]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16a085]" />
                MySQL Connected
              </p>
            </div>
            <span className="ml-auto text-[10px] font-bold text-[#16a085]">LIVE</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
