
import { useState, useEffect, useMemo } from "react";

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

const searchPages = [
  "Executive Dashboard",
  "Bulletin Management",
  "Call for Articles",
  "Article Submissions",
  "My Articles",
  "Editorial Review Desk",
  "Editor-in-Chief Approval",
  "Content Library",
  "Sunday Learning Journey",
  "Global Regulatory Intelligence",
  "Indian Regulatory Intelligence",
  "Bulletin Studio",
  "Proofreading & Quality Check",
  "Final Bulletin Approval",
  "Published Editions",
  "Contributor & Editorial Directory",
  "Analytics & Reports",
  "Notifications",
  "Settings & Data Management",
];

function NavbarIcon({ name, className = "h-[18px] w-[18px]" }) {
  const paths = {
    search:
      "m21 21-4.3-4.3M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z",
    book:
      "M4 19V4h6q2 0 2 2v14q-1-1-3-1H4Zm8 1q1-1 3-1h5V4h-6q-2 0-2 2",
    bell:
      "M5 17h14l-2-4V9A5 5 0 0 0 7 9v4l-2 4Zm5 3h4",
    menu:
      "M3 6h18M3 12h18M3 18h18",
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

function Navbar({ activePage, onNavigate, role, onRoleChange }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredPages = useMemo(
    () =>
      searchPages.filter((page) =>
        page.toLowerCase().includes(searchText.toLowerCase())
      ),
    [searchText]
  );

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchText("");
    setSelectedIndex(0);
  };

  const selectPage = (page) => {
    onNavigate(page);
    closeSearch();
  };

  // Ctrl + K / Cmd + K and Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setIsSearchOpen(true);
      }

      if (event.key === "Escape") {
        closeSearch();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Search keyboard navigation
  useEffect(() => {
    if (!isSearchOpen) return;

    const handleSearchKeys = (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelectedIndex((prev) =>
          Math.min(prev + 1, Math.max(filteredPages.length - 1, 0))
        );
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      }

      if (event.key === "Enter" && filteredPages.length > 0) {
        event.preventDefault();
        selectPage(filteredPages[selectedIndex] || filteredPages[0]);
      }
    };

    document.addEventListener("keydown", handleSearchKeys);

    return () => {
      document.removeEventListener("keydown", handleSearchKeys);
    };
  }, [isSearchOpen, filteredPages, selectedIndex]);

  return (
    <>
      <header className="sticky top-0 z-30 flex min-h-[72px] items-center gap-3 border-b border-[#e5eaf0] bg-white/95 px-[clamp(14px,3vw,32px)] py-3 shadow-[0_3px_15px_rgba(16,40,63,0.045)] backdrop-blur-xl">

        {/* Mobile Menu */}
        <button
          type="button"
          aria-label="Open menu"
          className="hidden max-[825px]:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e1e8ef] bg-white text-[#172f4f] transition hover:border-[#b9c9dc] hover:bg-[#f0f4f9]"
        >
          <NavbarIcon name="menu" />
        </button>

        {/* Breadcrumb */}
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a0b0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#243f63]" />
            Workspace
          </div>

          <div className="truncate text-[15px] font-bold tracking-[-0.02em] text-[#172f4f]">
            {activePage}
          </div>
        </div>

        <div className="flex-1" />

        {/* Search Button */}
        <button
          type="button"
          aria-label="Search workspace"
          onClick={() => setIsSearchOpen(true)}
          className="group inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#e1e8ef] bg-[#f7f9fc] px-3 text-sm font-semibold text-[#52657c] transition duration-200 hover:border-[#b8c8dc] hover:bg-[#edf2f8] hover:text-[#172f4f]"
        >
          <NavbarIcon
            name="search"
            className="h-[17px] w-[17px] transition group-hover:scale-110"
          />

          <span className="max-[1130px]:hidden">Search</span>

          <span className="hidden rounded-md border border-[#dce4ed] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#8494a7] shadow-sm min-[825px]:inline">
            Ctrl K
          </span>
        </button>

        {/* Application Guide */}
        <button
          type="button"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#172f4f] to-[#243f63] px-3.5 text-sm font-semibold text-white shadow-[0_4px_10px_rgba(23,47,79,0.15)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md max-[565px]:hidden"
        >
          <NavbarIcon
            name="book"
            className="h-[17px] w-[17px] text-[#d6e5f5]"
          />
          <span>Application Guide</span>
        </button>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-transparent text-[#52657c] transition hover:border-[#e1e8ef] hover:bg-[#f4f7fa] hover:text-[#172f4f]"
        >
          <NavbarIcon name="bell" />

          <span className="absolute right-[9px] top-[8px] h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
        </button>

        {/* Role Selector */}
        <div className="relative max-w-[190px] max-[565px]:max-w-[125px]">
          <select
            aria-label="Simulated role"
            value={role}
            onChange={(event) => onRoleChange(event.target.value)}
            className="min-h-10 w-full cursor-pointer appearance-none rounded-xl border border-[#dce4ed] bg-white py-2 pl-3 pr-8 text-xs font-semibold text-[#172f4f] outline-none transition hover:border-[#aebfd3] focus:border-[#243f63] focus:ring-2 focus:ring-[#dce6f1]"
          >
            {roleOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <svg
            className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8494a7]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </header>

      {/* Workspace Search Modal */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-[#071727]/55 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={closeSearch}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Workspace Search"
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/30 bg-white shadow-[0_25px_80px_rgba(0,0,0,0.28)]"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-br from-[#172f4f] to-[#243f63] px-6 py-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.22em] text-[#d1e0f1]">
                    QUALITY LEARNERS™
                  </p>

                  <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                    Workspace Search
                  </h2>

                  <p className="mt-1 text-xs text-[#d3deea]">
                    Find any module in your workspace
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeSearch}
                  className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  ESC ✕
                </button>
              </div>

              {/* Search Input */}
              <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white px-4 py-3 shadow-lg">
                <NavbarIcon
                  name="search"
                  className="h-5 w-5 shrink-0 text-[#243f63]"
                />

                <input
                  type="text"
                  autoFocus
                  placeholder="Search any module..."
                  value={searchText}
                  onChange={(event) => {
                    setSearchText(event.target.value);
                    setSelectedIndex(0);
                  }}
                  className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
                />

                <span className="whitespace-nowrap rounded-md bg-[#edf2f8] px-2 py-1 text-[11px] font-semibold text-[#243f63]">
                  {filteredPages.length} results
                </span>
              </div>
            </div>

            {/* Search Results */}
            <div className="px-5 pb-4 pt-5">
              <div className="mb-3 flex items-center justify-between px-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Workspace Modules
                </p>

                <span className="text-[10px] font-medium text-slate-400">
                  {filteredPages.length} available
                </span>
              </div>

              <div className="max-h-[350px] space-y-1 overflow-y-auto pr-1">
                {filteredPages.length > 0 ? (
                  filteredPages.map((page, index) => (
                    <button
                      type="button"
                      key={page}
                      onClick={() => selectPage(page)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`group flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition duration-150 ${
                        selectedIndex === index
                          ? "border-[#d5e1ee] bg-[#edf2f8] text-[#172f4f]"
                          : "border-transparent text-slate-700 hover:border-slate-100 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                            selectedIndex === index
                              ? "bg-[#dce6f1] text-[#172f4f]"
                              : "bg-slate-100 text-slate-500 group-hover:bg-[#edf2f8] group-hover:text-[#243f63]"
                          }`}
                        >
                          <NavbarIcon name="book" className="h-4 w-4" />
                        </div>

                        <span className="truncate text-sm font-semibold">
                          {page}
                        </span>
                      </div>

                      <span className="ml-3 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] text-slate-400">
                        ↵
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="py-12 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <NavbarIcon name="search" className="h-5 w-5" />
                    </div>

                    <p className="text-sm font-semibold text-slate-700">
                      No modules found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try searching with another keyword.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3">
              <p className="text-[10px] font-semibold tracking-wide text-slate-400">
                QUALITY LEARNERS™ · BULLETIN MANAGEMENT STUDIO
              </p>

              <div className="flex items-center gap-3 text-[10px] font-medium text-slate-500">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>ESC Close</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
