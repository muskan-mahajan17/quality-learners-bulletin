import { useEffect, useState } from "react";
import { createDirectoryMember, getDirectory, updateDirectoryMember } from "../services/api";
import { hasRole } from "../utils/rbac";
import Select from "../components/Select";

export default function ContributorEditorialDirectory({ role }) {
  const canManage = hasRole(role, "System Administrator", "Editorial Coordinator");
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    full_name: "",
    designation: "",
    organization: "",
    specialization: "",
    email: "",
    editorial_role: "Contributor / Author",
    status: "Active",
  });

  const loadData = async () => {
    try {
      const res = await getDirectory();
      setMembers(res.members || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = members.filter((m) =>
    `${m.ref_code} ${m.full_name} ${m.organization || ""} ${m.editorial_role || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await updateDirectoryMember(editing.id, form);
      else await createDirectoryMember(form);
      setShowForm(false);
      setEditing(null);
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
            Authors, Speakers & Editorial Board
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Contributor & Editorial Directory</h1>
        </div>
        <button
          type="button"
          disabled={!canManage}
          onClick={() => {
            setEditing(null);
            setForm({ full_name: "", designation: "", organization: "", specialization: "", email: "", editorial_role: "Contributor / Author", status: "Active" });
            setShowForm(true);
          }}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-45"
        >
          + Add Member
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <input
          type="search"
          placeholder="Search directory..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4 w-full max-w-sm rounded-xl border border-slate-300 px-4 py-2 text-sm"
        />

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#10283f]">{m.full_name}</p>
                    <p className="font-mono text-xs text-slate-400">{m.ref_code} · {m.email || "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{m.organization || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{m.editorial_role || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">{m.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={!canManage}
                      onClick={() => {
                        setEditing(m);
                        setForm({
                          full_name: m.full_name,
                          designation: m.designation || "",
                          organization: m.organization || "",
                          specialization: m.specialization || "",
                          email: m.email || "",
                          editorial_role: m.editorial_role || "",
                          status: m.status,
                        });
                        setShowForm(true);
                      }}
                      className="text-xs font-semibold text-[#087f83] disabled:opacity-45"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">{editing ? "Edit Member" : "Add Directory Member"}</h3>
            <form onSubmit={handleSave} className="mt-4 space-y-3">
              <input required placeholder="Full Name *" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Organization" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Editorial Role" value={form.editorial_role} onChange={(e) => setForm({ ...form, editorial_role: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </Select>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">Cancel</button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
