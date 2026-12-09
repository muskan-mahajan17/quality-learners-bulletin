import { useEffect, useState } from "react";
import {
  approveRegulatory,
  carryForwardIndian,
  createRegulatory,
  getBulletins,
  getRegulatory,
  updateRegulatory,
  verifyRegulatory,
} from "../services/api";
import ESignModal from "../components/ESignModal";
import LinkInput from "../components/LinkInput";
import LinkText from "../components/LinkText";
import { hasRole } from "../utils/rbac";
import Select from "../components/Select";
import DateInput from "../components/DateInput";

const authorities = ["DTAB", "DCC", "CDSCO", "Ministry of Health and Family Welfare", "Other"];
const legalStatuses = ["Recommendation", "Draft Notification", "Final Notification", "Effective Requirement", "Withdrawn/Superseded"];

const EMPTY_INDIAN_FORM = {
  bulletin_id: "",
  title_or_company: "",
  agency_or_authority: authorities[2],
  event_date: "",
  legal_status: legalStatuses[1],
  contributor_credit: "",
  summary_observations: "",
  learn_note: "",
  impact: "",
  expected_action: "",
  proactive_rec: "",
  source_ref: "",
  source_url: "",
};

export default function IndianRegulatoryIntelligence({ role }) {
  const canCreate = hasRole(role, "Editorial Coordinator", "Section Editor", "Fact Checker");
  const canVerify = hasRole(role, "Fact Checker");
  const canApprove = hasRole(role, "Section Editor", "Editor-in-Chief");

  const [records, setRecords] = useState([]);
  const [bulletins, setBulletins] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [esignModal, setEsignModal] = useState(null);
  const [esignBusy, setEsignBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState(EMPTY_INDIAN_FORM);

  const loadData = async () => {
    try {
      const [rRes, bRes] = await Promise.all([getRegulatory("indian"), getBulletins()]);
      setRecords(rRes.records || []);
      setBulletins((bRes.bulletins || []).filter((b) => !["Published", "Archived"].includes(b.status)));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNewIndian = () => {
    setEditingId(null);
    setForm(EMPTY_INDIAN_FORM);
    setShowCreate(true);
  };

  const openEditIndian = (rec) => {
    setEditingId(rec.id);
    setForm({
      bulletin_id: rec.bulletin_id ? String(rec.bulletin_id) : "",
      title_or_company: rec.title_or_company || "",
      agency_or_authority: rec.agency_or_authority || authorities[2],
      event_date: rec.event_date ? String(rec.event_date).slice(0, 10) : "",
      legal_status: rec.legal_status || legalStatuses[1],
      contributor_credit: rec.contributor_credit || "",
      summary_observations: rec.summary_observations || "",
      learn_note: rec.learn_note || "",
      impact: rec.impact || "",
      expected_action: rec.expected_action || "",
      proactive_rec: rec.proactive_rec || "",
      source_ref: rec.source_ref || "",
      source_url: rec.source_url || "",
    });
    setSelected(null);
    setShowCreate(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = editingId
        ? await updateRegulatory("indian", editingId, form)
        : await createRegulatory("indian", form);
      setToast(res.message);
      setShowCreate(false);
      setEditingId(null);
      setForm(EMPTY_INDIAN_FORM);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCarryForward = async (rec) => {
    if (!bulletins[0]) return alert("No active bulletin available.");
    try {
      const res = await carryForwardIndian(rec.id, bulletins[0].id);
      setToast(res.message);
      setSelected(null);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleESignConfirm = async ({ esign_password, signature_meaning }) => {
    setEsignBusy(true);
    try {
      const res =
        esignModal.type === "verify"
          ? await verifyRegulatory("indian", esignModal.record.id, { esign_password, signature_meaning })
          : await approveRegulatory("indian", esignModal.record.id, { esign_password, signature_meaning });
      setToast(`${res.message} (Hash: ${res.esign?.signatureHash?.slice(0, 12)}...)`);
      setEsignModal(null);
      setSelected(null);
      await loadData();
    } finally {
      setEsignBusy(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            DTAB · DCC · CDSCO Tracking
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Indian Regulatory Intelligence</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track Indian regulatory recommendations & notifications, carry forward items, verify sources, and approve.
          </p>
        </div>

        <button
          type="button"
          disabled={!canCreate}
          onClick={openNewIndian}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-45"
        >
          + New Indian Regulatory Record
        </button>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Authority</th>
                <th className="px-4 py-3">Legal Status</th>
                <th className="px-4 py-3">Bulletin</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => setSelected(r)} className="font-bold text-[#087f83] hover:underline text-left">
                      {r.title_or_company}
                    </button>
                    <p className="font-mono text-xs text-slate-400">{r.ref_code}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.agency_or_authority}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {r.legal_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.bulletin_ref || "Unlinked"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">{r.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => setSelected(r)} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold">
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#087f83]">{selected.ref_code} · {selected.status}</p>
                <h2 className="text-xl font-bold text-[#10283f]">{selected.title_or_company}</h2>
                <p className="text-xs text-slate-500">{selected.agency_or_authority} · {selected.legal_status}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl text-slate-400">×</button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {canCreate && (
                <button
                  type="button"
                  onClick={() => openEditIndian(selected)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Edit Record
                </button>
              )}
              <button
                type="button"
                disabled={!canCreate}
                onClick={() => handleCarryForward(selected)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-45"
              >
                Carry Forward to Active Bulletin
              </button>
              {!selected.is_verified && (
                <button
                  type="button"
                  disabled={!canVerify}
                  onClick={() =>
                    setEsignModal({
                      type: "verify",
                      record: selected,
                      title: "Verify Regulatory Source (Fact Checker E-Sign)",
                      meaning: `Verified source & legal status for ${selected.ref_code}`,
                    })
                  }
                  className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white disabled:opacity-45"
                >
                  ✍ Verify Source (Fact Checker)
                </button>
              )}
              {selected.is_verified && selected.status !== "Approved" && (
                <button
                  type="button"
                  disabled={!canApprove}
                  onClick={() =>
                    setEsignModal({
                      type: "approve",
                      record: selected,
                      title: "Approve Regulatory Content (E-Sign)",
                      meaning: `Approved ${selected.ref_code} for bulletin publication`,
                    })
                  }
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-45"
                >
                  ✍ Approve Content
                </button>
              )}
            </div>

            <div className="mt-4 space-y-3 text-sm">
              {selected.contributor_credit && <p><strong>Contributor:</strong> {selected.contributor_credit}</p>}
              <div>
                <strong>What Changes / Decision:</strong>
                <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.summary_observations} /></p>
              </div>
              {selected.learn_note && (
                <div>
                  <strong>Why It Is Proposed:</strong>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.learn_note} /></p>
                </div>
              )}
              {selected.impact && (
                <div>
                  <strong>Impact:</strong>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.impact} /></p>
                </div>
              )}
              {selected.expected_action && (
                <div>
                  <strong>Steps Now:</strong>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.expected_action} /></p>
                </div>
              )}
              {selected.proactive_rec && (
                <div>
                  <strong>Steps After Final Publication:</strong>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.proactive_rec} /></p>
                </div>
              )}
              {selected.source_ref && <p><strong>Source Reference:</strong> <LinkText text={selected.source_ref} /></p>}
              {selected.source_url && <p><strong>Gazette URL:</strong> <LinkText text={selected.source_url} /></p>}
              {selected.previous_ref && <p><strong>Previous Issue Reference:</strong> <LinkText text={selected.previous_ref} /></p>}
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-[#10283f]">{editingId ? "Edit Indian Regulatory Record" : "New Indian Regulatory Record"}</h3>
              <button type="button" onClick={() => setShowCreate(false)} className="text-xl text-slate-400">×</button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Linked Bulletin</label>
                  <Select
                    value={form.bulletin_id}
                    onChange={(e) => setForm({ ...form, bulletin_id: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Linked bulletin (optional)</option>
                    {bulletins.map((b) => <option key={b.id} value={b.id}>{b.ref_code} · {b.theme}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Item / Rule Title *</label>
                  <input
                    required
                    placeholder="e.g. Draft Rules GSR 953(E) dated 28-10-2026 - ..."
                    value={form.title_or_company}
                    onChange={(e) => setForm({ ...form, title_or_company: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Authority / Agency *</label>
                  <Select
                    value={form.agency_or_authority}
                    onChange={(e) => setForm({ ...form, agency_or_authority: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {authorities.map((a) => <option key={a} value={a}>{a}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Legal Status *</label>
                  <Select
                    value={form.legal_status}
                    onChange={(e) => setForm({ ...form, legal_status: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {legalStatuses.map((l) => <option key={l} value={l}>{l}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Notification / Event Date</label>
                  <DateInput
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    placeholder="Select notification date (optional)"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Contributor Credit</label>
                  <input
                    placeholder="e.g. Dr Nilesh Gandhi — formerly ADC, Maharashtra FDA"
                    value={form.contributor_credit}
                    onChange={(e) => setForm({ ...form, contributor_credit: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Source Reference (GSR / Gazette No.)</label>
                  <LinkInput
                    placeholder="e.g. GSR 953(E) dated 28-10-2026"
                    value={form.source_ref}
                    onChange={(e) => setForm({ ...form, source_ref: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Gazette Document URL</label>
                  <LinkInput
                    type="url"
                    placeholder="https://... (optional)"
                    value={form.source_url}
                    onChange={(e) => setForm({ ...form, source_url: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">What Changes / Key Decision *</label>
                  <LinkInput
                    multiline
                    rows={3}
                    required
                    placeholder="Describe regulatory changes or recommendation..."
                    value={form.summary_observations}
                    onChange={(e) => setForm({ ...form, summary_observations: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Why It Is Proposed</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Regulatory rationale and background..."
                    value={form.learn_note}
                    onChange={(e) => setForm({ ...form, learn_note: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Impact on Manufacturers / Traders / Importers</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Operational and compliance impact..."
                    value={form.impact}
                    onChange={(e) => setForm({ ...form, impact: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Steps Now</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Immediate preparatory actions..."
                    value={form.expected_action}
                    onChange={(e) => setForm({ ...form, expected_action: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Steps After Final Publication</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Implementation actions after notification..."
                    value={form.proactive_rec}
                    onChange={(e) => setForm({ ...form, proactive_rec: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  {editingId ? "Save Changes" : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ESignModal
        isOpen={!!esignModal}
        onClose={() => setEsignModal(null)}
        onConfirm={handleESignConfirm}
        loading={esignBusy}
        actionTitle={esignModal?.title}
        defaultMeaning={esignModal?.meaning}
      />
    </div>
  );
}
