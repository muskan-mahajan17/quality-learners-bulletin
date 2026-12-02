import { useEffect, useState } from "react";
import {
  addProofComment,
  finalBulletinDecision,
  getBulletins,
  getQualityChecks,
  resolveProofComment,
} from "../services/api";
import ESignModal from "../components/ESignModal";
import { hasRole } from "../utils/rbac";
import Select from "../components/Select";

export default function FinalBulletinApproval({ role, onNavigate }) {
  const isApprover = hasRole(role, "Final Publication Approver");
  const canResolve = hasRole(role, "Editorial Coordinator", "Graphics & Design Editor", "Final Publication Approver");

  const [bulletins, setBulletins] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [quality, setQuality] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [commentSection, setCommentSection] = useState("Complete proof");
  const [esignModal, setEsignModal] = useState(null);
  const [esignBusy, setEsignBusy] = useState(false);
  const [toast, setToast] = useState("");

  const loadData = async (targetId = selectedId) => {
    try {
      const bRes = await getBulletins();
      const active = (bRes.bulletins || []).filter((b) => !["Published", "Archived"].includes(b.status));
      setBulletins(active);
      const chosen = active.find((b) => String(b.id) === String(targetId)) || active[0];
      if (chosen) {
        setSelectedId(String(chosen.id));
        const qRes = await getQualityChecks(chosen.id);
        setQuality(qRes.quality);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const current = bulletins.find((b) => String(b.id) === String(selectedId));

  const handleStartReview = async () => {
    try {
      const res = await finalBulletinDecision(current.id, { action: "start_review" });
      setToast(res.message);
      await loadData(current.id);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await addProofComment(current.id, { section: commentSection, note: commentText });
      setCommentText("");
      setToast("Proof comment added.");
      await loadData(current.id);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleResolveComment = async (commentId) => {
    try {
      await resolveProofComment(current.id, commentId);
      setToast("Proof comment resolved.");
      await loadData(current.id);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleESignDecision = async ({ esign_password, signature_meaning, remarks }) => {
    setEsignBusy(true);
    try {
      const res = await finalBulletinDecision(current.id, {
        action: esignModal.action,
        remarks,
        esign_password,
        signature_meaning,
      });
      setToast(`${res.message} (Hash: ${res.esign?.signatureHash?.slice(0, 12)}...)`);
      setEsignModal(null);
      if (esignModal.action === "publish") {
        onNavigate?.("Published Editions");
      } else {
        await loadData(current.id);
      }
    } finally {
      setEsignBusy(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
          Release Authorization & Publishing
        </p>
        <h1 className="text-3xl font-bold text-[#10283f]">Final Bulletin Approval</h1>
        <p className="mt-1 text-sm text-slate-500">
          Inspect submitted proofs, verify quality checks, e-sign approval, and publish the immutable edition.
        </p>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              loadData(e.target.value);
            }}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
          >
            {bulletins.map((b) => (
              <option key={b.id} value={b.id}>{b.ref_code || `BLQ-${b.id}`} · {b.theme}</option>
            ))}
          </Select>

          {current && (
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
              {current.layout_stage || current.status}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.("Proofreading & Quality Check")}
          className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
        >
          Review Quality Checks
        </button>
      </div>

      {!current ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          No active bulletins pending final approval.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-[#10283f]">
                  {current.ref_code} · {current.theme}
                </h2>
                <p className="text-xs text-slate-500">
                  Proof Version {current.proof_version || 0} · {quality?.blockers.length ?? 0} blockers · {quality?.unacknowledgedWarnings.length ?? 0} unacknowledged warnings
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${current.design_confirmed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                {current.design_confirmed ? "Design Confirmed" : "Design Pending"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 border-y border-slate-100 py-4">
              {["Submitted for Review", "Resubmitted"].includes(current.layout_stage) && (
                <button
                  type="button"
                  disabled={!isApprover}
                  onClick={handleStartReview}
                  className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-bold text-white disabled:opacity-45"
                >
                  Start Issue Review
                </button>
              )}
              {["Submitted for Review", "Resubmitted", "Review in Progress"].includes(current.layout_stage) && (
                <button
                  type="button"
                  disabled={!isApprover}
                  onClick={() =>
                    setEsignModal({
                      action: "request_corrections",
                      title: "Request Proof Corrections (E-Sign)",
                      meaning: `Requested corrections on ${current.ref_code} proof`,
                      requireRemarks: true,
                    })
                  }
                  className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 disabled:opacity-45"
                >
                  Request Corrections
                </button>
              )}
              {current.layout_stage === "Review in Progress" && (
                <button
                  type="button"
                  disabled={!isApprover}
                  onClick={() =>
                    setEsignModal({
                      action: "approve",
                      title: "Approve Bulletin for Publishing (E-Sign)",
                      meaning: `Final Publication Approver approved ${current.ref_code} Proof v${current.proof_version}`,
                      requireRemarks: true,
                    })
                  }
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-45"
                >
                  ✍ Approve for Publishing
                </button>
              )}
              {current.layout_stage === "Approved for Publishing" && (
                <button
                  type="button"
                  disabled={!isApprover}
                  onClick={() =>
                    setEsignModal({
                      action: "publish",
                      title: "Publish Immutable Edition (E-Sign)",
                      meaning: `Published ${current.ref_code} to the digital archive`,
                      requireRemarks: false,
                    })
                  }
                  className="rounded-xl bg-[#087f83] px-5 py-2.5 text-xs font-bold text-white shadow disabled:opacity-45"
                >
                  ✍ Publish Edition Now
                </button>
              )}
            </div>

            <div>
              <h3 className="mb-3 text-sm font-bold text-[#10283f]">Section Inventory</h3>
              <div className="space-y-2">
                {(current.sections || []).map((sec) => (
                  <div key={sec.key} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-2.5 text-sm">
                    <div>
                      <p className="font-semibold text-[#10283f]">{sec.title}</p>
                      <p className="text-xs text-slate-400">
                        {(sec.items || []).map((x) => x.title).join(" · ") || (sec.text ? "Static text configured" : "Empty")}
                      </p>
                    </div>
                    <span className="font-bold text-[#087f83]">{(sec.items || []).length}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-[#10283f]">Proof Comments</h3>
              {isApprover && (
                <form onSubmit={handleAddComment} className="mb-3 space-y-2">
                  <Select
                    value={commentSection}
                    onChange={(e) => setCommentSection(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  >
                    <option value="Complete proof">Complete proof</option>
                    {(current.sections || []).map((s) => <option key={s.key} value={s.title}>{s.title}</option>)}
                  </Select>
                  <div className="flex gap-2">
                    <input
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add proof comment..."
                      className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <button type="submit" className="rounded-lg bg-[#087f83] px-3 py-1.5 text-xs font-semibold text-white">
                      Add
                    </button>
                  </div>
                </form>
              )}
              {(current.proof_comments || []).length === 0 ? (
                <p className="text-xs text-slate-400">No proof comments.</p>
              ) : (
                <div className="space-y-2">
                  {current.proof_comments.map((c) => (
                    <div key={c.id} className="rounded-lg border border-slate-200 p-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="font-bold">{c.section}</span>
                        {!c.resolved && canResolve ? (
                          <button type="button" onClick={() => handleResolveComment(c.id)} className="text-[#087f83] font-bold">
                            Resolve
                          </button>
                        ) : (
                          <span className="text-emerald-700 font-bold">{c.resolved ? "Resolved" : "Open"}</span>
                        )}
                      </div>
                      <p className="mt-1 text-slate-600">{c.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-[#10283f]">Approval History</h3>
              <ul className="space-y-2 border-l-2 border-teal-200 pl-4">
                {(current.history || []).slice().reverse().map((h, i) => (
                  <li key={i} className="text-xs">
                    <p className="font-bold text-[#10283f]">{h.message}</p>
                    <p className="text-[11px] text-slate-400">{h.by} · {h.at ? new Date(h.at).toLocaleString() : ""}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      <ESignModal
        isOpen={!!esignModal}
        onClose={() => setEsignModal(null)}
        onConfirm={handleESignDecision}
        loading={esignBusy}
        actionTitle={esignModal?.title}
        defaultMeaning={esignModal?.meaning}
        requireRemarks={!!esignModal?.requireRemarks}
      />
    </div>
  );
}
