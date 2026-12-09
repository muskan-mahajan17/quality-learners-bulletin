import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { changePasswordApi, logoutApi } from "../services/api";
import { clearAuthSession, formatRoleList, isAdminRole } from "../utils/rbac";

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
];

function NavbarIcon({ name, className = "h-[18px] w-[18px]" }) {
  const paths = {
    search: "m21 21-4.3-4.3M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z",
    book: "M4 19V4h6q2 0 2 2v14q-1-1-3-1H4Zm8 1q1-1 3-1h5V4h-6q-2 0-2 2",
    bell: "M5 17h14l-2-4V9A5 5 0 0 0 7 9v4l-2 4Zm5 3h4",
    menu: "M3 6h18M3 12h18M3 18h18",
    sun: "M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66 1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14-1.41-1.41M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z",
    logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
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

function Navbar({
  activePage,
  onNavigate,
  user,
  unreadCount = 0,
  onOpenGuide,
  onOpenMenu,
}) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwdMsg, setPwdMsg] = useState("");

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

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen(true);
      }
      if (event.key === "Escape") closeSearch();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Ignore network errors on logout
    }
    clearAuthSession();
    navigate("/login", { replace: true });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg("");
    try {
      const res = await changePasswordApi(pwdForm);
      setPwdMsg(res.message || "Password updated.");
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPwdMsg(err.message || "Failed to update password.");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex min-h-[70px] items-center gap-2.5 border-b border-[#e5eaf0] bg-white/95 px-[clamp(14px,3vw,28px)] py-2.5 shadow-[0_3px_15px_rgba(16,40,63,0.045)] backdrop-blur-xl">
        {/* Mobile Menu */}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="hidden max-[825px]:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e1e8ef] bg-white text-[#172f4f]"
        >
          <NavbarIcon name="menu" />
        </button>

        {/* Breadcrumb */}
        <div className="min-w-0">
          <div className="mb-0.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a0b0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#087f83]" />
            Workspace
          </div>
          <div className="truncate text-[15px] font-bold tracking-[-0.02em] text-[#172f4f]">
            {activePage}
          </div>
        </div>

        <div className="flex-1" />

        {/* Search */}
        <button
          type="button"
          aria-label="Search workspace"
          onClick={() => setIsSearchOpen(true)}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#e1e8ef] bg-[#f7f9fc] px-3 text-xs font-semibold text-[#52657c] hover:border-[#b8c8dc]"
        >
          <NavbarIcon name="search" className="h-4 w-4" />
          <span className="max-[1100px]:hidden">Search</span>
          <span className="hidden rounded border border-[#dce4ed] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#8494a7] min-[900px]:inline">
            Ctrl K
          </span>
        </button>

        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#e1e8ef] bg-[#f7f9fc] px-3 text-xs font-semibold text-[#52657c] hover:border-[#087f83]"
        >
          <NavbarIcon name={theme === "dark" ? "sun" : "moon"} className="h-4 w-4 text-[#087f83]" />
          <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
        </button>

        {/* Application Guide */}
        <button
          type="button"
          onClick={onOpenGuide}
          className="hidden md:inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#172f4f] to-[#243f63] px-3 text-xs font-semibold text-white shadow-sm hover:opacity-95"
        >
          <NavbarIcon name="book" className="h-4 w-4 text-[#aee5d5]" />
          <span>Guide</span>
        </button>

        {/* Notifications */}
        <button
          type="button"
          onClick={() => onNavigate("Notifications")}
          aria-label="Notifications"
          className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e1e8ef] text-[#52657c] hover:bg-[#f4f7fa]"
        >
          <NavbarIcon name="bell" className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        {isAdminRole(user) && (
          <button
            type="button"
            onClick={() => navigate("/admin-dashboard")}
            className="hidden sm:inline-flex h-9 items-center rounded-xl border border-teal-200 bg-teal-50 px-3 text-xs font-bold text-teal-800 hover:bg-teal-100"
          >
            Admin Panel
          </button>
        )}

        {/* Logged-in Role Identity */}
        <div className="hidden lg:flex items-center gap-2.5 rounded-xl border border-[#dce4ed] bg-[#f8fbfc] px-3 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#087f83] text-xs font-bold text-white">
            {(user?.fullName || user?.username || "U").charAt(0).toUpperCase()}
          </div>
          <div className="max-w-[230px] leading-tight">
            <p className="truncate text-xs font-bold text-[#10283f]">{user?.fullName || user?.username}</p>
            <p className="truncate text-[10px] font-semibold text-[#087f83]" title={formatRoleList(user)}>
              {formatRoleList(user)}
            </p>
          </div>
        </div>

        {/* Password & Logout */}
        <button
          type="button"
          onClick={() => {
            setPwdMsg("");
            setShowPwdModal(true);
          }}
          title="Change Password"
          className="hidden sm:inline-flex h-9 items-center rounded-xl border border-[#dce4ed] px-2.5 text-xs font-semibold text-[#52657c] hover:border-[#087f83]"
        >
          Password
        </button>

        <button
          type="button"
          onClick={handleLogout}
          title="Logout and switch role account"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#10283f] px-3 text-xs font-bold text-white shadow-sm hover:bg-[#087f83]"
        >
          <NavbarIcon name="logout" className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </header>

      {/* Workspace Search Modal */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-[180] flex items-start justify-center bg-[#071727]/60 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={closeSearch}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-[#172f4f] to-[#243f63] px-6 py-5">
              <div className="mb-3 flex items-center justify-between text-white">
                <h2 className="text-lg font-bold">Workspace Search</h2>
                <button type="button" onClick={closeSearch} className="rounded-lg border border-white/25 px-3 py-1 text-xs">
                  ESC ✕
                </button>
              </div>
              <input
                type="text"
                autoFocus
                placeholder="Search any module..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSelectedIndex((p) => Math.min(p + 1, Math.max(filteredPages.length - 1, 0)));
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSelectedIndex((p) => Math.max(p - 1, 0));
                  }
                  if (e.key === "Enter" && filteredPages.length > 0) {
                    e.preventDefault();
                    selectPage(filteredPages[selectedIndex] || filteredPages[0]);
                  }
                }}
                className="w-full rounded-xl bg-white px-4 py-3 text-sm text-slate-800 outline-none"
              />
            </div>

            <div className="max-h-[340px] space-y-1 overflow-y-auto p-4">
              {filteredPages.map((page, index) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => selectPage(page)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm font-semibold ${
                    selectedIndex === index ? "bg-[#edf2f8] text-[#172f4f]" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{page}</span>
                  <span className="text-xs text-slate-400">↵</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPwdModal && (
        <div className="fixed inset-0 z-[190] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">Change Password</h3>
            <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
              <input
                type="password"
                placeholder="Current password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none"
              />
              <input
                type="password"
                placeholder="New password (min 8 chars)"
                minLength={8}
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none"
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={pwdForm.confirmPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none"
              />
              {pwdMsg && <p className="rounded-lg bg-teal-50 p-2.5 text-xs font-medium text-teal-800">{pwdMsg}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPwdModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Close
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
