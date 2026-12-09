import { useEffect, useState } from "react";
import {
  addArticleComment,
  getArticles,
  resolveArticleComment,
  transitionArticle,
} from "../services/api";
import ESignModal from "../components/ESignModal";
import LinkText from "../components/LinkText";
import SafeHtml from "../components/SafeHtml";
import { hasRole } from "../utils/rbac";

const CHECK_LABELS = [
  "Formatting checked",
  "Technical accuracy assessed",
  "References checked",
  "Sources verified",
  "Conflict of interest checked",
];

export default function EditorInChiefApproval({ role }) {
  const isChief = hasRole(role, "Editor-in-Chief");
  const [allArticles, setAllArticles] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [esignModal, setEsignModal] = useState(null);
  const [esignBusy, setEsignBusy] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [toast, setToast] = useState("");

  const loadArticles = async () => {
    try {
      const res = await getArticles();
      const list = res.articles || [];
      setAllArticles(list);
      const pending = list.filter((a) => a.status === "Awaiting Editor-in-Chief Decision");
      if (pending.length && !pending.some((a) => a.id === selectedId)) {
        setSelectedId(pending[0].id);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const queue = allArticles.filter((a) => a.status === "Awaiting Editor-in-Chief Decision");
  const current = queue.find((a) => a.id === selectedId) || queue[0] || null;

  const stats = {
    pending: queue.length,
    revision: allArticles.filter((a) => a.status === "Revision Requested").length,
    accepted: allArticles.filter((a) => ["Accepted", "Assigned to Bulletin", "Published"].includes(a.status)).length,
    rejectedDeferred: allArticles.filter((a) => ["Rejected", "Deferred"].includes(a.status)).length,
  };

  const handleResolve = async (commentId) => {
    try {
      await resolveArticleComment(current.id, commentId);
      setToast("Editorial comment resolved.");
      await loadArticles();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await addArticleComment(current.id, { section_name: "Editor-in-Chief Review", comment_text: commentText });
      setCommentText("");
      setToast("Comment recorded.");
      await loadArticles();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDecision = async ({ esign_password, signature_meaning, remarks }) => {
    setEsignBusy(true);
    try {
      const res = await transitionArticle(current.id, {
        action: "eic_decision",
        target_status: esignModal.targetStatus,
        remarks,
        esign_password,
        signature_meaning,
      });
      setToast(`${res.message} (Hash: ${res.esign?.signatureHash?.slice(0, 12)}...)`);
      setEsignModal(null);
      await loadArticles();
    } finally {
      setEsignBusy(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
          Final Editorial Acceptance
        </p>
        <h1 className="text-3xl font-bold text-[#10283f]">Editor-in-Chief Approval</h1>
        <p className="mt-1 text-sm text-slate-500">
          Inspect fact-checked submissions, resolve comments, and e-sign acceptance or editorial decisions.
        </p>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          ["Pending acceptance", stats.pending],
          ["Awaiting revision", stats.revision],
          ["Accepted", stats.accepted],
          ["Rejected / deferred", stats.rejectedDeferred],
        ].map(([label, val]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-[#10283f]">{val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[270px_minmax(0,1fr)_320px]">
        {/* Queue */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-bold text-[#10283f]">Approval Queue ({queue.length})</h2>
          {queue.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No submissions awaiting EIC decision.</p>
          ) : (
            <div className="space-y-2">
              {queue.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedId(a.id)}
                  className={`w-full rounded-xl border p-3 text-left ${
                    current?.id === a.id ? "border-[#087f83] bg-teal-50/70" : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <p className="text-xs font-bold text-[#10283f]">{a.title}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">{a.ref_code} · v{a.current_version || 1}</p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Manuscript */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {!current ? (
            <p className="py-16 text-center text-sm text-slate-400">Select an article awaiting decision.</p>
          ) : (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-4">
                <span className="font-mono text-xs font-bold text-[#087f83]">{current.ref_code}</span>
                <h2 className="mt-1 text-2xl font-bold text-[#10283f]">{current.title}</h2>
                <p className="text-xs text-slate-500">
                  {current.author_name} · {current.category} · Version {current.current_version || 1}
                </p>
              </div>
              <div className="rounded-xl border-l-4 border-[#087f83] bg-slate-50 p-4 text-sm">
                <p className="text-xs font-bold uppercase text-slate-500">Abstract</p>
                <p className="mt-1 text-slate-700"><LinkText text={current.abstract} /></p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-700">
                <SafeHtml html={current.content} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">References</p>
                <p className="mt-1 whitespace-pre-wrap text-xs text-slate-600"><LinkText text={current.reference_list} /></p>
              </div>
            </div>
          )}
        </section>

        {/* EIC Controls */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          {!current ? (
            <p className="py-10 text-center text-xs text-slate-400">No active article selected.</p>
          ) : (
            <>
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-slate-500">All 5 Verification Checks</h3>
                <div className="space-y-1.5">
                  {CHECK_LABELS.map((label, idx) => {
                    const done = !!current.review_checks?.values?.[idx];
                    return (
                      <div key={label} className="flex items-center justify-between text-xs">
                        <span>{label}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${done ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                          {done ? "Complete" : "Incomplete"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={!isChief}
                  onClick={() =>
                    setEsignModal({
                      targetStatus: "Accepted",
                      title: "E-Sign & Accept for Publication",
                      meaning: `Editor-in-Chief accepted ${current.ref_code} for publication`,
                      requireRemarks: false,
                    })
                  }
                  className="w-full rounded-xl bg-[#087f83] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                >
                  ✓ Accept for Publication (E-Sign)
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!isChief}
                    onClick={() =>
                      setEsignModal({
                        targetStatus: "Revision Requested",
                        title: "Request Revision (E-Sign)",
                        meaning: `Editor-in-Chief requested revision for ${current.ref_code}`,
                        requireRemarks: true,
                      })
                    }
                    className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 disabled:opacity-45"
                  >
                    Request Revision
                  </button>
                  <button
                    type="button"
                    disabled={!isChief}
                    onClick={() =>
                      setEsignModal({
                        targetStatus: "Under Technical Review",
                        title: "Request Further Review (E-Sign)",
                        meaning: `Returned ${current.ref_code} for further technical review`,
                        requireRemarks: true,
                      })
                    }
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-45"
                  >
                    Further Review
                  </button>
                  <button
                    type="button"
                    disabled={!isChief}
                    onClick={() =>
                      setEsignModal({
                        targetStatus: "Deferred",
                        title: "Defer Article (E-Sign)",
                        meaning: `Deferred ${current.ref_code} to a future bulletin`,
                        requireRemarks: true,
                      })
                    }
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-45"
                  >
                    Defer
                  </button>
                  <button
                    type="button"
                    disabled={!isChief}
                    onClick={() =>
                      setEsignModal({
                        targetStatus: "Rejected",
                        title: "Reject Article (E-Sign)",
                        meaning: `Rejected ${current.ref_code}`,
                        requireRemarks: true,
                      })
                    }
                    className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-45"
                  >
                    Reject
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <h3 className="mb-2 text-xs font-bold uppercase text-slate-500">Comments</h3>
                <form onSubmit={handleAddComment} className="mb-2 flex gap-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add editorial note..."
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button type="submit" disabled={!isChief} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-white">
                    Add
                  </button>
                </form>
                <div className="max-h-40 space-y-2 overflow-y-auto">
                  {(current.comments || []).map((c) => (
                    <div key={c.id} className="rounded-lg border border-slate-200 p-2 text-xs">
                      <div className="flex justify-between">
                        <span className="font-bold">{c.section_name}</span>
                        {!c.is_resolved && isChief ? (
                          <button type="button" onClick={() => handleResolve(c.id)} className="text-[#087f83] font-bold">
                            Resolve
                          </button>
                        ) : (
                          <span className="text-emerald-700 font-bold">{c.is_resolved ? "Resolved" : "Open"}</span>
                        )}
                      </div>
                      <p className="mt-1 text-slate-600">{c.comment_text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      <ESignModal
        isOpen={!!esignModal}
        onClose={() => setEsignModal(null)}
        onConfirm={handleDecision}
        loading={esignBusy}
        actionTitle={esignModal?.title || "Editor-in-Chief Decision"}
        defaultMeaning={esignModal?.meaning || ""}
        requireRemarks={!!esignModal?.requireRemarks}
      />
    </div>
  );
}
