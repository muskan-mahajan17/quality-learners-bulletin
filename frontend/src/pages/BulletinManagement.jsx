import { useEffect, useMemo, useState } from "react";
import {
  createBulletin,
  duplicateBulletin,
  getBulletins,
  getStaffUsers,
  updateBulletin,
  updateBulletinStatus,
} from "../services/api";
import { hasRole } from "../utils/rbac";
import Select from "../components/Select";
import DateInput, { getTodayDateString } from "../components/DateInput";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function getCurrentYearAndMonth() {
  const now = new Date();
  return { currentYear: now.getFullYear(), currentMonthIdx: now.getMonth() };
}

const emptyForm = {
  ref_code: "",
  issue_number: "",
  bulletin_title: "",
  theme: "",
  pub_month: months[new Date().getMonth()],
  pub_year: String(new Date().getFullYear()),
  planned_date: "",
  submission_deadline: "",
  review_deadline: "",
  chief_name: "",
  editorial_team: "",
  cover_message: "",
  editorial_theme: "",
  description: "",
  revision_code: "R01",
  readership: "",
  editorial_method: "Learn • Un-Learn • Re-Learn™",
  disclaimer: "",
};

const statusOptions = [
  "All status",
  "Draft",
  "Open for Submissions",
  "Submissions Closed",
  "Content Under Review",
  "Under Assembly",
  "Under Final Review",
  "Approved",
  "Published",
  "Archived",
];

export default function BulletinManagement({ role }) {
  const canManage = hasRole(role, "Editorial Coordinator");
  const [bulletins, setBulletins] = useState([]);
  const [chiefNames, setChiefNames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All status");
  const [selected, setSelected] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const loadBulletins = async () => {
    try {
      setLoading(true);
      const [res, staffRes] = await Promise.all([
        getBulletins(),
        getStaffUsers().catch(() => ({ users: [] })),
      ]);
      setBulletins(res.bulletins || []);
      const eics = (staffRes.users || [])
        .filter((u) => u.status === "Active" && hasRole(u, "Editor-in-Chief"))
        .map((u) => String(u.full_name || "").trim())
        .filter(Boolean);
      setChiefNames([...new Set(eics)]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBulletins();
  }, []);

  const filtered = useMemo(() => {
    return bulletins.filter((b) => {
      const matchesStatus = statusFilter === "All status" || b.status === statusFilter;
      const matchesSearch = `${b.ref_code || ""} ${b.bulletin_title} ${b.theme || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [bulletins, search, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (b) => {
    const { currentYear, currentMonthIdx } = getCurrentYearAndMonth();
    const safeYear = Math.max(currentYear, Number(b.pub_year) || currentYear);
    const rawMonthIdx = months.indexOf(b.pub_month);
    const safeMonth =
      safeYear === currentYear && (rawMonthIdx === -1 || rawMonthIdx < currentMonthIdx)
        ? months[currentMonthIdx]
        : b.pub_month || months[currentMonthIdx];

    setEditingId(b.id);
    setForm({
      ref_code: b.ref_code || "",
      issue_number: b.issue_number || "",
      bulletin_title: b.bulletin_title || "",
      theme: b.theme || "",
      pub_month: safeMonth,
      pub_year: String(safeYear),
      planned_date: b.planned_date ? String(b.planned_date).slice(0, 10) : "",
      submission_deadline: b.submission_deadline ? String(b.submission_deadline).slice(0, 10) : "",
      review_deadline: b.review_deadline ? String(b.review_deadline).slice(0, 10) : "",
      chief_name: b.chief_name || "Udaykumar K Rakibe",
      editorial_team: b.editorial_team || "",
      cover_message: b.cover_message || "",
      editorial_theme: b.editorial_theme || "",
      description: b.description || "",
      revision_code: b.revision_code || "R01",
      readership: b.readership || "",
      editorial_method: b.editorial_method || "Learn • Un-Learn • Re-Learn™",
      disclaimer: b.disclaimer || "",
    });
    setError("");
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        const res = await updateBulletin(editingId, form);
        setToast(res.message);
        if (selected?.id === editingId) setSelected(res.bulletin);
      } else {
        const res = await createBulletin(form);
        setToast(res.message);
      }
      setShowModal(false);
      await loadBulletins();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const res = await updateBulletinStatus(id, nextStatus);
      setToast(res.message);
      if (selected?.id === id) setSelected(res.bulletin);
      await loadBulletins();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await duplicateBulletin(id);
      setToast(res.message);
      await loadBulletins();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Issue Setup & Milestones
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Bulletin Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create bulletin editions, set themes & chronological deadlines, and open/close submissions.
          </p>
        </div>

        <button
          type="button"
          disabled={!canManage}
          title={canManage ? "Create new bulletin" : "Only Editorial Coordinator can create bulletins"}
          onClick={openCreate}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#06686b] disabled:cursor-not-allowed disabled:opacity-45"
        >
          + New Bulletin
        </button>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            type="search"
            placeholder="Search reference, title or theme..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[220px] rounded-xl border border-slate-300 px-4 py-2 text-sm outline-none"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading bulletins...</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">No bulletins found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Bulletin</th>
                  <th className="px-4 py-3">Theme</th>
                  <th className="px-4 py-3">Submissions Due</th>
                  <th className="px-4 py-3">Planned Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setSelected(b)}
                        className="text-left font-bold text-[#087f83] hover:underline"
                      >
                        {b.bulletin_title}
                      </button>
                      <p className="font-mono text-xs text-slate-400">{b.ref_code || `BLQ-${b.id}`}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{b.theme || "—"}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {b.submission_deadline ? String(b.submission_deadline).slice(0, 10) : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {b.planned_date ? String(b.planned_date).slice(0, 10) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelected(b)}
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#087f83]"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bulletin Detail Drawer / Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#087f83]">{selected.ref_code || `BLQ-${selected.id}`}</p>
                <h2 className="text-xl font-bold text-[#10283f]">{selected.bulletin_title}</h2>
                <p className="text-sm text-slate-500">{selected.theme}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl text-slate-400">×</button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800">
                Status: {selected.status}
              </span>
              {!["Published", "Archived"].includes(selected.status) && (
                <button
                  type="button"
                  disabled={!canManage}
                  onClick={() => openEdit(selected)}
                  className="rounded-xl bg-[#087f83] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-45"
                >
                  Edit Bulletin
                </button>
              )}
              <button
                type="button"
                disabled={!canManage}
                onClick={() => handleDuplicate(selected.id)}
                className="rounded-xl border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-45"
              >
                Duplicate Issue
              </button>
              {["Draft", "Submissions Closed"].includes(selected.status) && (
                <button
                  type="button"
                  disabled={!canManage}
                  onClick={() => handleStatusChange(selected.id, "Open for Submissions")}
                  className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-45"
                >
                  Open Submissions
                </button>
              )}
              {selected.status === "Open for Submissions" && (
                <button
                  type="button"
                  disabled={!canManage}
                  onClick={() => handleStatusChange(selected.id, "Submissions Closed")}
                  className="rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-45"
                >
                  Close Submissions
                </button>
              )}
              {selected.status === "Submissions Closed" && (
                <button
                  type="button"
                  disabled={!canManage}
                  onClick={() => handleStatusChange(selected.id, "Content Under Review")}
                  className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-45"
                >
                  Start Content Review
                </button>
              )}
              {selected.status === "Content Under Review" && (
                <button
                  type="button"
                  disabled={!canManage}
                  onClick={() => handleStatusChange(selected.id, "Under Assembly")}
                  className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-45"
                >
                  Move to Assembly
                </button>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                ["Planned Publication", selected.planned_date ? String(selected.planned_date).slice(0, 10) : "—"],
                ["Submissions Due", selected.submission_deadline ? String(selected.submission_deadline).slice(0, 10) : "—"],
                ["Review Due", selected.review_deadline ? String(selected.review_deadline).slice(0, 10) : "—"],
                ["Editor-in-Chief", selected.chief_name || "Udaykumar K Rakibe"],
                ["Editorial Team", selected.editorial_team || "Unassigned"],
                ["Layout Stage", selected.layout_stage || "Under Assembly"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-slate-200 p-3">
                  <p className="text-[11px] text-slate-400">{k}</p>
                  <p className="mt-0.5 text-xs font-bold text-[#10283f]">{v}</p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-bold text-[#10283f]">Issue History</h3>
              <ul className="mt-2 space-y-2 border-l-2 border-teal-200 pl-4">
                {(selected.history || []).slice().reverse().map((h, i) => (
                  <li key={i} className="text-xs">
                    <span className="font-bold text-[#10283f]">{h.message}</span>
                    <span className="ml-2 text-slate-400">
                      {h.by} · {h.at ? new Date(h.at).toLocaleDateString() : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-xl font-bold text-[#10283f]">
                {editingId ? "Edit Bulletin" : "Create Bulletin"}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-2xl text-slate-400">×</button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Bulletin Reference</label>
                  <input
                    value={form.ref_code}
                    onChange={(e) => setForm({ ...form, ref_code: e.target.value })}
                    placeholder="Auto-generated if blank"
                    disabled={!!editingId}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Issue Number</label>
                  <input
                    type="number"
                    value={form.issue_number}
                    onChange={(e) => setForm({ ...form, issue_number: e.target.value })}
                    placeholder="Auto-incremented if blank"
                    disabled={!!editingId}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Bulletin Title *</label>
                  <input
                    value={form.bulletin_title}
                    onChange={(e) => setForm({ ...form, bulletin_title: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Issue Theme *</label>
                  <input
                    value={form.theme}
                    onChange={(e) => setForm({ ...form, theme: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Publication Month *</label>
                  <Select
                    value={form.pub_month}
                    onChange={(e) => setForm({ ...form, pub_month: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    {(() => {
                      const { currentYear, currentMonthIdx } = getCurrentYearAndMonth();
                      const selectedYear = Number(form.pub_year) || currentYear;
                      const allowedMonths =
                        selectedYear <= currentYear ? months.slice(currentMonthIdx) : months;
                      return allowedMonths.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ));
                    })()}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Publication Year *</label>
                  <Select
                    value={String(form.pub_year || getCurrentYearAndMonth().currentYear)}
                    onChange={(e) => {
                      const { currentYear, currentMonthIdx } = getCurrentYearAndMonth();
                      const nextYear = Number(e.target.value);
                      const currMonthPos = months.indexOf(form.pub_month);
                      const nextMonth =
                        nextYear === currentYear && currMonthPos < currentMonthIdx
                          ? months[currentMonthIdx]
                          : form.pub_month;
                      setForm({ ...form, pub_year: e.target.value, pub_month: nextMonth });
                    }}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    {(() => {
                      const { currentYear } = getCurrentYearAndMonth();
                      return Array.from({ length: 11 }, (_, idx) => String(currentYear + idx)).map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ));
                    })()}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Submission Deadline *</label>
                  <DateInput
                    value={form.submission_deadline}
                    min={getTodayDateString()}
                    onChange={(e) => setForm({ ...form, submission_deadline: e.target.value })}
                    placeholder="Select submission deadline"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Review Deadline *</label>
                  <DateInput
                    value={form.review_deadline}
                    min={
                      form.submission_deadline && form.submission_deadline > getTodayDateString()
                        ? form.submission_deadline
                        : getTodayDateString()
                    }
                    onChange={(e) => setForm({ ...form, review_deadline: e.target.value })}
                    placeholder="Select review deadline"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Planned Publication *</label>
                  <DateInput
                    value={form.planned_date}
                    min={
                      form.review_deadline && form.review_deadline > getTodayDateString()
                        ? form.review_deadline
                        : form.submission_deadline && form.submission_deadline > getTodayDateString()
                          ? form.submission_deadline
                          : getTodayDateString()
                    }
                    onChange={(e) => setForm({ ...form, planned_date: e.target.value })}
                    placeholder="Select planned publication date"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Editor-in-Chief *</label>
                  <Select
                    value={form.chief_name}
                    onChange={(e) => setForm({ ...form, chief_name: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    <option value="">
                      {chiefNames.length === 0 ? "No Editor-in-Chief users found" : "Select Editor-in-Chief"}
                    </option>
                    {(() => {
                      const opts =
                        editingId && form.chief_name && !chiefNames.includes(form.chief_name)
                          ? [...chiefNames, form.chief_name]
                          : chiefNames;
                      return opts.map((fullName) => (
                        <option key={fullName} value={fullName}>
                          {fullName}
                        </option>
                      ));
                    })()}
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Cover Tagline / Subtitle</label>
                  <input
                    value={form.editorial_theme}
                    onChange={(e) => setForm({ ...form, editorial_theme: e.target.value })}
                    placeholder="e.g. Advancing Pharmaceutical Excellence Through Shared Learning"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Cover Message</label>
                  <input
                    value={form.cover_message}
                    onChange={(e) => setForm({ ...form, cover_message: e.target.value })}
                    placeholder="Enter cover message (optional)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Revision Code</label>
                  <input
                    value={form.revision_code}
                    onChange={(e) => setForm({ ...form, revision_code: e.target.value })}
                    placeholder="e.g. R01, R02"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Editorial Method</label>
                  <input
                    value={form.editorial_method}
                    onChange={(e) => setForm({ ...form, editorial_method: e.target.value })}
                    placeholder="e.g. Learn • Un-Learn • Re-Learn™"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Readership</label>
                  <input
                    value={form.readership}
                    onChange={(e) => setForm({ ...form, readership: e.target.value })}
                    placeholder="e.g. Quality, manufacturing, laboratory, regulatory, engineering and leadership professionals"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">About This Issue / Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Overview of this issue's evidence base, featured articles, sessions, and regulatory updates..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Regulatory Disclaimer</label>
                  <textarea
                    rows={2}
                    value={form.disclaimer}
                    onChange={(e) => setForm({ ...form, disclaimer: e.target.value })}
                    placeholder="Educational disclaimer shown in About This Issue (optional)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-5 py-2 text-sm font-semibold text-white">
                  {editingId ? "Save Changes" : "Create Bulletin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
