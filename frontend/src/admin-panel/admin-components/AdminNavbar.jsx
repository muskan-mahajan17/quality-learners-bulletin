import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { logoutApi } from "../../services/api";
import { clearAuthSession, formatRoleList, getLoggedInUser } from "../../utils/rbac";

function AdminNavbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const user = getLoggedInUser();

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Ignore
    }
    clearAuthSession();
    navigate("/login", { replace: true });
  };

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      <div>
        <h1 className="text-lg font-bold text-slate-800">
          System Administrator Console
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Quality Learners™ · User Accounts, Roles, Audit Logs & System Settings
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-cyan-500"
        >
          {theme === "dark" ? "☀ Light" : "☾ Dark"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/")}
          className="rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-800 hover:bg-cyan-100"
        >
          Workspace →
        </button>

        <button
          onClick={handleRefresh}
          title="Refresh Dashboard"
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
        >
          ↻ Refresh
        </button>

        <div className="hidden md:flex items-center gap-2.5 border-l border-slate-200 pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-100 text-xs font-bold text-cyan-800">
            {(user?.fullName || "A").charAt(0).toUpperCase()}
          </div>
          <div className="max-w-[220px]">
            <p className="truncate text-xs font-semibold text-slate-800">{user?.fullName || "Administrator"}</p>
            <p className="truncate text-[11px] text-slate-500" title={formatRoleList(user)}>
              {formatRoleList(user)}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-cyan-700"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default AdminNavbar;
