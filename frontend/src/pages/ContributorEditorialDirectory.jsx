import { useEffect, useMemo, useState } from "react";
import { getStaffUsers } from "../services/api";
import { hasRole, normalizeRoles } from "../utils/rbac";
import Select from "../components/Select";

const DIRECTORY_ROLES = ["Contributor / Author", "Editor-in-Chief"];

export default function ContributorEditorialDirectory() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await getStaffUsers();
      const filtered = (res.users || []).filter((u) =>
        hasRole(u, ...DIRECTORY_ROLES)
      );
      setMembers(filtered);
    } catch {
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const visibleMembers = useMemo(() => {
    return members.filter((m) => {
      const userRoles = normalizeRoles(m.roles?.length ? m.roles : m.role);
      const matchesRole =
        roleFilter === "All" || userRoles.includes(roleFilter);
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        `${m.full_name || ""} ${m.username || ""} ${m.email || ""} ${userRoles.join(" ")}`
          .toLowerCase()
          .includes(q);
      return matchesRole && matchesSearch;
    });
  }, [members, roleFilter, search]);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Authors &amp; Editor-in-Chief
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">
            Contributor &amp; Editorial Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Directory of users assigned the Contributor / Author or Editor-in-Chief role.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            type="search"
            placeholder="Search by full name, username or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-sm rounded-xl border border-slate-300 px-4 py-2 text-sm"
          />
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          >
            <option value="All">All (Authors &amp; EIC)</option>
            <option value="Contributor / Author">Contributor / Author</option>
            <option value="Editor-in-Chief">Editor-in-Chief</option>
          </Select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-400">Loading directory...</p>
        ) : visibleMembers.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            No Contributor / Author or Editor-in-Chief users found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role(s)</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleMembers.map((m) => {
                  const directoryRoles = normalizeRoles(
                    m.roles?.length ? m.roles : m.role
                  ).filter((r) => DIRECTORY_ROLES.includes(r));

                  return (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold text-[#10283f]">
                        {m.full_name}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        @{m.username}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {m.email || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {directoryRoles.map((r) => (
                            <span
                              key={r}
                              className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            m.status === "Active"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-orange-50 text-orange-700"
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
