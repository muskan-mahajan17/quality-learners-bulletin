
import { useState } from "react";
import Select from "../../components/Select";

const loginRecords = [
  {
    id: 1,
    username: "admin",
    fullName: "System Administrator",
    role: "System Administrator",
    loginTime: "2026-11-26 10:05 AM",
    logoutTime: "2026-11-26 11:30 AM",
    status: "Success",
  },
  {
    id: 2,
    username: "editor01",
    fullName: "Editorial User",
    role: "Editor",
    loginTime: "2026-11-26 10:15 AM",
    logoutTime: "Active Session",
    status: "Success",
  },
  {
    id: 3,
    username: "user123",
    fullName: "Unknown User",
    role: "Not Assigned",
    loginTime: "2026-11-26 10:20 AM",
    logoutTime: "-",
    status: "Failed",
  },
];

function LoginHistory() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredRecords = loginRecords.filter((record) => {
    const matchesSearch =
      record.username.toLowerCase().includes(search.toLowerCase()) ||
      record.fullName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || record.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Login History
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor user login activities and access records.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Attempts</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-800">
            {loginRecords.length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Successful Logins</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {loginRecords.filter((r) => r.status === "Success").length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Failed Logins</p>
          <h2 className="mt-2 text-2xl font-bold text-red-600">
            {loginRecords.filter((r) => r.status === "Failed").length}
          </h2>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-800">
            Login Activity Records
          </h2>

          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search username or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
            />

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none"
            >
              <option value="All">All Status</option>
              <option value="Success">Success</option>
              <option value="Failed">Failed</option>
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
                <th className="p-3">Login Time</th>
                <th className="p-3">Logout Time</th>
                <th className="p-3">Status</th>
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
                      {record.loginTime}
                    </td>
                    <td className="p-3 text-slate-600">
                      {record.logoutTime}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          record.status === "Success"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="p-8 text-center text-slate-500"
                  >
                    No login records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Showing {filteredRecords.length} of {loginRecords.length} records
        </p>
      </div>
    </div>
  );
}

export default LoginHistory;
