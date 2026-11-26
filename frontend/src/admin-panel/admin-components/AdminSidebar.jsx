
import { useState } from "react";

const menuItems = [
  {
    title: "Dashboard",
    icon: "⌂",
    key: "dashboard",
  },
  {
    title: "User Management",
    icon: "♙",
    key: "user-management",
    children: [
      { title: "Login", key: "login" },
      { title: "Role Permission", key: "role-permission" },
      { title: "Group Permission", key: "group-permission" },
      { title: "Active Users", key: "active-users" },
      { title: "Inactive Users", key: "inactive-users" },
      { title: "Login History", key: "login-history" },
      { title: "User Activity Log", key: "user-activity-log" },
      { title: "Password Policy", key: "password-policy" },
    ],
  },
];

function AdminSidebar({ activePage, setActivePage }) {
  const [userMenuOpen, setUserMenuOpen] = useState(true);

  return (
    <aside className="flex h-screen w-72 flex-col bg-slate-950 text-white">
      {/* Logo */}
      <div className="border-b border-slate-800 px-6 py-6">
        <h1 className="text-2xl font-bold tracking-wide">
          QUALITY <span className="text-cyan-400">LEARNERS</span>
        </h1>
        <p className="mt-1 text-xs tracking-widest text-slate-400">
          ADMINISTRATION PANEL
        </p>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        {menuItems.map((item) => (
          <div key={item.key}>
            {item.children ? (
              <>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-left text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  <span className="flex items-center gap-3">
                    <span>{item.icon}</span>
                    {item.title}
                  </span>
                  <span>{userMenuOpen ? "⌄" : "›"}</span>
                </button>

                {userMenuOpen && (
                  <div className="ml-5 mt-2 space-y-1 border-l border-slate-700 pl-4">
                    {item.children.map((child) => (
                      <button
                        key={child.key}
                        onClick={() => setActivePage(child.key)}
                        className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition ${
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
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition ${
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
      </nav>

      {/* Admin Profile */}
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-slate-900 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500 font-bold text-slate-950">
            A
          </div>
          <div>
            <p className="text-sm font-semibold">Admin</p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
