import { useEffect, useState } from "react";
import { createSession, getBulletins, getDirectory, getSessions, reviewSession } from "../services/api";
import { hasRole } from "../utils/rbac";
import LinkInput from "../components/LinkInput";
import LinkText from "../components/LinkText";
import Select from "../components/Select";
import DateInput, { getTodayDateString } from "../components/DateInput";

export default function SundayLearningJourney({ role }) {
  const canCreate = hasRole(role, "Editorial Coordinator", "Section Editor");
  const canReview = hasRole(role, "Section Editor");

  const [sessions, setSessions] = useState([]);
  const [bulletins, setBulletins] = useState([]);
  const [directory, setDirectory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({
    bulletin_id: "",
    title: "",
    speaker_name: "",
    designation: "",
    organization: "",
    session_date: "",
    session_type: "Mentor Talk",
    key_message: "",
    summary: "",
    learnings: "",
    source_info: "",
  });

  const loadData = async () => {
    try {
      const [sRes, bRes, dRes] = await Promise.all([getSessions(), getBulletins(), getDirectory()]);
      setSessions(sRes.sessions || []);
      setBulletins((bRes.bulletins || []).filter((b) => !["Published", "Archived"].includes(b.status)));
      setDirectory(dRes.members || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await createSession(form);
      setToast(res.message);
      setShowCreate(false);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReview = async (id) => {
    try {
      const res = await reviewSession(id);
      setToast(res.message);
      setSelected(null);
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
            Community Learning Sessions
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Sunday Learning Journey</h1>
          <p className="mt-1 text-sm text-slate-500">
            Record Sunday sessions, link them to bulletins, and complete Section Editor review.
          </p>
        </div>

        <button
          type="button"
          disabled={!canCreate}
          onClick={() => setShowCreate(true)}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-45"
        >
          + New Session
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
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Session</th>
                <th className="px-4 py-3">Speaker</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Bulletin</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => setSelected(s)} className="font-bold text-[#087f83] hover:underline text-left">
                      {s.title}
                    </button>
                    <p className="font-mono text-xs text-slate-400">{s.ref_code}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{s.speaker_name}</td>
                  <td className="px-4 py-3 text-slate-600">{s.session_date ? String(s.session_date).slice(0, 10) : "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{s.bulletin_ref || "Unlinked"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">{s.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => setSelected(s)} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold">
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
                <p className="font-mono text-xs font-bold text-[#087f83]">{selected.ref_code}</p>
                <h2 className="text-xl font-bold text-[#10283f]">{selected.title}</h2>
                <p className="text-xs text-slate-500">{selected.speaker_name} · {selected.session_type}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl text-slate-400">×</button>
            </div>
            <div className="mt-4 flex gap-2">
              {selected.status !== "Reviewed" && (
                <button
                  type="button"
                  disabled={!canReview}
                  onClick={() => handleReview(selected.id)}
                  className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white disabled:opacity-45"
                >
                  ✓ Mark Reviewed (Section Editor)
                </button>
              )}
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p><strong>Summary:</strong> <LinkText text={selected.summary} /></p>
              {selected.key_message && <p><strong>Key Message:</strong> <LinkText text={selected.key_message} /></p>}
              {selected.learnings && <p><strong>Key Learnings:</strong> <LinkText text={selected.learnings} /></p>}
              {selected.source_info && <p><strong>Supporting References:</strong> <LinkText text={selected.source_info} /></p>}
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-[#10283f]">New Sunday Learning Journey Session</h3>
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Pick Speaker from Directory</label>
                  <Select
                    onChange={(e) => {
                      const m = directory.find((d) => String(d.id) === e.target.value);
                      if (m) setForm((p) => ({ ...p, speaker_name: m.full_name, designation: m.designation || "", organization: m.organization || "" }));
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select speaker (optional)</option>
                    {directory.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Session Title *</label>
                  <input
                    required
                    placeholder="Enter session title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Speaker Name *</label>
                  <input
                    required
                    placeholder="Enter speaker name"
                    value={form.speaker_name}
                    onChange={(e) => setForm({ ...form, speaker_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Session Date</label>
                  <DateInput
                    value={form.session_date}
                    min={getTodayDateString()}
                    onChange={(e) => setForm({ ...form, session_date: e.target.value })}
                    placeholder="Select session date (optional)"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Session Summary *</label>
                  <LinkInput
                    multiline
                    rows={4}
                    required
                    placeholder="Write session summary..."
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Key Learnings</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Enter key takeaways (optional)"
                    value={form.learnings}
                    onChange={(e) => setForm({ ...form, learnings: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Supporting References</label>
                  <LinkInput
                    placeholder="Enter supporting references or URL (https://...)"
                    value={form.source_info}
                    onChange={(e) => setForm({ ...form, source_info: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Save Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
