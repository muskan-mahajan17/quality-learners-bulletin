import { useEffect, useState } from "react";
import {
  approveRegulatory,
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
import { normalizeLinkUrl } from "../utils/linkUtils";
import Select from "../components/Select";
import DateInput from "../components/DateInput";

const DOMAIN_OPTIONS = ["Form 483 / Warning Letter", "Warning Letter", "Form 483"];

const EMPTY_GLOBAL_FORM = {
  bulletin_id: "",
  title_or_company: "",
  agency_or_authority: "U.S. Food and Drug Administration",
  product_category: "Form 483 / Warning Letter",
  event_date: "",
  marcs_cms: "",
  fei_number: "",
  inspection_dates: "",
  regulation_theme: "",
  summary_observations: "",
  action_taken: "",
  key_learning: "",
  major_deficiencies: "",
  expected_action: "",
  learn_note: "",
  unlearn_note: "",
  relearn_note: "",
  proactive_rec: "",
  source_url: "",
  source_ref: "",
};

export default function GlobalRegulatoryIntelligence({ role }) {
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
  const [form, setForm] = useState(EMPTY_GLOBAL_FORM);

  const loadData = async () => {
    try {
      const [rRes, bRes] = await Promise.all([getRegulatory("global"), getBulletins()]);
      setRecords(rRes.records || []);
      setBulletins((bRes.bulletins || []).filter((b) => !["Published", "Archived"].includes(b.status)));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNewCase = () => {
    setEditingId(null);
    setForm(EMPTY_GLOBAL_FORM);
    setShowCreate(true);
  };

  const openEditCase = (rec) => {
    setEditingId(rec.id);
    setForm({
      bulletin_id: rec.bulletin_id ? String(rec.bulletin_id) : "",
      title_or_company: rec.title_or_company || "",
      agency_or_authority: rec.agency_or_authority || "U.S. Food and Drug Administration",
      product_category: rec.product_category || "Form 483 / Warning Letter",
      event_date: rec.event_date ? String(rec.event_date).slice(0, 10) : "",
      marcs_cms: rec.marcs_cms || "",
      fei_number: rec.fei_number || "",
      inspection_dates: rec.inspection_dates || "",
      regulation_theme: rec.regulation_theme || "",
      summary_observations: rec.summary_observations || "",
      action_taken: rec.action_taken || "",
      key_learning: rec.key_learning || "",
      major_deficiencies: rec.major_deficiencies || "",
      expected_action: rec.expected_action || "",
      learn_note: rec.learn_note || "",
      unlearn_note: rec.unlearn_note || "",
      relearn_note: rec.relearn_note || "",
      proactive_rec: rec.proactive_rec || "",
      source_url: rec.source_url || "",
      source_ref: rec.source_ref || "",
    });
    setSelected(null);
    setShowCreate(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = editingId
        ? await updateRegulatory("global", editingId, form)
        : await createRegulatory("global", form);
      setToast(res.message);
      setShowCreate(false);
      setEditingId(null);
      setForm(EMPTY_GLOBAL_FORM);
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
          ? await verifyRegulatory("global", esignModal.record.id, { esign_password, signature_meaning })
          : await approveRegulatory("global", esignModal.record.id, { esign_password, signature_meaning });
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
            FDA Warning Letters & Citations
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Global Regulatory Intelligence</h1>
          <p className="mt-1 text-sm text-slate-500">
            Document FDA warning letters, verify source URLs (Fact Checker), and approve content.
          </p>
        </div>

        <button
          type="button"
          disabled={!canCreate}
          onClick={openNewCase}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-45"
        >
          + New FDA Case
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
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">MARCS-CMS</th>
                <th className="px-4 py-3">Theme</th>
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
                  <td className="px-4 py-3 text-slate-600">{r.marcs_cms || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{r.regulation_theme || "—"}</td>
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
                <p className="text-xs text-slate-500">{selected.agency_or_authority} · MARCS-CMS {selected.marcs_cms}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl text-slate-400">×</button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {canCreate && (
                <button
                  type="button"
                  onClick={() => openEditCase(selected)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Edit Case
                </button>
              )}
              {!selected.is_verified && (
                <button
                  type="button"
                  disabled={!canVerify}
                  title={canVerify ? "Verify FDA source" : "Only Fact Checker can verify sources"}
                  onClick={() =>
                    setEsignModal({
                      type: "verify",
                      record: selected,
                      title: "Verify FDA Source (Fact Checker E-Sign)",
                      meaning: `Verified source URL and observations for ${selected.ref_code}`,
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
                  title={canApprove ? "Approve content" : "Only Section Editor or Editor-in-Chief can approve"}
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
              {(selected.product_category || selected.inspection_dates || selected.fei_number) && (
                <p className="text-xs text-slate-600">
                  {selected.product_category && <><strong>Domain:</strong> {selected.product_category} · </>}
                  {selected.inspection_dates && <><strong>Dates:</strong> {selected.inspection_dates} · </>}
                  {selected.fei_number && <><strong>483 / FEI Ref:</strong> {selected.fei_number}</>}
                </p>
              )}
              <p><strong>Key Observations:</strong> <LinkText text={selected.summary_observations} /></p>
              {selected.action_taken && <p><strong>FDA Action:</strong> <LinkText text={selected.action_taken} /></p>}
              {selected.key_learning && <p><strong>Key Learning:</strong> <LinkText text={selected.key_learning} /></p>}
              {selected.learn_note && <p><strong>Regulatory Learning (Learn):</strong> <LinkText text={selected.learn_note} /></p>}
              {selected.major_deficiencies && (
                <div>
                  <strong>Major FDA Deficiencies:</strong>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.major_deficiencies} /></p>
                </div>
              )}
              {selected.expected_action && (
                <div>
                  <strong>Key Regulatory Expectations:</strong>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.expected_action} /></p>
                </div>
              )}
              {selected.unlearn_note && <p><strong>Un-Learning:</strong> <LinkText text={selected.unlearn_note} /></p>}
              {selected.relearn_note && <p><strong>Re-Learning:</strong> <LinkText text={selected.relearn_note} /></p>}
              {selected.proactive_rec && (
                <div>
                  <strong>Key Takeaways &amp; QL Reflection:</strong>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.proactive_rec} /></p>
                </div>
              )}
              {selected.source_url && (
                <p>
                  <strong>Source URL:</strong>{" "}
                  <a
                    href={normalizeLinkUrl(selected.source_url) || selected.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-blue-600 underline decoration-blue-400 hover:text-blue-800 break-all"
                  >
                    {selected.source_url}
                  </a>
                </p>
              )}
              {selected.source_ref && (
                <p><strong>Reference Note:</strong> <LinkText text={selected.source_ref} /></p>
              )}
              {selected.verified_by && (
                <p className="text-xs text-emerald-700 font-semibold">
                  Verified by {selected.verified_by}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-[#10283f]">{editingId ? "Edit FDA Case Profile" : "New FDA Case Profile"}</h3>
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Domain / Record Type *</label>
                  <Select
                    value={form.product_category}
                    onChange={(e) => setForm({ ...form, product_category: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {DOMAIN_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Company / Entity Name *</label>
                  <input
                    required
                    placeholder="Enter company name"
                    value={form.title_or_company}
                    onChange={(e) => setForm({ ...form, title_or_company: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Principal Regulatory Signal / Theme</label>
                  <input
                    placeholder="e.g. Aseptic processing and RABS controls"
                    value={form.regulation_theme}
                    onChange={(e) => setForm({ ...form, regulation_theme: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">MARCS-CMS / Warning Letter ID</label>
                  <input
                    placeholder="e.g. 735938"
                    value={form.marcs_cms}
                    onChange={(e) => setForm({ ...form, marcs_cms: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Form 483 / FEI Reference ID</label>
                  <input
                    placeholder="e.g. 195802 or FEI"
                    value={form.fei_number}
                    onChange={(e) => setForm({ ...form, fei_number: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Primary Issue Date</label>
                  <DateInput
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    placeholder="Select issue date (optional)"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">483 / WL Date Summary</label>
                  <input
                    placeholder="e.g. 483: 08 May 2026 | WL: 02 Nov 2026"
                    value={form.inspection_dates}
                    onChange={(e) => setForm({ ...form, inspection_dates: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Source Document URL</label>
                  <LinkInput
                    type="url"
                    placeholder="https://www.fda.gov/..."
                    value={form.source_url}
                    onChange={(e) => setForm({ ...form, source_url: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Source Status / Reference Note</label>
                  <LinkInput
                    placeholder="e.g. FDA Warning Letter · 735938 | Form 483 link not supplied"
                    value={form.source_ref}
                    onChange={(e) => setForm({ ...form, source_ref: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Key Observations *</label>
                  <LinkInput
                    multiline
                    rows={3}
                    required
                    placeholder="Summarize key Form 483 / Warning Letter observations..."
                    value={form.summary_observations}
                    onChange={(e) => setForm({ ...form, summary_observations: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">FDA Action</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Describe FDA enforcement action & required firm response..."
                    value={form.action_taken}
                    onChange={(e) => setForm({ ...form, action_taken: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Key Learning</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Core case learning summary..."
                    value={form.key_learning}
                    onChange={(e) => setForm({ ...form, key_learning: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Regulatory Learning (Learn)</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Detailed regulatory learning narrative..."
                    value={form.learn_note}
                    onChange={(e) => setForm({ ...form, learn_note: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Major FDA Deficiencies</label>
                  <LinkInput
                    multiline
                    rows={3}
                    placeholder="List major deficiencies (one per line)..."
                    value={form.major_deficiencies}
                    onChange={(e) => setForm({ ...form, major_deficiencies: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Key Regulatory Expectations</label>
                  <LinkInput
                    multiline
                    rows={3}
                    placeholder="List expectations (one per line)..."
                    value={form.expected_action}
                    onChange={(e) => setForm({ ...form, expected_action: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Un-Learning</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Legacy assumption to un-learn..."
                    value={form.unlearn_note}
                    onChange={(e) => setForm({ ...form, unlearn_note: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Re-Learning</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Better quality practice to adopt..."
                    value={form.relearn_note}
                    onChange={(e) => setForm({ ...form, relearn_note: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Key Takeaways &amp; QL Reflection</label>
                  <LinkInput
                    multiline
                    rows={3}
                    placeholder="Key takeaways and QL Reflection..."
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
                  {editingId ? "Save Changes" : "Save FDA Case"}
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
