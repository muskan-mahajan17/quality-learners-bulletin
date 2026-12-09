import { useEffect, useMemo, useState } from "react";
import {
  createDirectoryMember,
  getDirectory,
  getStaffUsers,
  updateDirectoryMember,
} from "../services/api";
import { hasRole, normalizeRoles } from "../utils/rbac";
import LinkInput from "../components/LinkInput";
import LinkText from "../components/LinkText";
import Select from "../components/Select";

const DIRECTORY_ROLES = ["Contributor / Author", "Editor-in-Chief"];

const TEAM_ROLES = [
  "Advisory Board",
  "Editor-in-Chief and Managing Editor",
  "Associate editor · technical review · language and copy",
  "Fact-checking editor",
  "Graphics and design editor",
  "Digital publishing editor",
  "Contributing Author",
  "Session Speaker",
];

const EMPTY_TEAM_FORM = {
  full_name: "",
  editorial_role: TEAM_ROLES[0],
  specialization: "",
  designation: "",
  organization: "",
  email: "",
  linkedin_url: "",
  status: "Active",
};

export default function ContributorEditorialDirectory({ role }) {
  const canManageTeam = hasRole(role, "System Administrator", "Editorial Coordinator");
  const [tab, setTab] = useState("authors");
  const [members, setMembers] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_TEAM_FORM);
  const [toast, setToast] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [staffRes, dirRes] = await Promise.all([
        getStaffUsers().catch(() => ({ users: [] })),
        getDirectory().catch(() => ({ members: [] })),
      ]);
      const filtered = (staffRes.users || []).filter((u) =>
        hasRole(u, ...DIRECTORY_ROLES)
      );
      setMembers(filtered);
      setTeamMembers(dirRes.members || []);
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

  const visibleTeam = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teamMembers.filter((m) => {
      if (!q) return true;
      return `${m.full_name || ""} ${m.editorial_role || ""} ${m.specialization || ""} ${m.organization || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [teamMembers, search]);

  const openAddMember = () => {
    setEditingId(null);
    setForm(EMPTY_TEAM_FORM);
    setShowModal(true);
  };

  const openEditMember = (m) => {
    setEditingId(m.id);
    setForm({
      full_name: m.full_name || "",
      editorial_role: m.editorial_role || TEAM_ROLES[0],
      specialization: m.specialization || "",
      designation: m.designation || "",
      organization: m.organization || "",
      email: m.email || "",
      linkedin_url: m.linkedin_url || "",
      status: m.status || "Active",
    });
    setShowModal(true);
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    try {
      const res = editingId
        ? await updateDirectoryMember(editingId, form)
        : await createDirectoryMember(form);
      setToast(res.message);
      setShowModal(false);
      setEditingId(null);
      setForm(EMPTY_TEAM_FORM);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Authors, Editor-in-Chief &amp; Appendix C Credits
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">
            Contributor &amp; Editorial Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View Contributor / Author &amp; Editor-in-Chief users and manage the Advisory Board &amp; Publication Team (Appendix C).
          </p>
        </div>

        {tab === "team" && canManageTeam && (
          <button
            type="button"
            onClick={openAddMember}
            className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white"
          >
            + Add Board / Team Member
          </button>
        )}
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("authors")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === "authors"
              ? "bg-[#087f83] text-white"
              : "border border-slate-200 bg-white text-slate-700"
            }`}
        >
          Authors &amp; Editor-in-Chief ({members.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("team")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === "team"
              ? "bg-[#087f83] text-white"
              : "border border-slate-200 bg-white text-slate-700"
            }`}
        >
          Advisory Board &amp; Publication Team ({teamMembers.length})
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            type="search"
            placeholder={
              tab === "authors"
                ? "Search by full name, username or email..."
                : "Search by member name, role, section or organization..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-sm rounded-xl border border-slate-300 px-4 py-2 text-sm"
          />
          {tab === "authors" && (
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            >
              <option value="All">All (Authors &amp; EIC)</option>
              <option value="Contributor / Author">Contributor / Author</option>
              <option value="Editor-in-Chief">Editor-in-Chief</option>
            </Select>
          )}
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-400">Loading directory...</p>
        ) : tab === "authors" ? (
          visibleMembers.length === 0 ? (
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
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${m.status === "Active"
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
          )
        ) : visibleTeam.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            No Advisory Board or Publication Team entries yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">Editorial / Board Role</th>
                  <th className="px-4 py-3">Section / Domain</th>
                  <th className="px-4 py-3">LinkedIn</th>
                  <th className="px-4 py-3">Status</th>
                  {canManageTeam && <th className="px-4 py-3">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleTeam.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#10283f]">{m.full_name}</p>
                      {(m.designation || m.organization) && (
                        <p className="text-xs text-slate-500">
                          {[m.designation, m.organization].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">{m.editorial_role || "—"}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{m.specialization || "All"}</td>
                    <td className="px-4 py-3 text-xs">
                      {m.linkedin_url ? <LinkText text={m.linkedin_url} /> : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${m.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-orange-50 text-orange-700"
                          }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    {canManageTeam && (
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openEditMember(m)}
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-[#087f83] hover:bg-teal-50"
                        >
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-[#10283f]">
                {editingId ? "Edit Board / Publication Team Member" : "Add Board / Publication Team Member"}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-xl text-slate-400">×</button>
            </div>
            <form onSubmit={handleSaveMember} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    required
                    placeholder="e.g. Dr Ashok Omray"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Editorial / Board Role *</label>
                  <Select
                    value={form.editorial_role}
                    onChange={(e) => setForm({ ...form, editorial_role: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {TEAM_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Section / Specialization</label>
                  <input
                    placeholder="e.g. Quality Assurance, Microbiology, All"
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Designation</label>
                  <input
                    placeholder="Optional designation"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Organization</label>
                  <input
                    placeholder="Optional organization"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">LinkedIn Profile URL</label>
                  <LinkInput
                    placeholder="https://www.linkedin.com/in/..."
                    value={form.linkedin_url}
                    onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  {editingId ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
