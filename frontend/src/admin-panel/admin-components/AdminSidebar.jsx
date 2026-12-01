import { useState } from "react";
import { useNavigate } from "react-router-dom";

const menuItems = [
  { title: "Dashboard", icon: "⌂", key: "dashboard" },
  {
    title: "User Management",
    icon: "👥",
    key: "user-management",
    children: [
      { title: "All Users", key: "all-users" },
      { title: "Active Users", key: "active-users" },
      { title: "Inactive Users", key: "inactive-users" },
      { title: "Role Management", key: "role-management" },
    ],
  },
  {
    title: "System & Security",
    icon: "🛡",
    key: "security",
    children: [
      { title: "E-Signature Audit Log", key: "esign-logs" },
      { title: "User Activity Log", key: "user-activity-log" },
      { title: "System Settings & Backup", key: "system-settings" },
    ],
  },
];

function AdminSidebar({ activePage, setActivePage }) {
  const [userMenuOpen, setUserMenuOpen] = useState(true);
  const navigate = useNavigate();

  return (
    <aside className="flex h-screen w-72 shrink-0 flex-col bg-slate-950 text-white">
      <div className="border-b border-slate-800 px-6 py-6">
        <h1 className="text-xl font-bold tracking-wide">
          QUALITY <span className="text-cyan-400">LEARNERS</span>
        </h1>
        <p className="mt-1 text-[11px] tracking-widest text-slate-400">
          SYSTEM ADMINISTRATION PANEL
        </p>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        {menuItems.map((item) => (
          <div key={item.key}>
            {item.children ? (
              <>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-left text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  <span className="flex items-center gap-3">
                    <span>{item.icon}</span>
                    {item.title}
                  </span>
                  <span>{userMenuOpen ? "⌄" : "›"}</span>
                </button>

                {userMenuOpen && (
                  <div className="ml-5 mt-1.5 space-y-1 border-l border-slate-700 pl-4">
                    {item.children.map((child) => (
                      <button
                        key={child.key}
                        onClick={() => setActivePage(child.key)}
                        className={`w-full rounded-lg px-3 py-2 text-left text-xs transition ${
                          activePage === child.key
                            ? "bg-cyan-500/15 font-semibold text-cyan-400"
                            : "text-slate-400 hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        {child.title}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => setActivePage(item.key)}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                  activePage === item.key
                    ? "bg-cyan-500 font-semibold text-slate-950"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                {item.title}
              </button>
            )}
          </div>
        ))}

        <div className="pt-4">
          <button
            onClick={() => navigate("/")}
            className="flex w-full items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-cyan-300 hover:bg-slate-800"
          >
            <span>↗</span>
            Open Main Workspace
          </button>
        </div>
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-slate-900 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500 font-bold text-slate-950">
            SA
          </div>
          <div>
            <p className="text-sm font-semibold">System Administrator</p>
            <p className="text-[11px] text-slate-400">RBAC Predefined Rules</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
