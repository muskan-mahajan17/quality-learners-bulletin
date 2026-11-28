
import { useState } from "react";

const initialRoles = [
  {
    name: "System Administrator",
    description: "Complete system access",
    permissions: {
      dashboard: true,
      bulletin: true,
      articles: true,
      editorial: true,
      publishing: true,
      userManagement: true,
      reports: true,
    },
  },
  {
    name: "Editor-in-Chief",
    description: "Editorial leadership and final approval",
    permissions: {
      dashboard: true,
      bulletin: true,
      articles: true,
      editorial: true,
      publishing: true,
      userManagement: false,
      reports: true,
    },
  },
  {
    name: "Editor",
    description: "Article review and editorial management",
    permissions: {
      dashboard: true,
      bulletin: true,
      articles: true,
      editorial: true,
      publishing: false,
      userManagement: false,
      reports: false,
    },
  },
  {
    name: "Author",
    description: "Submit and manage own articles",
    permissions: {
      dashboard: true,
      bulletin: false,
      articles: true,
      editorial: false,
      publishing: false,
      userManagement: false,
      reports: false,
    },
  },
  {
    name: "Reviewer",
    description: "Review assigned articles",
    permissions: {
      dashboard: true,
      bulletin: false,
      articles: true,
      editorial: false,
      publishing: false,
      userManagement: false,
      reports: false,
    },
  },
  {
    name: "Reader",
    description: "Access published learning content",
    permissions: {
      dashboard: true,
      bulletin: true,
      articles: false,
      editorial: false,
      publishing: false,
      userManagement: false,
      reports: false,
    },
  },
];

const modules = [
  { key: "dashboard", label: "Dashboard" },
  { key: "bulletin", label: "Bulletin Management" },
  { key: "articles", label: "Article Management" },
  { key: "editorial", label: "Editorial Review" },
  { key: "publishing", label: "Publishing" },
  { key: "userManagement", label: "User Management" },
  { key: "reports", label: "Reports & Analytics" },
];

function RolePermission() {
  const [roles, setRoles] = useState(initialRoles);
  const [selectedRole, setSelectedRole] = useState(
    "System Administrator"
  );

  const currentRole = roles.find(
    (role) => role.name === selectedRole
  );

  const handlePermissionChange = (moduleKey) => {
    setRoles((previousRoles) =>
      previousRoles.map((role) =>
        role.name === selectedRole
          ? {
              ...role,
              permissions: {
                ...role.permissions,
                [moduleKey]: !role.permissions[moduleKey],
              },
            }
          : role
      )
    );
  };

  const allowedCount = modules.filter(
    (module) => currentRole.permissions[module.key]
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Role Permissions
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage module access and permissions for different user roles.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-bold text-slate-800">
            Available Roles
          </h3>

          <div className="space-y-2">
            {roles.map((role) => (
              <button
                key={role.name}
                onClick={() => setSelectedRole(role.name)}
                className={`w-full rounded-lg border p-4 text-left transition ${
                  selectedRole === role.name
                    ? "border-cyan-500 bg-cyan-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <p className="font-semibold text-slate-800">
                  {role.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {role.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm text-slate-500">
                  Selected Role
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-800">
                  {currentRole.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {currentRole.description}
                </p>
              </div>

              <div className="rounded-lg bg-cyan-50 px-4 py-3">
                <p className="text-xs text-cyan-700">
                  Allowed Modules
                </p>
                <p className="text-2xl font-bold text-cyan-700">
                  {allowedCount}/{modules.length}
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
              <h3 className="font-bold text-slate-800">
                Module Permissions
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Select the modules this role is allowed to access.
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {modules.map((module) => (
                <label
                  key={module.key}
                  className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {module.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {currentRole.permissions[module.key]
                        ? "Access allowed"
                        : "Access restricted"}
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={currentRole.permissions[module.key]}
                    onChange={() =>
                      handlePermissionChange(module.key)
                    }
                    className="h-5 w-5 accent-cyan-600"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() =>
                alert("Permissions are currently stored only in frontend state. Backend integration will be added later.")
              }
              className="rounded-lg bg-cyan-600 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-700"
            >
              Save Permissions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RolePermission;
