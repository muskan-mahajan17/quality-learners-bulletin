import { useEffect, useMemo, useState } from "react";
import {
  addArticleComment,
  assignArticleReviewer,
  downloadAttachment,
  getArticles,
  getStaffUsers,
  resolveArticleComment,
  transitionArticle,
  updateArticleChecklist,
} from "../services/api";
import ESignModal from "../components/ESignModal";
import SafeHtml from "../components/SafeHtml";
import Select from "../components/Select";
import { getUserRoles, hasRole } from "../utils/rbac";

const CHECK_LABELS = [
  "Formatting checked",
  "Technical accuracy assessed",
  "References checked",
  "Sources verified",
  "Conflict of interest checked",
];

const ROLE_CHECK_INDEXES = {
  "Editorial Coordinator": [0, 4],
  "Section Editor": [0, 4],
  "Technical Reviewer": [1],
  "Fact Checker": [2, 3],
};

const STAGE_RULES = {
  Submitted: { roles: ["Editorial Coordinator", "Section Editor"], forwardLabel: "Start Screening" },
  Resubmitted: { roles: ["Editorial Coordinator", "Section Editor"], forwardLabel: "Screen Revised Article" },
  "Under Editorial Screening": { roles: ["Editorial Coordinator", "Section Editor"], forwardLabel: "Forward for Technical Review", backLabel: "Return to Submitted" },
  "Under Technical Review": { roles: ["Technical Reviewer"], forwardLabel: "Forward for Fact Checking", backLabel: "Return to Screening" },
  "Under Fact Checking": { roles: ["Fact Checker"], forwardLabel: "Forward to Editor-in-Chief", backLabel: "Return to Technical Review" },
  "Awaiting Editor-in-Chief Decision": { roles: ["Editor-in-Chief"], backLabel: "Return to Technical Review" },
};

const REVIEW_STAGES = Object.keys(STAGE_RULES);

export default function EditorialReviewDesk({ role }) {
  const [articles, setArticles] = useState([]);
  const [staff, setStaff] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const [showChecklistModal, setShowChecklistModal] = useState(false);
  const [checkValues, setCheckValues] = useState([false, false, false, false, false]);
  const [checkNotes, setCheckNotes] = useState("");

  const [showCommentModal, setShowCommentModal] = useState(false);
  const [commentForm, setCommentForm] = useState({ section_name: "Main article body", quoted_text: "", comment_text: "" });

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assigneeId, setAssigneeId] = useState("");

  const [esignModal, setEsignModal] = useState(null);
  const [esignBusy, setEsignBusy] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [aRes, sRes] = await Promise.all([getArticles(), getStaffUsers().catch(() => ({ users: [] }))]);
      const queue = (aRes.articles || []).filter((a) => REVIEW_STAGES.includes(a.status));
      setArticles(queue);
      setStaff((sRes.users || []).filter((u) => u.status === "Active"));
      if (queue.length && !queue.some((a) => a.id === selectedId)) {
        setSelectedId(queue[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredQueue = useMemo(() => {
    return articles.filter((a) => {
      const mStage = stageFilter === "All" || a.status === stageFilter;
      const mSearch = `${a.ref_code || ""} ${a.title} ${a.author_name || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return mStage && mSearch;
    });
  }, [articles, search, stageFilter]);

  const current = filteredQueue.find((a) => a.id === selectedId) || filteredQueue[0] || null;
  const rule = current ? STAGE_RULES[current.status] : null;
  const canActAtStage = !!(rule && rule.roles.some((r) => hasRole(role, r)));
  const allowedCheckIdxs = [...new Set(getUserRoles(role).flatMap((r) => ROLE_CHECK_INDEXES[r] || []))];

  const openChecklist = () => {
    if (!current) return;
    setCheckValues([...(current.review_checks?.values || [false, false, false, false, false])]);
    setCheckNotes("");
    setShowChecklistModal(true);
  };

  const saveChecklist = async (e) => {
    e.preventDefault();
    try {
      const res = await updateArticleChecklist(current.id, { values: checkValues, notes: checkNotes });
      setToast(res.message);
      setShowChecklistModal(false);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const saveComment = async (e) => {
    e.preventDefault();
    try {
      const res = await addArticleComment(current.id, commentForm);
      setToast(res.message);
      setCommentForm({ section_name: "Main article body", quoted_text: "", comment_text: "" });
      setShowCommentModal(false);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleResolveComment = async (commentId) => {
    try {
      await resolveArticleComment(current.id, commentId);
      setToast("Comment marked resolved.");
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      const res = await assignArticleReviewer(current.id, { reviewer_id: assigneeId });
      setToast(res.message);
      setShowAssignModal(false);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleTransitionConfirm = async ({ esign_password, signature_meaning, remarks }) => {
    setEsignBusy(true);
    try {
      const res = await transitionArticle(current.id, {
        action: esignModal.action,
        remarks,
        esign_password,
        signature_meaning,
      });
      setToast(`${res.message} (Hash: ${res.esign?.signatureHash?.slice(0, 12)}...)`);
      setEsignModal(null);
      await loadData();
    } finally {
      setEsignBusy(false);
    }
  };

  const handleDownload = async (attId) => {
    try {
      const res = await downloadAttachment(attId);
      const a = document.createElement("a");
      a.href = res.attachment.file_data;
      a.download = res.attachment.file_name;
      a.click();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
          Multi-Stage Editorial Pipeline
        </p>
        <h1 className="text-3xl font-bold text-[#10283f]">Editorial Review Desk</h1>
        <p className="mt-1 text-sm text-slate-500">
          Screen submissions, complete role verification checks, record comments, and e-sign stage handoffs.
        </p>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <input
          type="search"
          placeholder="Search article ref, title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none"
        />
        <Select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none"
        >
          <option value="All">All Review Stages</option>
          {REVIEW_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
        </Select>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-400">Loading review queue...</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[270px_minmax(0,1fr)_320px]">
          {/* Queue */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-[#10283f]">
              Review Queue ({filteredQueue.length})
            </h2>
            <div className="max-h-[640px] space-y-2 overflow-y-auto">
              {filteredQueue.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">No submissions in queue.</p>
              ) : (
                filteredQueue.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      current?.id === item.id
                        ? "border-[#087f83] bg-teal-50/70"
                        : "border-slate-100 hover:bg-slate-50"
                    }`}
                  >
                    <p className="text-xs font-bold text-[#10283f]">{item.title}</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">{item.ref_code}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#087f83] border border-teal-200">
                      {item.status}
                    </span>
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Manuscript Reader */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {!current ? (
              <p className="py-16 text-center text-sm text-slate-400">Select a submission to inspect.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#087f83]">{current.ref_code}</span>
                    <h2 className="mt-1 text-2xl font-bold text-[#10283f]">{current.title}</h2>
                    <p className="text-xs text-slate-500">
                      {current.author_name} · {current.category} · Version {current.current_version || 1}
                    </p>
                  </div>
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                    {current.status}
                  </span>
                </div>

                {current.abstract && (
                  <div className="rounded-xl border-l-4 border-[#087f83] bg-slate-50 p-4 text-sm">
                    <p className="text-xs font-bold uppercase text-slate-500">Abstract</p>
                    <p className="mt-1 text-slate-700">{current.abstract}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Manuscript Body</p>
                  <div className="mt-1 rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-700">
                    <SafeHtml html={current.content} />
                  </div>
                </div>

                {current.reference_list && (
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500">References</p>
                    <p className="mt-1 whitespace-pre-wrap text-xs text-slate-600">{current.reference_list}</p>
                  </div>
                )}

                {current.coi_details && (
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500">Conflict of Interest</p>
                    <p className="mt-1 text-xs text-slate-600">{current.coi_details}</p>
                  </div>
                )}

                {(current.attachments || []).length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500">Attachments</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {current.attachments.map((att) => (
                        <button
                          key={att.id}
                          type="button"
                          onClick={() => handleDownload(att.id)}
                          className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-[#087f83]"
                        >
                          ⬇ {att.file_name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Review Controls */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {!current ? (
              <p className="py-10 text-center text-xs text-slate-400">Controls appear when an article is selected.</p>
            ) : (
              <>
                <div>
                  <h2 className="text-sm font-bold text-[#10283f]">Review Controls</h2>
                  <p className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Assigned: <strong>{current.assigned_reviewer_name || "Stage Queue"}</strong>
                  </p>
                  {!canActAtStage && (
                    <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                      Stage owned by: {rule?.roles.join(" / ")}. Your role ({role}) is view-only here.
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-bold uppercase text-slate-500">Verification Checklist</h3>
                  <div className="space-y-1.5">
                    {CHECK_LABELS.map((label, idx) => {
                      const done = !!current.review_checks?.values?.[idx];
                      return (
                        <div key={label} className="flex items-center justify-between text-xs">
                          <span className="text-slate-700">{label}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              done ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {done ? "Complete" : "Pending"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!canActAtStage || allowedCheckIdxs.length === 0}
                    title={canActAtStage ? "Update verification checklist" : `Requires ${rule?.roles.join(" / ")}`}
                    onClick={openChecklist}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Edit Checklist
                  </button>
                  <button
                    type="button"
                    disabled={!canActAtStage}
                    onClick={() => setShowCommentModal(true)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Add Comment
                  </button>
                  <button
                    type="button"
                    disabled={!canActAtStage}
                    onClick={() => setShowAssignModal(true)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Assign Reviewer
                  </button>
                </div>

                {/* E-Signed Transitions */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  {rule?.forwardLabel && (
                    <button
                      type="button"
                      disabled={!canActAtStage}
                      onClick={() =>
                        setEsignModal({
                          action: "forward",
                          title: `${rule.forwardLabel} (E-Sign)`,
                          meaning: `${rule.forwardLabel} for ${current.ref_code}`,
                          requireRemarks: false,
                        })
                      }
                      className="w-full rounded-xl bg-[#087f83] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#06686b] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      ✍ {rule.forwardLabel}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!canActAtStage}
                    onClick={() =>
                      setEsignModal({
                        action: "revision",
                        title: "Request Author Revision (E-Sign)",
                        meaning: `Requested manuscript revision for ${current.ref_code}`,
                        requireRemarks: true,
                      })
                    }
                    className="w-full rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Request Revision
                  </button>

                  {rule?.backLabel && (
                    <button
                      type="button"
                      disabled={!canActAtStage}
                      onClick={() =>
                        setEsignModal({
                          action: "back",
                          title: `${rule.backLabel} (E-Sign)`,
                          meaning: `Returned ${current.ref_code} to previous stage`,
                          requireRemarks: true,
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {rule.backLabel}
                    </button>
                  )}
                </div>

                {/* Comments */}
                <div className="border-t border-slate-100 pt-3">
                  <h3 className="mb-2 text-xs font-bold uppercase text-slate-500">
                    Comments ({(current.comments || []).length})
                  </h3>
                  <div className="max-h-48 space-y-2 overflow-y-auto">
                    {(current.comments || []).map((c) => (
                      <div key={c.id} className="rounded-lg border border-slate-200 p-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#10283f]">{c.section_name}</span>
                          {!c.is_resolved && canActAtStage ? (
                            <button
                              type="button"
                              onClick={() => handleResolveComment(c.id)}
                              className="text-[10px] font-bold text-[#087f83] hover:underline"
                            >
                              Resolve
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold text-emerald-700">
                              {c.is_resolved ? "Resolved" : "Open"}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-slate-600">{c.comment_text}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{c.author_name} · {c.author_role}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* Checklist Modal */}
      {showChecklistModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">Role Verification Checklist</h3>
            <form onSubmit={saveChecklist} className="mt-4 space-y-3">
              {allowedCheckIdxs.map((idx) => (
                <label key={idx} className="flex items-center gap-2.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={!!checkValues[idx]}
                    onChange={(e) => {
                      const next = [...checkValues];
                      next[idx] = e.target.checked;
                      setCheckValues(next);
                    }}
                  />
                  {CHECK_LABELS[idx]}
                </label>
              ))}
              <textarea
                rows={3}
                placeholder="Verification notes (optional)"
                value={checkNotes}
                onChange={(e) => setCheckNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowChecklistModal(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Save Checklist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Comment Modal */}
      {showCommentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">Add Anchored Editorial Comment</h3>
            <form onSubmit={saveComment} className="mt-4 space-y-3">
              <Select
                value={commentForm.section_name}
                onChange={(e) => setCommentForm({ ...commentForm, section_name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {["Title", "Author credits", "Abstract", "Main article body", "References", "Declarations"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
              <textarea
                rows={2}
                placeholder="Quoted text (optional)"
                value={commentForm.quoted_text}
                onChange={(e) => setCommentForm({ ...commentForm, quoted_text: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Editorial comment *"
                value={commentForm.comment_text}
                onChange={(e) => setCommentForm({ ...commentForm, comment_text: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowCommentModal(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Add Comment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Reviewer Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">Assign Reviewer</h3>
            <form onSubmit={handleAssign} className="mt-4 space-y-3">
              <Select
                required
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="">Choose staff reviewer</option>
                {staff.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.full_name} ({(u.roles && u.roles.join(", ")) || u.role})
                  </option>
                ))}
              </Select>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAssignModal(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ESignModal
        isOpen={!!esignModal}
        onClose={() => setEsignModal(null)}
        onConfirm={handleTransitionConfirm}
        loading={esignBusy}
        actionTitle={esignModal?.title || "Confirm Workflow Handoff"}
        defaultMeaning={esignModal?.meaning || ""}
        requireRemarks={!!esignModal?.requireRemarks}
      />
    </div>
  );
}
