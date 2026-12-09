import { useEffect, useMemo, useState } from "react";
import {
  createUser,
  updateUser,
  updateUserStatus,
  resetUserPassword,
  getAllRoles,
  getDepartments,
} from "../../services/api";
import Select from "../../components/Select";
import MultiSelect from "../../components/MultiSelect";
import {
  CANONICAL_DEPARTMENTS,
  CANONICAL_ROLES,
  MODULE_ACCESS,
  getUserDepartments,
  normalizeDepartments,
  normalizeRole,
  normalizeRoles,
} from "../../utils/rbac";

function getUnlockedModules(selectedRoles) {
  const clean = normalizeRoles(selectedRoles);
  if (clean.length === 0) return [];
  return Object.entries(MODULE_ACCESS)
    .filter(([, allowed]) => clean.some((r) => allowed.includes(r)))
    .map(([mod]) => mod);
}

function buildRoleOptions(dbRoles) {
  const byCanonical = new Map();
  for (const name of CANONICAL_ROLES) {
    byCanonical.set(name, { role_name: name, description: "" });
  }
  for (const r of dbRoles || []) {
    const canonical = normalizeRole(r.role_name);
    if (!canonical) continue;
    const prev = byCanonical.get(canonical);
    byCanonical.set(canonical, {
      role_name: canonical,
      description: r.description || prev?.description || "",
    });
  }
  return Array.from(byCanonical.values());
}

function buildDepartmentOptions(dbDepartments, extraDepartments = []) {
  const seen = new Set();
  const list = [];
  for (const name of CANONICAL_DEPARTMENTS) {
    if (!seen.has(name)) {
      seen.add(name);
      list.push(name);
    }
  }
  for (const d of dbDepartments || []) {
    const name = String(typeof d === "string" ? d : d.department_name || "").trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      list.push(name);
    }
  }
  for (const extra of extraDepartments || []) {
    const name = String(extra || "").trim();
    if (name && name.toLowerCase() !== "general" && !seen.has(name)) {
      seen.add(name);
      list.push(name);
    }
  }
  return list;
}

function MultiDepartmentSelector({
  departments,
  extraDepartments = [],
  selectedDepartments,
  onChange,
  required = false,
}) {
  const deptOptions = useMemo(
    () =>
      buildDepartmentOptions(departments, extraDepartments).map((name) => ({
        value: name,
        label: name,
        description: "",
      })),
    [departments, extraDepartments]
  );
  const cleanSelected = normalizeDepartments(selectedDepartments);
  const allValues = deptOptions.map((o) => o.value);
  const allSelected = allValues.length > 0 && allValues.every((d) => cleanSelected.includes(d));

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500">
          {cleanSelected.length} of {deptOptions.length} departments selected
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange(allValues)}
            disabled={allSelected}
            className="rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-[11px] font-bold text-cyan-800 transition hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Select All Departments
          </button>
          {cleanSelected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <MultiSelect
        options={deptOptions}
        value={cleanSelected}
        onChange={(next) => onChange(normalizeDepartments(next))}
        placeholder="Select one or more departments..."
        searchPlaceholder="Search departments..."
        itemPlural="departments"
        emptyText="No matching departments"
        required={required}
      />
    </div>
  );
}

function MultiRoleSelector({ roles, selectedRoles, onChange }) {
  const roleOptions = useMemo(
    () =>
      buildRoleOptions(roles).map((r) => ({
        value: r.role_name,
        label: r.role_name,
        description: r.description,
      })),
    [roles]
  );
  const cleanSelected = normalizeRoles(selectedRoles);
  const unlockedModules = getUnlockedModules(cleanSelected);
  const allCanonicalSelected = CANONICAL_ROLES.every((r) => cleanSelected.includes(r));

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500">
          {cleanSelected.length} of {roleOptions.length} roles selected
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange([...CANONICAL_ROLES])}
            disabled={allCanonicalSelected}
            className="rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-[#087f83] transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Select All Roles
          </button>
          {cleanSelected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <MultiSelect
        options={roleOptions}
        value={cleanSelected}
        onChange={(next) => onChange(normalizeRoles(next))}
        placeholder="Select one or more roles..."
        searchPlaceholder="Search roles..."
        required
      />

      {unlockedModules.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Combined Module Permissions ({unlockedModules.length})
          </p>
          <div className="flex flex-wrap gap-1">
            {unlockedModules.map((mod) => (
              <span
                key={mod}
                className="rounded-md border border-teal-200 bg-white px-2 py-0.5 text-[10px] font-medium text-teal-800"
              >
                {mod}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function UserManagement({ users, setUsers, activePage, departments: propDepartments = [] }) {
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState(propDepartments);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editUserObj, setEditUserObj] = useState(null);
  const [resetUser, setResetUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [showCreatePassword, setShowCreatePassword] = useState(false);

  const emptyCreateForm = {
    username: "",
    fullName: "",
    email: "",
    departments: [],
    roles: [],
    status: "Active",
    password: "",
  };

  const [formData, setFormData] = useState(emptyCreateForm);

  useEffect(() => {
    getAllRoles()
      .then((res) => setRoles(res.roles || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (Array.isArray(propDepartments) && propDepartments.length > 0) {
      setDepartments(propDepartments);
    } else {
      getDepartments()
        .then((res) => setDepartments(res.departments || []))
        .catch(() => {});
    }
  }, [propDepartments]);

  const allDepartmentFilterOptions = useMemo(
    () => buildDepartmentOptions(departments, users.flatMap((u) => getUserDepartments(u))),
    [departments, users]
  );

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const userRoles = normalizeRoles(user.roles?.length ? user.roles : user.role);
      const userDepartments = getUserDepartments(user);
      const matchesStatus =
        activePage === "active-users"
          ? user.status === "Active"
          : activePage === "inactive-users"
          ? user.status === "Inactive"
          : true;

      const matchesRole = roleFilter === "All" || userRoles.includes(roleFilter);
      const matchesDepartment =
        departmentFilter === "All" || userDepartments.includes(departmentFilter);

      const matchesSearch =
        `${user.username} ${user.fullName} ${user.email} ${userRoles.join(" ")} ${userDepartments.join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesStatus && matchesRole && matchesDepartment && matchesSearch;
    });
  }, [users, search, roleFilter, departmentFilter, activePage]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const assignedRoles = normalizeRoles(formData.roles);
    const assignedDepartments = normalizeDepartments(formData.departments);
    if (assignedDepartments.length === 0) {
      alert("Please select at least one department for this user.");
      return;
    }
    if (assignedRoles.length === 0) {
      alert("Please select at least one role for this user.");
      return;
    }
    try {
      const departmentSummary = assignedDepartments.join(", ");
      const payload = {
        ...formData,
        department: departmentSummary,
        departments: assignedDepartments,
        role: assignedRoles[0],
        roles: assignedRoles,
      };
      const data = await createUser(payload);
      const newUser = {
        id: data.userId,
        username: formData.username,
        fullName: formData.fullName,
        email: formData.email,
        department: departmentSummary,
        departments: assignedDepartments,
        role: assignedRoles[0],
        roles: assignedRoles,
        status: formData.status,
      };
      setUsers((prev) => [newUser, ...prev]);
      setFormData(emptyCreateForm);
      setShowCreatePassword(false);
      setShowForm(false);
      setToastMsg(
        `User created with ${assignedDepartments.length} department(s) and ${assignedRoles.length} role(s) and saved to MySQL!`
      );
    } catch (error) {
      alert(error.message || "Failed to create user");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editUserObj) return;
    const assignedRoles = normalizeRoles(editUserObj.roles?.length ? editUserObj.roles : editUserObj.role);
    const assignedDepartments = normalizeDepartments(editUserObj.departments);
    if (assignedRoles.length === 0) {
      alert("Please assign at least one role.");
      return;
    }
    try {
      const departmentSummary = assignedDepartments.join(", ") || "General";
      await updateUser(editUserObj.id, {
        fullName: editUserObj.fullName,
        email: editUserObj.email,
        department: departmentSummary,
        departments: assignedDepartments,
        role: assignedRoles[0],
        roles: assignedRoles,
        status: editUserObj.status,
      });
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editUserObj.id
            ? {
                ...u,
                ...editUserObj,
                department: departmentSummary,
                departments: assignedDepartments,
                role: assignedRoles[0],
                roles: assignedRoles,
              }
            : u
        )
      );
      setEditUserObj(null);
      setToastMsg("User details, departments & role permissions updated in MySQL!");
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
          onClick={() => {
            setFormData(emptyCreateForm);
            setShowCreatePassword(false);
            setShowForm(true);
          }}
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
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
            >
              <option value="All">All Departments</option>
              {allDepartmentFilterOptions.map((deptName) => (
                <option key={deptName} value={deptName}>{deptName}</option>
              ))}
            </Select>
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
            >
              <option value="All">All Roles</option>
              {buildRoleOptions(roles).map((r) => (
                <option key={r.role_name} value={r.role_name}>{r.role_name}</option>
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
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Username</th>
                <th className="px-5 py-3.5">Full Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Department(s)</th>
                <th className="px-5 py-3.5">Assigned Role(s)</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => {
                const userRoles = normalizeRoles(user.roles?.length ? user.roles : user.role);
                const userDepts = getUserDepartments(user);
                return (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{user.username}</td>
                  <td className="px-5 py-3.5 text-slate-700">{user.fullName}</td>
                  <td className="px-5 py-3.5 text-slate-600">{user.email}</td>
                  <td className="px-5 py-3.5">
                    {userDepts.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {userDepts.map((dept) => (
                          <span
                            key={dept}
                            className="rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-[11px] font-medium text-cyan-800"
                          >
                            {dept}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">General</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {userRoles.map((r) => (
                        <span
                          key={r}
                          className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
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
                      onClick={() =>
                        setEditUserObj({
                          ...user,
                          roles: userRoles,
                          departments: userDepts,
                        })
                      }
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
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-xl font-bold text-slate-800">Create New User</h3>
              <button onClick={() => setShowForm(false)} className="text-2xl text-slate-400">×</button>
            </div>
            <form onSubmit={handleCreateUser} autoComplete="off" className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    name="create_full_name"
                    autoComplete="off"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Enter full name"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Username *</label>
                  <input
                    name="create_account_username"
                    autoComplete="off"
                    readOnly
                    onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                    onMouseDown={(e) => e.currentTarget.removeAttribute("readonly")}
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="Enter new username"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                  <input
                    type="email"
                    name="create_account_email"
                    autoComplete="off"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter email address"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Password * (min 8 chars)</label>
                  <div className="relative">
                    <input
                      type={showCreatePassword ? "text" : "password"}
                      name="create_account_password"
                      autoComplete="new-password"
                      data-lpignore="true"
                      readOnly
                      onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                      onMouseDown={(e) => e.currentTarget.removeAttribute("readonly")}
                      minLength={8}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Set a password (min 8 characters)"
                      required
                      className="w-full rounded-lg border border-slate-300 py-2.5 pl-3.5 pr-16 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCreatePassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#087f83] hover:underline"
                    >
                      {showCreatePassword ? "HIDE" : "SHOW"}
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Department(s) * <span className="font-normal text-slate-400">(Multi-department allowed)</span>
                  </label>
                  <MultiDepartmentSelector
                    departments={departments}
                    selectedDepartments={formData.departments}
                    onChange={(nextDepts) => setFormData({ ...formData, departments: nextDepts })}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Assigned Roles & Permissions * <span className="font-normal text-slate-400">(Multi-role allowed)</span>
                  </label>
                  <MultiRoleSelector
                    roles={roles}
                    selectedRoles={formData.roles}
                    onChange={(nextRoles) => setFormData({ ...formData, roles: nextRoles })}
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
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-lg font-bold text-slate-800">Edit User · @{editUserObj.username}</h3>
              <button onClick={() => setEditUserObj(null)} className="text-2xl text-slate-400">×</button>
            </div>
            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                <div className="sm:col-span-2">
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
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Department(s) <span className="font-normal text-slate-400">(Multi-department allowed)</span>
                  </label>
                  <MultiDepartmentSelector
                    departments={departments}
                    extraDepartments={getUserDepartments(editUserObj)}
                    selectedDepartments={editUserObj.departments || []}
                    onChange={(nextDepts) =>
                      setEditUserObj({
                        ...editUserObj,
                        departments: nextDepts,
                        department: nextDepts.join(", ") || "General",
                      })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Assigned Roles & Permissions * <span className="font-normal text-slate-400">(Multi-role allowed)</span>
                  </label>
                  <MultiRoleSelector
                    roles={roles}
                    selectedRoles={editUserObj.roles || [editUserObj.role]}
                    onChange={(nextRoles) =>
                      setEditUserObj({
                        ...editUserObj,
                        roles: nextRoles,
                        role: nextRoles[0] || "",
                      })
                    }
                  />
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
