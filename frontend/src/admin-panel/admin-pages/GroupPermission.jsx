
import { useState } from "react";

const initialGroups = [
  {
    id: 1,
    name: "Editorial Team",
    description: "Handles article review and editing",
    members: 0,
    modules: ["Dashboard", "Articles", "Editorial Review"],
  },
  {
    id: 2,
    name: "Publishing Team",
    description: "Handles bulletin publishing activities",
    members: 0,
    modules: ["Dashboard", "Bulletin Management", "Publishing"],
  },
  {
    id: 3,
    name: "Quality Team",
    description: "Handles quality and regulatory activities",
    members: 0,
    modules: ["Dashboard", "Reports"],
  },
];

const availableModules = [
  "Dashboard",
  "Bulletin Management",
  "Articles",
  "Editorial Review",
  "Publishing",
  "User Management",
  "Reports",
];

function GroupPermission() {
  const [groups, setGroups] = useState(initialGroups);
  const [selectedGroup, setSelectedGroup] = useState(initialGroups[0]);
  const [showForm, setShowForm] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");

  const toggleModule = (module) => {
    const updatedGroup = {
      ...selectedGroup,
      modules: selectedGroup.modules.includes(module)
        ? selectedGroup.modules.filter((item) => item !== module)
        : [...selectedGroup.modules, module],
    };

    setSelectedGroup(updatedGroup);
    setGroups((prev) =>
      prev.map((group) =>
        group.id === updatedGroup.id ? updatedGroup : group
      )
    );
  };

  const addGroup = (e) => {
    e.preventDefault();

    if (!groupName.trim()) return;

    const newGroup = {
      id: Date.now(),
      name: groupName,
      description,
      members: 0,
      modules: [],
    };

    setGroups((prev) => [...prev, newGroup]);
    setSelectedGroup(newGroup);
    setGroupName("");
    setDescription("");
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Group Permission
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage groups and control their module access.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Create Group
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={addGroup}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-slate-800">
            Create New Group
          </h2>

          <input
            type="text"
            placeholder="Group Name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            required
          />

          <input
            type="text"
            placeholder="Group Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <div className="flex gap-3">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-white"
            >
              Create
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-5 py-2 text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">
            Available Groups
          </h2>

          <div className="space-y-3">
            {groups.map((group) => (
              <button
                key={group.id}
                onClick={() => setSelectedGroup(group)}
                className={`w-full rounded-lg border p-4 text-left ${
                  selectedGroup.id === group.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <p className="font-semibold text-slate-800">
                  {group.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {group.members} Members
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-800">
            {selectedGroup.name}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {selectedGroup.description}
          </p>

          <div className="my-5 border-t border-slate-200" />

          <h3 className="mb-4 font-semibold text-slate-700">
            Module Permissions
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            {availableModules.map((module) => (
              <label
                key={module}
                className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm text-slate-700"
              >
                <input
                  type="checkbox"
                  checked={selectedGroup.modules.includes(module)}
                  onChange={() => toggleModule(module)}
                  className="h-4 w-4 accent-blue-600"
                />
                {module}
              </label>
            ))}
          </div>

          <button
            onClick={() =>
              alert("Group permissions are currently stored in frontend state only. Backend integration will be done later.")
            }
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Save Permissions
          </button>
        </div>
      </div>
    </div>
  );
}

export default GroupPermission;
