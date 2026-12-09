import { useEffect, useState } from "react";
import { acknowledgeWarning, getBulletins, getQualityChecks } from "../services/api";
import { hasRole } from "../utils/rbac";
import Select from "../components/Select";

export default function ProofreadingQualityCheck({ role, onNavigate }) {
  const canAck = hasRole(role, "Editorial Coordinator", "Graphics & Design Editor", "Final Publication Approver");
  const [bulletins, setBulletins] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [quality, setQuality] = useState(null);
  const [ackModal, setAckModal] = useState(null);
  const [justification, setJustification] = useState("");
  const [toast, setToast] = useState("");

  const runChecks = async (id = selectedId) => {
    if (!id) return;
    try {
      const res = await getQualityChecks(id);
      setQuality(res.quality);
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    getBulletins()
      .then((res) => {
        const list = (res.bulletins || []).filter((b) => !["Published", "Archived"].includes(b.status));
        setBulletins(list);
        if (list[0]) {
          setSelectedId(String(list[0].id));
          runChecks(list[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const handleAck = async (e) => {
    e.preventDefault();
    try {
      await acknowledgeWarning(selectedId, {
        check_key: ackModal.key,
        message: ackModal.message,
        justification,
      });
      setToast("Warning acknowledged with justification.");
      setAckModal(null);
      setJustification("");
      await runChecks(selectedId);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Pre-Publication Readiness
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Proofreading & Quality Check</h1>
          <p className="mt-1 text-sm text-slate-500">
            Detect publication blockers, inspect empty sections, and document warning acknowledgments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => runChecks(selectedId)}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white"
        >
          ✓ Run Checks
        </button>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="text-xs font-bold text-slate-600">Select Bulletin:</label>
        <Select
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value);
            runChecks(e.target.value);
          }}
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
        >
          {bulletins.map((b) => (
            <option key={b.id} value={b.id}>
              {b.ref_code || `BLQ-${b.id}`} · {b.theme}
            </option>
          ))}
        </Select>
      </div>

      {quality && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Workflow Readiness</p>
              <p className="mt-1 text-3xl font-extrabold text-[#087f83]">{quality.score}%</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Blocking Errors</p>
              <p className="mt-1 text-3xl font-extrabold text-rose-600">{quality.blockers.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Warnings</p>
              <p className="mt-1 text-3xl font-extrabold text-amber-600">{quality.warnings.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Acknowledged</p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-600">
                {quality.warnings.filter((w) => w.acknowledged).length}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-[#10283f]">Pre-Publication Checklist</h2>
            {quality.items.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                All quality checks passed! Ready for Final Bulletin Approval.
              </div>
            ) : (
              <div className="space-y-3">
                {quality.items.map((item) => (
                  <div key={item.key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
                    <div>
                      <span
                        className={`mr-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.level === "Blocker"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {item.level}
                      </span>
                      <span className="text-sm font-semibold text-[#10283f]">{item.message}</span>
                      {item.acknowledged && (
                        <p className="mt-1 text-xs text-emerald-700">
                          Acknowledged by {item.acknowledgment.by}: {item.acknowledgment.note}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate?.("Bulletin Studio")}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#087f83]"
                      >
                        Open Studio
                      </button>
                      {item.level === "Warning" && (
                        <button
                          type="button"
                          disabled={!canAck}
                          onClick={() => {
                            setAckModal(item);
                            setJustification(item.acknowledgment?.note || "");
                          }}
                          className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 border border-amber-200 disabled:opacity-45"
                        >
                          {item.acknowledged ? "Edit Ack" : "Acknowledge"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {ackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">Acknowledge Warning</h3>
            <p className="mt-1 text-xs text-slate-600">{ackModal.message}</p>
            <form onSubmit={handleAck} className="mt-4 space-y-3">
              <textarea
                rows={3}
                required
                placeholder="Enter QA justification *"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAckModal(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Record Acknowledgment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
