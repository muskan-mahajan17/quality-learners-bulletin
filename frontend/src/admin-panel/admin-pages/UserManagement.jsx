import { useEffect, useMemo, useState } from "react";
import {
  createUser,
  updateUser,
  updateUserStatus,
  resetUserPassword,
  getAllRoles,
} from "../../services/api";
import Select from "../../components/Select";

function UserManagement({ users, setUsers, activePage }) {
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editUserObj, setEditUserObj] = useState(null);
  const [resetUser, setResetUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    email: "",
    department: "Editorial",
    role: "",
    status: "Active",
    password: "",
  });

  useEffect(() => {
    getAllRoles()
      .then((res) => setRoles(res.roles || []))
      .catch(() => {});
  }, []);

  const departments = [
    "Administration",
    "Editorial",
    "Quality Assurance",
    "Regulatory Affairs",
    "Publishing",
    "Learning & Development",
  ];

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesStatus =
        activePage === "active-users"
          ? user.status === "Active"
          : activePage === "inactive-users"
          ? user.status === "Inactive"
          : true;

      const matchesRole = roleFilter === "All" || user.role === roleFilter;

      const matchesSearch =
        `${user.username} ${user.fullName} ${user.email} ${user.department} ${user.role}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesStatus && matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter, activePage]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const data = await createUser(formData);
      const newUser = {
        id: data.userId,
        username: formData.username,
        fullName: formData.fullName,
        email: formData.email,
        department: formData.department,
        role: formData.role,
        status: formData.status,
      };
      setUsers((prev) => [newUser, ...prev]);
      setFormData({
        username: "",
        fullName: "",
        email: "",
        department: "Editorial",
        role: "",
        status: "Active",
        password: "",
      });
      setShowForm(false);
      setToastMsg("User created and saved to MySQL!");
    } catch (error) {
      alert(error.message || "Failed to create user");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editUserObj) return;
    try {
      await updateUser(editUserObj.id, {
        fullName: editUserObj.fullName,
        email: editUserObj.email,
        department: editUserObj.department,
        role: editUserObj.role,
        status: editUserObj.status,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === editUserObj.id ? { ...u, ...editUserObj } : u))
      );
      setEditUserObj(null);
      setToastMsg("User details & role updated in MySQL!");
    } catch (error) {
      alert(error.message || "Failed to update user");
    }
  };

  const toggleStatus = async (userId) => {
    const user = users.find((item) => item.id === userId);
    if (!user) return;
    const newStatus = user.status === "Active" ? "Inactive" : "Active";
    try {
      await updateUserStatus(userId, newStatus);
      setUsers((prev) =>
        prev.map((item) => (item.id === userId ? { ...item, status: newStatus } : item))
      );
      setToastMsg(`User ${user.username} marked ${newStatus}.`);
    } catch (error) {
      alert(error.message || "Failed to update user status");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetMessage("");
    setResetSuccess(false);
    if (newPassword.length < 8) {
      setResetMessage("Password must contain at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetMessage("Passwords do not match.");
      return;
    }
    try {
      setResetLoading(true);
      const response = await resetUserPassword(resetUser.id, { newPassword, confirmPassword });
      setResetSuccess(true);
      setResetMessage(response.message || "Password reset successfully.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setResetSuccess(false);
      setResetMessage(error.message || "Failed to reset password.");
    } finally {
      setResetLoading(false);
    }
  };

  const activeCount = users.filter((u) => u.status === "Active").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            {activePage === "active-users"
              ? "Active Users"
              : activePage === "inactive-users"
              ? "Inactive Users"
              : "User Management"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, assign roles, activate/deactivate, and reset user passwords.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-cyan-700"
        >
          + New Account
        </button>
      </div>

      {toastMsg && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "Total Users", value: users.length, color: "text-blue-600" },
          { title: "Active Users", value: activeCount, color: "text-green-600" },
          { title: "Inactive Users", value: users.length - activeCount, color: "text-orange-600" },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{item.title}</p>
            <h3 className={`mt-2 text-3xl font-bold ${item.color}`}>{item.value}</h3>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <h3 className="font-bold text-slate-800">Registered Accounts ({filteredUsers.length})</h3>
          <div className="flex flex-wrap gap-3">
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
            >
              <option value="All">All Roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.role_name}>{r.role_name}</option>
              ))}
            </Select>
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Username</th>
                <th className="px-5 py-3.5">Full Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Assigned Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{user.username}</td>
                  <td className="px-5 py-3.5 text-slate-700">{user.fullName}</td>
                  <td className="px-5 py-3.5 text-slate-600">{user.email}</td>
                  <td className="px-5 py-3.5 text-slate-600">{user.department}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        user.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => setEditUserObj({ ...user })}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setResetUser(user);
                        setNewPassword("");
                        setConfirmPassword("");
                        setResetMessage("");
                        setResetSuccess(false);
                      }}
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      Reset Password
                    </button>
                    <button
                      onClick={() => toggleStatus(user.id)}
                      className="font-medium text-cyan-700 hover:underline"
                    >
                      {user.status === "Active" ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-xl font-bold text-slate-800">Create New User</h3>
              <button onClick={() => setShowForm(false)} className="text-2xl text-slate-400">×</button>
            </div>
            <form onSubmit={handleCreateUser} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Username *</label>
                  <input
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Department *</label>
                  <Select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Assigned Role *</label>
                  <Select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    <option value="">Select Role</option>
                    {roles.map((r) => <option key={r.id} value={r.role_name}>{r.role_name}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Account Status *</label>
                  <Select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Password * (min 8 chars)</label>
                  <input
                    type="password"
                    minLength={8}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-cyan-600 px-5 py-2 text-sm font-semibold text-white">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editUserObj && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-lg font-bold text-slate-800">Edit User · @{editUserObj.username}</h3>
              <button onClick={() => setEditUserObj(null)} className="text-2xl text-slate-400">×</button>
            </div>
            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  value={editUserObj.fullName}
                  onChange={(e) => setEditUserObj({ ...editUserObj, fullName: e.target.value })}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                <input
                  type="email"
                  value={editUserObj.email}
                  onChange={(e) => setEditUserObj({ ...editUserObj, email: e.target.value })}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Role *</label>
                  <Select
                    value={editUserObj.role}
                    onChange={(e) => setEditUserObj({ ...editUserObj, role: e.target.value })}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    {roles.map((r) => <option key={r.id} value={r.role_name}>{r.role_name}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                  <Select
                    value={editUserObj.status}
                    onChange={(e) => setEditUserObj({ ...editUserObj, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditUserObj(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-cyan-600 px-5 py-2 text-sm font-semibold text-white">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetUser && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-800">Reset Password · {resetUser.username}</h3>
            <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)"
                minLength={8}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
              {resetMessage && (
                <div className={`rounded-lg px-3 py-2.5 text-xs ${resetSuccess ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                  {resetMessage}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setResetUser(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold">
                  Close
                </button>
                <button type="submit" disabled={resetLoading} className="rounded-lg bg-[#173d59] px-5 py-2 text-xs font-semibold text-white">
                  {resetLoading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
