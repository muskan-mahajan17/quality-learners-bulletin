import { useEffect, useState } from "react";

// Backend API URL
const API_URL = "http://localhost:5000/api";

// Available modules

const modules = [
  {
    key: "dashboard",
    label: "Dashboard",
    actions: ["view"],
  },
  {
    key: "bulletin",
    label: "Bulletin Management",
    actions: ["view", "create", "edit", "delete", "approve"],
  },
  {
    key: "articles",
    label: "Article Management",
    actions: ["view", "create", "edit", "delete", "approve"],
  },
  {
    key: "editorial",
    label: "Editorial Review",
    actions: ["view", "edit", "approve"],
  },
  {
    key: "publishing",
    label: "Publishing",
    actions: ["view", "create", "edit", "approve"],
  },
  {
    key: "userManagement",
    label: "User Management",
    actions: ["view", "create", "edit", "delete"],
  },
  {
    key: "reports",
    label: "Reports & Analytics",
    actions: ["view"],
  },
];


// Get authentication token
const getToken = () => {
  return (
    localStorage.getItem("token") ||
    sessionStorage.getItem("token")
  );
};

// Common API headers
const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// Safely read API response
const readResponse = async (response) => {
  const text = await response.text();

  let data;

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `Invalid server response. Status: ${response.status}`
    );
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed: ${response.status}`
    );
  }

  return data;
};

function RolePermission() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Load all roles and permissions
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        setMessage("");

        if (!getToken()) {
          throw new Error("Login token not found. Please login again.");
        }

        const [rolesResponse, permissionsResponse] =
          await Promise.all([
            fetch(`${API_URL}/roles`, {
              headers: getHeaders(),
            }),
            fetch(`${API_URL}/permissions`, {
              headers: getHeaders(),
            }),
          ]);

        const rolesData = await readResponse(rolesResponse);
        const permissionsData = await readResponse(
          permissionsResponse
        );

        const rolesList = rolesData.roles || [];
        const permissionsList =
          permissionsData.permissions || [];

        setRoles(rolesList);
        setPermissions(permissionsList);

        if (rolesList.length > 0) {
          setSelectedRole(String(rolesList[0].id));
        }
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Load permissions for selected role
  useEffect(() => {
    if (!selectedRole) {
      setSelectedPermissions([]);
      return;
    }

    let isActive = true;

    const fetchRolePermissions = async () => {
      try {
        setMessage("");

        const response = await fetch(
          `${API_URL}/roles/${selectedRole}/permissions`,
          {
            headers: getHeaders(),
          }
        );

        const data = await readResponse(response);

        if (isActive) {
          setSelectedPermissions(
            (data.permissionIds || []).map(Number)
          );
        }
      } catch (error) {
        if (isActive) {
          setSelectedPermissions([]);
          setMessage(error.message);
        }
      }
    };

    fetchRolePermissions();

    return () => {
      isActive = false;
    };
  }, [selectedRole]);

  // Get selected role details
  const currentRole = roles.find(
    (role) => String(role.id) === selectedRole
  );

  
// Check individual action permission
const isPermissionAllowed = (moduleKey, action) => {
  const permissionName = `${moduleKey}.${action}`;

  const permission = permissions.find(
    (item) => item.permission_name === permissionName
  );

  return permission
    ? selectedPermissions.includes(Number(permission.id))
    : false;
};

  
// Count allowed actions
const totalActions = modules.reduce(
  (total, module) => total + module.actions.length,
  0
);

const allowedCount = modules.reduce(
  (total, module) =>
    total +
    module.actions.filter((action) =>
      isPermissionAllowed(module.key, action)
    ).length,
  0
);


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
                    Allowed Permissions
                  </p>

                  <p className="text-2xl font-bold text-cyan-700">
                    {allowedCount}/{totalActions}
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