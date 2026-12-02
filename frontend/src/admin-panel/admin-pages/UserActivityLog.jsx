
import { useState } from "react";
import Select from "../../components/Select";

const activityRecords = [
  {
    id: 1,
    username: "admin",
    fullName: "System Administrator",
    role: "System Administrator",
    module: "User Management",
    action: "Created New User",
    dateTime: "2026-11-26 10:15 AM",
  },
  {
    id: 2,
    username: "editor01",
    fullName: "Editorial User",
    role: "Editor",
    module: "Articles",
    action: "Edited Article",
    dateTime: "2026-11-26 10:30 AM",
  },
  {
    id: 3,
    username: "reviewer01",
    fullName: "Review User",
    role: "Reviewer",
    module: "Editorial Review",
    action: "Approved Article",
    dateTime: "2026-11-26 11:00 AM",
  },
  {
    id: 4,
    username: "admin",
    fullName: "System Administrator",
    role: "System Administrator",
    module: "User Management",
    action: "Disabled User",
    dateTime: "2026-11-26 11:20 AM",
  },
];

function UserActivityLog() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("All");

  const filteredRecords = activityRecords.filter((record) => {
    const matchesSearch =
      record.username.toLowerCase().includes(search.toLowerCase()) ||
      record.fullName.toLowerCase().includes(search.toLowerCase()) ||
      record.module.toLowerCase().includes(search.toLowerCase());

    const matchesAction =
      actionFilter === "All" || record.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          User Activity Log
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track and monitor activities performed by users.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Activities</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-800">
            {activityRecords.length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">User Management Actions</p>
          <h2 className="mt-2 text-2xl font-bold text-blue-600">
            {activityRecords.filter((r) => r.module === "User Management").length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Editorial Activities</p>
          <h2 className="mt-2 text-2xl font-bold text-purple-600">
            {activityRecords.filter((r) => r.module === "Editorial Review" || r.module === "Articles").length}
          </h2>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-800">
            Activity Records
          </h2>

          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search user or module..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
            />

            <Select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none"
            >
              <option value="All">All Actions</option>
              <option value="Created New User">Created New User</option>
              <option value="Edited Article">Edited Article</option>
              <option value="Approved Article">Approved Article</option>
              <option value="Disabled User">Disabled User</option>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Username</th>
                <th className="p-3">Full Name</th>
                <th className="p-3">Role</th>
                <th className="p-3">Module</th>
                <th className="p-3">Action Performed</th>
                <th className="p-3">Date & Time</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b border-slate-100">
                    <td className="p-3 font-medium text-slate-800">
                      {record.username}
                    </td>
                    <td className="p-3 text-slate-600">
                      {record.fullName}
                    </td>
                    <td className="p-3 text-slate-600">
                      {record.role}
                    </td>
                    <td className="p-3 text-slate-600">
                      {record.module}
                    </td>
                    <td className="p-3 text-slate-600">
                      {record.action}
                    </td>
                    <td className="p-3 text-slate-600">
                      {record.dateTime}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500">
                    No activity records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Showing {filteredRecords.length} of {activityRecords.length} records
        </p>
      </div>
    </div>
  );
}

export default UserActivityLog;
