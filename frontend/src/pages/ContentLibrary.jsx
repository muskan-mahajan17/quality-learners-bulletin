import { useEffect, useState } from "react";
import {
  assignArticleToBulletin,
  createContentRecord,
  getArticles,
  getBulletins,
  getContentLibrary,
  reviewContentRecord,
  updateContentRecord,
} from "../services/api";
import { hasRole } from "../utils/rbac";
import LinkInput from "../components/LinkInput";
import LinkText from "../components/LinkText";
import RichTextEditor from "../components/RichTextEditor";
import SafeHtml from "../components/SafeHtml";
import Select from "../components/Select";
import { stripHtmlText } from "../utils/htmlFormat";

const contentTypes = [
  "About This Issue",
  "Executive Summary",
  "Purpose & Scope",
  "Key Themes & Findings",
  "Editor's Note",
  "Editor's Note & Theme of the Month",
  "Cross-Case Regulatory Synthesis",
  "Member Contributions",
  "Practical Implications and Recommendations",
  "Practical Recommendations",
  "Upcoming Events",
  "Awards & Recognition",
  "Community Achievements",
  "Announcements",
  "Editorial Team & Contributors",
  "Appendix A — Case Reference Index",
  "Appendix B — Consolidated References",
  "Appendix C — Editorial and Publication Team",
  "References and Appendices",
];

export default function ContentLibrary({ role }) {
  const canCreate = hasRole(role, "Editorial Coordinator", "Section Editor", "Editor-in-Chief");
  const canReview = hasRole(role, "Section Editor", "Editor-in-Chief");
  const canAssign = hasRole(role, "Editorial Coordinator", "Section Editor", "Editor-in-Chief", "Graphics & Design Editor");

  const [tab, setTab] = useState("accepted");
  const [acceptedArticles, setAcceptedArticles] = useState([]);
  const [structuredRecords, setStructuredRecords] = useState([]);
  const [bulletins, setBulletins] = useState([]);
  const [assignModal, setAssignModal] = useState(null);
  const [assignForm, setAssignForm] = useState({ bulletin_id: "", section_type: "Featured Articles" });
  const [showCreate, setShowCreate] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [viewRecord, setViewRecord] = useState(null);
  const [form, setForm] = useState({ bulletin_id: "", content_type: contentTypes[0], title: "", source_info: "", body: "" });
  const [toast, setToast] = useState("");

  const loadData = async () => {
    try {
      const [aRes, cRes, bRes] = await Promise.all([getArticles(), getContentLibrary(), getBulletins()]);
      setAcceptedArticles(
        (aRes.articles || []).filter((a) => ["Accepted", "Assigned to Bulletin", "Published"].includes(a.status))
      );
      setStructuredRecords(cRes.records || []);
      setBulletins((bRes.bulletins || []).filter((b) => !["Published", "Archived"].includes(b.status)));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await assignArticleToBulletin(assignModal.id, assignForm);
      setToast(res.message);
      setAssignModal(null);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const openCreateModal = () => {
    setEditingRecordId(null);
    setForm({ bulletin_id: "", content_type: contentTypes[0], title: "", source_info: "", body: "" });
    setShowCreate(true);
  };

  const openEditRecordModal = (rec) => {
    setEditingRecordId(rec.id);
    setForm({
      bulletin_id: rec.bulletin_id ? String(rec.bulletin_id) : "",
      content_type: rec.content_type || contentTypes[0],
      title: rec.title || "",
      source_info: rec.source_info || "",
      body: rec.body || "",
    });
    setViewRecord(null);
    setShowCreate(true);
  };

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    const bodyText = stripHtmlText(form.body);
    if (!form.title.trim() || !form.source_info.trim() || !bodyText.trim()) {
      alert("Title, Source / Reference Information, and Content Body are required.");
      return;
    }
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        source_info: form.source_info.trim(),
        body: form.body.trim(),
      };
      const res = editingRecordId
        ? await updateContentRecord(editingRecordId, payload)
        : await createContentRecord(payload);
      setToast(res.message);
      setShowCreate(false);
      setEditingRecordId(null);
      setForm({ bulletin_id: "", content_type: contentTypes[0], title: "", source_info: "", body: "" });
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReviewRecord = async (id) => {
    try {
      const res = await reviewContentRecord(id);
      setToast(res.message);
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
            Approved Content Repository
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Content Library</h1>
          <p className="mt-1 text-sm text-slate-500">
            Assign accepted article versions to bulletin issues and manage structured editorial records.
          </p>
        </div>

        <button
          type="button"
          disabled={!canCreate}
          onClick={openCreateModal}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-45"
        >
          + New Structured Record
        </button>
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
          onClick={() => setTab("accepted")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === "accepted" ? "bg-[#087f83] text-white" : "border border-slate-200 bg-white text-slate-700"}`}
        >
          Accepted Articles ({acceptedArticles.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("structured")}
          className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === "structured" ? "bg-[#087f83] text-white" : "border border-slate-200 bg-white text-slate-700"}`}
        >
          Structured Records ({structuredRecords.length})
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {tab === "accepted" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Article</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Bulletin</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assignment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {acceptedArticles.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#10283f]">{a.title}</p>
                      <p className="font-mono text-xs text-slate-400">{a.ref_code}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{a.author_name}</td>
                    <td className="px-4 py-3 text-slate-600">{a.bulletin_ref || "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs">v{a.accepted_version || a.current_version || 1}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">{a.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={!canAssign || a.status === "Published"}
                        onClick={() => {
                          setAssignModal(a);
                          setAssignForm({
                            bulletin_id: bulletins[0]?.id ? String(bulletins[0].id) : "",
                            section_type: a.category === "Member Contribution" ? "Member Contributions" : "Featured Articles",
                          });
                        }}
                        className="rounded-lg bg-[#087f83] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-45"
                      >
                        Assign to Bulletin
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Bulletin</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {structuredRecords.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#10283f]">{r.title}</p>
                      <p className="font-mono text-xs text-slate-400">{r.ref_code}</p>
                      {r.source_info && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          <LinkText text={r.source_info} />
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{r.content_type}</td>
                    <td className="px-4 py-3 text-slate-600">{r.bulletin_ref || "Unlinked"}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">{r.status}</span>
                    </td>
                    <td className="px-4 py-3 space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setViewRecord(r)}
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#087f83]"
                      >
                        View
                      </button>
                      {canCreate && (
                        <button
                          type="button"
                          onClick={() => openEditRecordModal(r)}
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-[#087f83] hover:bg-teal-50"
                        >
                          Edit
                        </button>
                      )}
                      {r.status !== "Reviewed" && (
                        <button
                          type="button"
                          disabled={!canReview}
                          onClick={() => handleReviewRecord(r.id)}
                          className="rounded-lg bg-[#087f83] px-3 py-1 text-xs font-semibold text-white disabled:opacity-45"
                        >
                          Mark Reviewed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">Assign {assignModal.ref_code} to Bulletin</h3>
            <form onSubmit={handleAssignSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Target Bulletin *</label>
                <Select
                  required
                  value={assignForm.bulletin_id}
                  onChange={(e) => setAssignForm({ ...assignForm, bulletin_id: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Select active bulletin</option>
                  {bulletins.map((b) => (
                    <option key={b.id} value={b.id}>{b.ref_code || `BLQ-${b.id}`} · {b.theme}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Target Section</label>
                <Select
                  value={assignForm.section_type}
                  onChange={(e) => setAssignForm({ ...assignForm, section_type: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Featured Articles">Featured Articles</option>
                  <option value="Member Contributions">Member Contributions</option>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAssignModal(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Assign Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Structured Record Modal */}
      {viewRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#087f83]">
                  {viewRecord.ref_code} · {viewRecord.content_type} · v{viewRecord.version_number || 1}
                </p>
                <h3 className="text-xl font-bold text-[#10283f]">{viewRecord.title}</h3>
                {viewRecord.source_info && (
                  <p className="mt-1 text-xs text-slate-500">
                    Source: <LinkText text={viewRecord.source_info} />
                  </p>
                )}
              </div>
              <button type="button" onClick={() => setViewRecord(null)} className="text-2xl text-slate-400">×</button>
            </div>
            <div className="mt-4 rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
              <SafeHtml html={viewRecord.body} />
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Structured Record Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-[#10283f]">
                {editingRecordId ? "Edit Structured Content Record" : "New Structured Content Record"}
              </h3>
              <button type="button" onClick={() => setShowCreate(false)} className="text-xl text-slate-400">×</button>
            </div>
            <form onSubmit={handleCreateRecord} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Linked Bulletin</label>
                <Select
                  value={form.bulletin_id}
                  onChange={(e) => setForm({ ...form, bulletin_id: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Link to bulletin (optional)</option>
                  {bulletins.map((b) => <option key={b.id} value={b.id}>{b.ref_code} · {b.theme}</option>)}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Content Type *</label>
                <Select
                  value={form.content_type}
                  onChange={(e) => setForm({ ...form, content_type: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {contentTypes.map((ct) => <option key={ct} value={ct}>{ct}</option>)}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Record Title *</label>
                <input
                  required
                  placeholder="Enter structured content title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Source / Reference Information *</label>
                <LinkInput
                  required
                  placeholder="e.g. BLQ-005 §1 or https://..."
                  value={form.source_info}
                  onChange={(e) => setForm({ ...form, source_info: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Content Body (Supports Headings, Lists, Tables, Quotes & Links) *</label>
                <RichTextEditor
                  key={editingRecordId || "new-content-record"}
                  value={form.body}
                  onChange={(nextHtml) => setForm((prev) => ({ ...prev, body: nextHtml }))}
                  placeholder="Write formatted structured content, tables, or references..."
                  minHeight="200px"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
