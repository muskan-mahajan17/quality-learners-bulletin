
import { useState, useEffect } from "react";
import AdminSidebar from "../admin-components/AdminSidebar";
import AdminNavbar from "../admin-components/AdminNavbar";
import AdminDashboard from "../admin-pages/AdminDashboard";
import UserManagement from "../admin-pages/UserManagement";
import RolePermission from "../admin-pages/RolePermission";
import GroupPermission from "../admin-pages/GroupPermission";
import LoginHistory from "../admin-pages/LoginHistory";
import UserActivityLog from "../admin-pages/UserActivityLog";
import PasswordPolicy from "../admin-pages/PasswordPolicy";
import { getAllUsers } from "../../services/api";

function AdminLayout() {
  const [activePage, setActivePage] = useState("dashboard");
  const [users, setUsers] = useState([]);

  // Load users from database
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getAllUsers();

        const formattedUsers = (data.users || []).map((user) => ({
          ...user,
          fullName: user.full_name,
        }));

        setUsers(formattedUsers);
      } catch (error) {
        console.error("Failed to load users:", error.message);
      }
    };

    fetchUsers();
  }, []);

  const pageTitle = activePage
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">
      <AdminSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminNavbar />

        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {activePage === "dashboard" ? (
            <AdminDashboard setActivePage={setActivePage} />
          ) : ["login", "active-users", "inactive-users"].includes(activePage) ? (
            <UserManagement
              users={users}
              setUsers={setUsers}
              activePage={activePage}
            />
          ) : activePage === "role-permission" ? (
            <RolePermission />
          ) : activePage === "group-permission" ? (
            <GroupPermission />
          ) : activePage === "login-history" ? (
            <LoginHistory />
          ) : activePage === "user-activity-log" ? (
            <UserActivityLog />
          ) : activePage === "password-policy" ? (
            <PasswordPolicy />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-800">
                {pageTitle}
              </h2>
              <p className="mt-2 text-slate-500">
                This section is being prepared.
              </p>
            </div>
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-8 py-4 text-center text-xs text-slate-500">
          © 2026 Quality Learners. All rights reserved. | Version 1.0.3
        </footer>
      </div>
    </div>
  );
}

export default AdminLayout;
