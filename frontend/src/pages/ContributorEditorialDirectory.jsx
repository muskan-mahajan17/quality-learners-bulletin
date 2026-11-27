
import React, { useMemo, useState } from "react";

const editorialRoles = [
  "System Administrator",
  "Contributor / Author",
  "Editorial Coordinator",
  "Section Editor",
  "Technical Reviewer",
  "Fact Checker",
  "Editor-in-Chief · Uday Sir",
  "Graphics & Design Editor",
  "Final Publication Approver",
  "Reader",
];

const initialMembers = [
  { id: "MEM-002", name: "Udaykumar K Rakibe", organization: "—", role: "Editor-in-Chief", articles: 0, status: "Active" },
  { id: "MEM-004", name: "Rajendra N. Dadhich", organization: "—", role: "—", articles: 1, status: "Active" },
  { id: "MEM-003", name: "Pankaj Kumar Srivastava", organization: "—", role: "—", articles: 1, status: "Active" },
  { id: "MEM-010", name: "Mr Amit Guru", organization: "—", role: "—", articles: 0, status: "Active" },
  { id: "MEM-007", name: "Hari Vayas Bansal", organization: "—", role: "—", articles: 1, status: "Active" },
  { id: "MEM-008", name: "Dr Subhash Pande", organization: "—", role: "—", articles: 0, status: "Active" },
  { id: "MEM-005", name: "Dr Sanjit Singh Lamba", organization: "Trillyum Consulting", role: "—", articles: 1, status: "Active" },
  { id: "MEM-009", name: "Dr Govind Shankar Pande", organization: "—", role: "—", articles: 0, status: "Active" },
  { id: "MEM-006", name: "Dr Ashok Omray", organization: "—", role: "—", articles: 1, status: "Active" },
  { id: "MEM-001", name: "Demo Contributor", organization: "—", role: "—", articles: 9, status: "Active", sample: true },
];

export default function ContributorEditorialDirectory() {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [showForm, setShowForm] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    organization: "",
    role: "",
  });

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        member.name,
        member.id,
        member.organization,
        member.role,
      ].some((value) => value.toLowerCase().includes(searchText));

      const matchesStatus =
        statusFilter === "All statuses" ||
        member.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const handleAddContributor = (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setMessage("Please enter contributor name.");
      return;
    }

    const duplicate = members.some(
      (member) =>
        member.name.toLowerCase() === form.name.trim().toLowerCase()
    );

    if (duplicate) {
      setMessage("This contributor already exists.");
      return;
    }

    const nextNumber =
      Math.max(
        10,
        ...members.map((member) =>
          Number(member.id.replace("MEM-", "")) || 0
        )
      ) + 1;

    const newMember = {
      id: `MEM-${String(nextNumber).padStart(3, "0")}`,
      name: form.name.trim(),
      organization: form.organization.trim() || "—",
      role: form.role || "—",
      articles: 0,
      status: "Active",
    };

    setMembers((previous) => [...previous, newMember]);
    setForm({ name: "", organization: "", role: "" });
    setShowForm(false);
    setMessage("New contributor added successfully.");
  };

  const toggleStatus = (id) => {
    setMembers((previous) =>
      previous.map((member) =>
        member.id === id
          ? {
              ...member,
              status: member.status === "Active" ? "Inactive" : "Active",
            }
          : member
      )
    );

    setSelectedMember(null);
    setMessage("Contributor status updated successfully.");
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page heading */}
        
{/* Page heading */}
<div className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#102f46] via-[#164b60] to-[#087e83] px-6 py-7 text-white shadow-lg md:px-8">
  <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
        Workspace / Administration
      </p>

      <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
        Contributor & Editorial Directory
      </h1>

      <p className="mt-2 text-sm text-slate-200">
        Manage contributor identities and responsibilities.
      </p>
    </div>

    <button
      onClick={() => {
        setMessage("");
        setShowForm(true);
      }}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#102f46] shadow-md transition hover:bg-teal-50"
    >
      <span className="text-lg">+</span>
      New contributor
    </button>
  </div>
</div>


        {/* Message */}
        {message && (
          <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
            {message}
            <button
              onClick={() => setMessage("")}
              className="ml-4 text-lg font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* Directory table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Filters */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Contributor Directory
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage registered contributors and editorial responsibilities.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  ⌕
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search contributors..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-50 sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-teal-500"
              >
                <option>All statuses</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4">Contributor</th>
                  <th className="px-5 py-4">Organization</th>
                  <th className="px-5 py-4">Editorial role</th>
                  <th className="px-5 py-4">Articles</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-800">
                          {member.name.charAt(0)}
                        </div>

                        <div>
                          <p className="font-bold text-slate-800">
                            {member.name}
                            {member.sample && (
                              <span className="ml-2 rounded bg-amber-50 px-2 py-1 text-[9px] font-bold tracking-wide text-amber-700">
                                SAMPLE DATA
                              </span>
                            )}
                          </p>
                          <p className="mt-1 text-xs font-medium text-slate-400">
                            {member.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {member.organization}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {member.role}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold tabular-nums text-slate-700">
                      {member.articles}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                          member.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            member.status === "Active"
                              ? "bg-emerald-500"
                              : "bg-slate-400"
                          }`}
                        />
                        {member.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedMember(member)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-teal-400 hover:text-teal-700"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredMembers.length === 0 && (
              <div className="p-12 text-center">
                <p className="font-semibold text-slate-700">
                  No contributors found
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Try changing your search or status filter.
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
            Showing {filteredMembers.length} of {members.length} contributors
          </div>
        </div>
      </div>

      {/* Add contributor modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleAddContributor}
            className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  New contributor
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add a contributor to the editorial directory.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <Field label="Contributor name">
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter full name"
                className="form-input"
              />
            </Field>

            <Field label="Organization">
              <input
                value={form.organization}
                onChange={(e) =>
                  setForm({ ...form, organization: e.target.value })
                }
                placeholder="Enter organization"
                className="form-input"
              />
            </Field>

            <Field label="Editorial role">
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value })
                }
                className="form-input bg-white"
              >
                <option value="">Select editorial role</option>
                {editorialRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#102f46] py-3 text-sm font-bold text-white transition hover:bg-teal-700"
              >
                Add contributor
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manage contributor modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Contributor profile
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedMember.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedMember(null)}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <Detail label="Contributor" value={selectedMember.name} />
              <Detail label="Organization" value={selectedMember.organization} />
              <Detail label="Editorial role" value={selectedMember.role} />
              <Detail label="Articles" value={selectedMember.articles} />
              <Detail label="Status" value={selectedMember.status} />
            </div>

            <button
              onClick={() => toggleStatus(selectedMember.id)}
              className="mt-6 w-full rounded-xl bg-[#102f46] py-3 text-sm font-bold text-white transition hover:bg-teal-700"
            >
              {selectedMember.status === "Active"
                ? "Deactivate contributor"
                : "Activate contributor"}
            </button>
          </div>
        </div>
      )}

      <style>{`
        .form-input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 12px 15px;
          font-size: 14px;
          color: #334155;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .form-input:focus {
          border-color: #0d9488;
          box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.09);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-right text-sm font-bold text-slate-800">
        {value}
      </span>
    </div>
  );
}
