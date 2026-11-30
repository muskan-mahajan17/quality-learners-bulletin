
import { useEffect, useMemo, useState } from "react";
import {
  createUser,
  updateUserStatus,
  resetUserPassword,
  getAllRoles,
} from "../../services/api";

function UserManagement({ users, setUsers, activePage }) {
const [roles, setRoles] = useState([]);
const [rolesLoading, setRolesLoading] = useState(true);
const [rolesError, setRolesError] = useState("");

useEffect(() => {
  const fetchRoles = async () => {
    try {
      setRolesLoading(true);
      setRolesError("");

      const response = await getAllRoles();

      console.log("Roles API Response:", response);

      setRoles(response.roles || []);
    } catch (error) {
      console.error("Roles Fetch Error:", error);
      setRolesError(error.message || "Unable to load roles");
    } finally {
      setRolesLoading(false);
    }
  };

  fetchRoles();
}, []);

const [search, setSearch] = useState("");
const [showForm, setShowForm] = useState(false);
const [resetUser, setResetUser] = useState(null);
const [newPassword, setNewPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
const [showNewPassword, setShowNewPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);
const [resetLoading, setResetLoading] = useState(false);
const [resetMessage, setResetMessage] = useState("");
const [resetSuccess, setResetSuccess] = useState(false);

 const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    email: "",
    department: "",
    role: "",
    password: "",
  });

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

    const matchesSearch =
      `${user.username} ${user.fullName} ${user.email} ${user.department} ${user.role}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });
}, [users, search, activePage]);
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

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
      status: "Active",
    };

    setUsers((previousUsers) => [newUser, ...previousUsers]);

    setFormData({
      username: "",
      fullName: "",
      email: "",
      department: "",
      role: "",
      password: "",
    });

    setShowForm(false);
    alert("User created successfully!");
  } catch (error) {
    alert(error.message || "Failed to create user");
  }
};

const toggleStatus = async (userId) => {
  const user = users.find((item) => item.id === userId);

  if (!user) return;

  const newStatus =
    user.status === "Active" ? "Inactive" : "Active";

  try {
    await updateUserStatus(userId, newStatus);

    setUsers((previousUsers) =>
      previousUsers.map((item) =>
        item.id === userId
          ? { ...item, status: newStatus }
          : item
      )
    );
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

    const response = await resetUserPassword(resetUser.id, {
      newPassword,
      confirmPassword,
    });

    setResetSuccess(true);
    setResetMessage(
      response.message || "Password reset successfully."
    );

    setNewPassword("");
    setConfirmPassword("");
  } catch (error) {
    setResetSuccess(false);
    setResetMessage(error.message || "Failed to reset password.");
  } finally {
    setResetLoading(false);
  }
};

  const activeCount = users.filter(
    (user) => user.status === "Active"
  ).length;

  const inactiveCount = users.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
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
            Create and manage Quality Learners user accounts.
          </p>
        </div>
 
       {activePage === "login" && (
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700"
        >
          + New Account
        </button>
       )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            title: "Total Users",
            value: users.length,
            color: "text-blue-600",
          },
          {
            title: "Active Users",
            value: activeCount,
            color: "text-green-600",
          },
          {
            title: "Inactive Users",
            value: inactiveCount,
            color: "text-orange-600",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">{item.title}</p>
            <h3 className={`mt-2 text-3xl font-bold ${item.color}`}>
              {item.value}
            </h3>
          </div>
        ))}
      </div>

      {/* User Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-800">
           {activePage === "active-users"
           ? "Active User List"
            : activePage === "inactive-users"
            ? "Inactive User List"
            : "All Users"}
           </h3>
            <p className="mt-1 text-xs text-slate-500">
              Manage registered user accounts
            </p>
          </div>

          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-cyan-500 sm:w-72"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">User ID</th>
                <th className="px-5 py-4">Username</th>
                <th className="px-5 py-4">Full Name</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Department</th>
                <th className="px-5 py-4">User Role</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 text-slate-500">
                      {user.id}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {user.username}
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {user.fullName}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {user.email}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {user.department}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {user.role}
                    </td>
                    <td className="px-5 py-4">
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
                    <td className="px-5 py-4">

                      <button
                         onClick={() => {
                           setResetUser(user);
                           setNewPassword("");
                           setConfirmPassword("");
                           setResetMessage("");
                           setResetSuccess(false);
                           setShowNewPassword(false);
                           setShowConfirmPassword(false);
                         }}
                         className="mr-3 font-medium text-indigo-600 hover:underline"
                       >
                         Reset Password
                       </button>

                      <button
                        onClick={() => toggleStatus(user.id)}
                        className="font-medium text-cyan-700 hover:underline"
                      >
                        {user.status === "Active" ? "Disable" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center">
                    <div className="text-3xl">👥</div>
                    <p className="mt-3 font-semibold text-slate-700">
                      No users found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Create a new account to get started.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Account Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  Create New Account
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the user's account details.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Username *
                  </label>
                  <input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-cyan-500"
                    placeholder="Enter username"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Full Name *
                  </label>
                  <input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-cyan-500"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-cyan-500"
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Department *
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-500"
                  >
                    <option value="">Select Department</option>
                    {departments.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    User Role *
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-500"
                  >
                    <option value="">Select Role</option>
                    {rolesLoading ? (
  <option value="">Loading roles...</option>
) : rolesError ? (
  <option value="">Unable to load roles</option>
) : roles.length === 0 ? (
  <option value="">No roles available</option>
) : (
  roles.map((role) => (
    <option key={role.id} value={role.role_name}>
      {role.role_name}
    </option>
  ))
)}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Temporary Password *
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-cyan-500"
                    placeholder="Minimum 8 characters"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
{resetUser && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-2xl">

      <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">
            Reset Password
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Set a new password for {resetUser.username}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setResetUser(null)}
          className="text-xl text-slate-400 hover:text-slate-700"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleResetPassword} className="space-y-5 p-6">

        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700">
            New Password
          </label>

          <div className="relative">
            <input
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              minLength={8}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-3 pr-16 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />

            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-teal-700"
            >
              {showNewPassword ? "HIDE" : "SHOW"}
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Minimum 8 characters required.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700">
            Confirm Password
          </label>

          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-3 pr-16 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-teal-700"
            >
              {showConfirmPassword ? "HIDE" : "SHOW"}
            </button>
          </div>
        </div>

        {resetMessage && (
          <div
            className={`rounded-lg px-3 py-3 text-xs ${
              resetSuccess
                ? "border border-green-200 bg-green-50 text-green-700"
                : "border border-red-200 bg-red-50 text-red-600"
            }`}
          >
            {resetMessage}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setResetUser(null)}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Close
          </button>

          <button
            type="submit"
            disabled={resetLoading}
            className="rounded-lg bg-[#173d59] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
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
