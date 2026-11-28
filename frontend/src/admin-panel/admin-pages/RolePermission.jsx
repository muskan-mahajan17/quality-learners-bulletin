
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

const API_URL = "http://localhost:5000/api";

// Available modules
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

<<<<<<<<< Temporary merge branch 1
=========
  // Get authentication token
  const getToken = () =>
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  // Common API headers
  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  });

  // Fetch roles and permissions
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        setMessage("");

        const [rolesResponse, permissionsResponse] =
          await Promise.all([
            fetch(`${API_URL}/roles`, {
              headers: getHeaders(),
            }),
            fetch(`${API_URL}/permissions`, {
              headers: getHeaders(),
            }),
          ]);

        const rolesData = await rolesResponse.json();
        const permissionsData = await permissionsResponse.json();

        if (!rolesResponse.ok || !rolesData.success) {
          throw new Error(
            rolesData.message || "Failed to fetch roles"
          );
        }

        if (!permissionsResponse.ok || !permissionsData.success) {
          throw new Error(
            permissionsData.message || "Failed to fetch permissions"
          );
        }

        setRoles(rolesData.roles || []);
        setPermissions(permissionsData.permissions || []);

        if (rolesData.roles?.length > 0) {
          setSelectedRole(String(rolesData.roles[0].id));
        }
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Fetch permissions assigned to selected role
  useEffect(() => {
    if (!selectedRole) {
      setSelectedPermissions([]);
      return;
    }

    const fetchRolePermissions = async () => {
      try {
        setMessage("");

        const response = await fetch(
          `${API_URL}/roles/${selectedRole}/permissions`,
          {
            headers: getHeaders(),
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to fetch role permissions"
          );
        }

        setSelectedPermissions(data.permissionIds || []);
      } catch (error) {
        setSelectedPermissions([]);
        setMessage(error.message);
      }
    };

    fetchRolePermissions();
  }, [selectedRole]);

  // Get currently selected role
>>>>>>>>> Temporary merge branch 2
  const currentRole = roles.find(
    (role) => String(role.id) === selectedRole
  );

  // Check module permission
  const isPermissionAllowed = (moduleKey) => {
    const permission = permissions.find(
      (item) => item.permission_name === moduleKey
    );

    return permission
      ? selectedPermissions.includes(Number(permission.id))
      : false;
  };

  // Count allowed modules
  const allowedCount = modules.filter((module) =>
    isPermissionAllowed(module.key)
  ).length;

  // Handle checkbox changes
  const handlePermissionChange = (permissionId) => {
    const id = Number(permissionId);

    setSelectedPermissions((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  // Save permissions
  const handleSavePermissions = async () => {
    if (!selectedRole) {
      setMessage("Please select a role.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/roles/${selectedRole}/permissions`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({
            permissionIds: selectedPermissions,
          }),
        }
      );

      const data = await readResponse(response);

      setMessage(
        data.message || "Permissions saved successfully!"
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        Loading roles and permissions...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Role Permissions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Manage module access and permissions for different user roles.
        </p>
      </div>

      {/* API Message */}
      {message && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {message}
        </div>
      )}

      {roles.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500">
          No roles found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

          {/* Available Roles */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-bold text-slate-800">
              Available Roles
            </h3>

            <div className="space-y-2">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => {
                    setSelectedRole(String(role.id));
                    setMessage("");
                  }}
                  className={`w-full rounded-lg border p-4 text-left transition ${
                    selectedRole === String(role.id)
                      ? "border-cyan-500 bg-cyan-50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <p className="font-semibold text-slate-800">
                    {role.role_name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {role.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Permission Section */}
          <div className="space-y-5 lg:col-span-2">

            {/* Selected Role */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm text-slate-500">
                    Selected Role
                  </p>

                  <h3 className="mt-1 text-xl font-bold text-slate-800">
                    {currentRole?.role_name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {currentRole?.description}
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

            {/* Module Permissions */}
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
                {modules.map((module) => {
                  const permission = permissions.find(
                    (item) =>
                      item.permission_name === module.key
                  );

                  return (
                    <label
                      key={module.key}
                      className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {module.label}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {!permission
                            ? "Permission not found in database"
                            : isPermissionAllowed(module.key)
                            ? "Access allowed"
                            : "Access restricted"}
                        </p>
                      </div>

                      <input
                        type="checkbox"
                        checked={
                          permission
                            ? selectedPermissions.includes(
                                Number(permission.id)
                              )
                            : false
                        }
                        disabled={!permission || saving}
                        onChange={() =>
                          handlePermissionChange(permission.id)
                        }
                        className="h-5 w-5 accent-cyan-600"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                onClick={handleSavePermissions}
                disabled={saving || !selectedRole}
                className="rounded-lg bg-cyan-600 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Permissions"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default RolePermission;
