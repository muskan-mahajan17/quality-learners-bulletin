import { useState, useEffect } from "react";
import AdminSidebar from "../admin-components/AdminSidebar";
import AdminNavbar from "../admin-components/AdminNavbar";
import AdminDashboard from "../admin-pages/AdminDashboard";
import UserManagement from "../admin-pages/UserManagement";
import SettingsDataManagement from "../../pages/SettingsDataManagement";
import { useTheme } from "../../context/ThemeContext";
import {
  createRole,
  getAdminAuditLogs,
  getAllRoles,
  getAllUsers,
  updateRole,
} from "../../services/api";
import { getLoggedInUser, normalizeRoles } from "../../utils/rbac";

function AdminLayout() {
  const [activePage, setActivePage] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [auditData, setAuditData] = useState({ auditLogs: [], esignLogs: [] });
  const [newRole, setNewRole] = useState({ roleName: "", description: "" });
  const [editingRole, setEditingRole] = useState(null);
  const { theme, setTheme } = useTheme();
  const user = getLoggedInUser();

  const loadUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(
        (data.users || []).map((u) => {
          const rolesList = normalizeRoles(u.roles?.length ? u.roles : u.role);
          return {
            ...u,
            fullName: u.full_name,
            role: rolesList[0] || u.role,
            roles: rolesList,
          };
        })
      );
    } catch (error) {
      console.error("Failed to load users:", error.message);
    }
  };

  const loadRoles = async () => {
    try {
      const data = await getAllRoles();
      setRoles(data.roles || []);
    } catch {
      // ignore
    }
  };

  const loadLogs = async () => {
    try {
      const data = await getAdminAuditLogs();
      setAuditData({ auditLogs: data.auditLogs || [], esignLogs: data.esignLogs || [] });
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  useEffect(() => {
    if (["esign-logs", "user-activity-log"].includes(activePage)) loadLogs();
  }, [activePage]);

  const handleSaveRole = async (e) => {
    e.preventDefault();
    try {
      if (editingRole) {
        await updateRole(editingRole.id, { roleName: editingRole.role_name, description: editingRole.description });
        setEditingRole(null);
      } else {
        await createRole(newRole);
        setNewRole({ roleName: "", description: "" });
      }
      loadRoles();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden bg-slate-100 ${theme === "dark" ? "dark" : ""}`}>
      <AdminSidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminNavbar />

        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {activePage === "dashboard" ? (
            <AdminDashboard setActivePage={setActivePage} />
          ) : ["all-users", "active-users", "inactive-users"].includes(activePage) ? (
            <UserManagement users={users} setUsers={setUsers} activePage={activePage} />
          ) : activePage === "role-management" ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Role Management</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage system roles. Predefined role-based authorization rules are enforced by the backend.
                </p>
              </div>
              <form onSubmit={handleSaveRole} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
                <input
                  placeholder="Role name"
                  value={editingRole ? editingRole.role_name : newRole.roleName}
                  onChange={(e) =>
                    editingRole
                      ? setEditingRole({ ...editingRole, role_name: e.target.value })
                      : setNewRole({ ...newRole, roleName: e.target.value })
                  }
                  required
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Description"
                  value={editingRole ? editingRole.description || "" : newRole.description}
                  onChange={(e) =>
                    editingRole
                      ? setEditingRole({ ...editingRole, description: e.target.value })
                      : setNewRole({ ...newRole, description: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <button type="submit" className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white">
                    {editingRole ? "Update Role" : "+ Add Role"}
                  </button>
                  {editingRole && (
                    <button type="button" onClick={() => setEditingRole(null)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">ID</th>
                      <th className="px-5 py-3">Role Name</th>
                      <th className="px-5 py-3">Description</th>
                      <th className="px-5 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {roles.map((r) => (
                      <tr key={r.id}>
                        <td className="px-5 py-3 text-slate-500">{r.id}</td>
                        <td className="px-5 py-3 font-semibold text-slate-800">{r.role_name}</td>
                        <td className="px-5 py-3 text-slate-600">{r.description || "—"}</td>
                        <td className="px-5 py-3">
                          <button onClick={() => setEditingRole({ ...r })} className="text-xs font-semibold text-cyan-700 hover:underline">
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activePage === "esign-logs" ? (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-800">E-Signature Audit Log</h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full min-w-[900px] text-left text-xs">
                  <thead className="bg-slate-50 uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-4 py-3">Signer</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Transition</th>
                      <th className="px-4 py-3">Meaning</th>
                      <th className="px-4 py-3">SHA-256 Hash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditData.esignLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-3">{new Date(log.signed_at).toLocaleString()}</td>
                        <td className="px-4 py-3 font-semibold">{log.full_name || log.username}</td>
                        <td className="px-4 py-3">{log.role_name}</td>
                        <td className="px-4 py-3 font-mono">{log.action_code}</td>
                        <td className="px-4 py-3">{log.from_status || "—"} → {log.to_status || "—"}</td>
                        <td className="px-4 py-3">{log.signature_meaning}</td>
                        <td className="px-4 py-3 font-mono text-[10px]">{log.signature_hash.slice(0, 18)}…</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activePage === "user-activity-log" ? (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-800">System Activity & Audit Log</h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full min-w-[800px] text-left text-xs">
                  <thead className="bg-slate-50 uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Username</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditData.auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-3">{new Date(log.created_at).toLocaleString()}</td>
                        <td className="px-4 py-3 font-semibold">{log.username || "—"}</td>
                        <td className="px-4 py-3">{log.role_name || "—"}</td>
                        <td className="px-4 py-3 font-mono">{log.action_type}</td>
                        <td className="px-4 py-3">{log.details || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activePage === "system-settings" ? (
            <SettingsDataManagement
              theme={theme}
              onThemeChange={setTheme}
              role={user?.roles?.length ? user.roles : user?.role}
              user={user}
            />
          ) : (
            <AdminDashboard setActivePage={setActivePage} />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-8 py-3 text-center text-xs text-slate-500">
          © 2026 Quality Learners™ Bulletin Management System · MySQL & RBAC Active
        </footer>
      </div>
    </div>
  );
}

export default AdminLayout;
