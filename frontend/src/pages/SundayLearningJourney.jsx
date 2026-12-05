import { useEffect, useState } from "react";
import { createSession, getBulletins, getDirectory, getSessions, reviewSession, updateSession } from "../services/api";
import { hasRole } from "../utils/rbac";
import LinkInput from "../components/LinkInput";
import LinkText from "../components/LinkText";
import RichTextEditor from "../components/RichTextEditor";
import SafeHtml from "../components/SafeHtml";
import Select from "../components/Select";
import DateInput, { getTodayDateString } from "../components/DateInput";
import { stripHtmlText } from "../utils/htmlFormat";

const EMPTY_SESSION_FORM = {
  ref_code: "",
  bulletin_id: "",
  title: "",
  speaker_name: "",
  designation: "",
  organization: "",
  speaker_linkedin: "",
  session_date: "",
  session_type: "Mentor Talk",
  season: "Season IV",
  session_number: "",
  key_message: "",
  summary: "",
  learnings: "",
  regulatory_learning: "",
  reflection: "",
  source_info: "",
  is_scheduled_preview: false,
  preview_note: "",
};

export default function SundayLearningJourney({ role }) {
  const canCreate = hasRole(role, "Editorial Coordinator", "Section Editor");
  const canReview = hasRole(role, "Section Editor");

  const [sessions, setSessions] = useState([]);
  const [bulletins, setBulletins] = useState([]);
  const [directory, setDirectory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState(EMPTY_SESSION_FORM);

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

  const openNewSession = () => {
    setEditingId(null);
    setForm(EMPTY_SESSION_FORM);
    setShowCreate(true);
  };

  const openEditSession = (s) => {
    setEditingId(s.id);
    setForm({
      ref_code: s.ref_code || "",
      bulletin_id: s.bulletin_id ? String(s.bulletin_id) : "",
      title: s.title || "",
      speaker_name: s.speaker_name || "",
      designation: s.designation || "",
      organization: s.organization || "",
      speaker_linkedin: s.speaker_linkedin || "",
      session_date: s.session_date ? String(s.session_date).slice(0, 10) : "",
      session_type: s.session_type || "Mentor Talk",
      season: s.season || "Season IV",
      session_number: s.session_number || "",
      key_message: s.key_message || "",
      summary: s.summary || "",
      learnings: s.learnings || "",
      regulatory_learning: s.regulatory_learning || "",
      reflection: s.reflection || "",
      source_info: s.source_info || "",
      is_scheduled_preview: Boolean(s.is_scheduled_preview) || s.session_type === "Scheduled Preview",
      preview_note: s.preview_note || "",
    });
    setSelected(null);
    setShowCreate(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.speaker_name.trim() || !stripHtmlText(form.summary).trim()) {
      alert("Session Title, Speaker Name, and Session Summary are required.");
      return;
    }
    try {
      const res = editingId ? await updateSession(editingId, form) : await createSession(form);
      setToast(res.message);
      setShowCreate(false);
      setEditingId(null);
      setForm(EMPTY_SESSION_FORM);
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
          onClick={openNewSession}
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
                <p className="font-mono text-xs font-bold text-[#087f83]">
                  {selected.ref_code}{selected.season ? ` · ${selected.season}` : ""}{selected.session_number ? ` · ${selected.session_number}` : ""}
                </p>
                <h2 className="text-xl font-bold text-[#10283f]">{selected.title}</h2>
                <p className="text-xs text-slate-500">
                  {selected.speaker_name}
                  {selected.designation ? `, ${selected.designation}` : ""}
                  {selected.organization ? ` · ${selected.organization}` : ""}
                  {selected.session_type ? ` · ${selected.session_type}` : ""}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl text-slate-400">×</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {canCreate && (
                <button
                  type="button"
                  onClick={() => openEditSession(selected)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Edit Session
                </button>
              )}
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
            {(selected.is_scheduled_preview || selected.session_type === "Scheduled Preview") && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                <strong>Scheduled Preview:</strong>{" "}
                {selected.preview_note || "Scheduled session preview; verify delivery and speaker-approved content before publication."}
              </div>
            )}
            <div className="mt-4 space-y-3 text-sm">
              {selected.key_message && (
                <div className="rounded-xl border-l-4 border-[#087f83] bg-slate-50 p-3">
                  <p className="text-xs font-bold uppercase text-slate-500">Key Message</p>
                  <p className="mt-1 text-slate-700"><LinkText text={selected.key_message} /></p>
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Session Summary & Key Points</p>
                <div className="mt-1 rounded-xl border border-slate-200 p-3 text-slate-700">
                  <SafeHtml html={selected.summary} />
                </div>
              </div>
              {selected.learnings && <p><strong>Key Learnings:</strong> <LinkText text={selected.learnings} /></p>}
              {selected.regulatory_learning && (
                <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3">
                  <p className="text-xs font-bold uppercase text-[#087f83]">Regulatory Learning</p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.regulatory_learning} /></p>
                </div>
              )}
              {selected.reflection && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-bold uppercase text-slate-500">Foundation Principle &amp; Leadership Reflection</p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selected.reflection} /></p>
                </div>
              )}
              {selected.source_info && <p><strong>Supporting References:</strong> <LinkText text={selected.source_info} /></p>}
              {selected.speaker_linkedin && <p><strong>Speaker LinkedIn:</strong> <LinkText text={selected.speaker_linkedin} /></p>}
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-[#10283f]">
                {editingId ? "Edit Sunday Learning Journey Session" : "New Sunday Learning Journey Session"}
              </h3>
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Session Code</label>
                  <input
                    placeholder="e.g. QL26/311 (auto-generated if blank)"
                    value={form.ref_code}
                    onChange={(e) => setForm({ ...form, ref_code: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Session Type</label>
                  <Select
                    value={form.session_type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        session_type: e.target.value,
                        is_scheduled_preview: e.target.value === "Scheduled Preview" ? true : form.is_scheduled_preview,
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {["Mentor Talk", "Regular Webinar", "Scheduled Preview", "Special Panel"].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Season</label>
                  <input
                    placeholder="e.g. Season IV"
                    value={form.season}
                    onChange={(e) => setForm({ ...form, season: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Talk / Session Sequence</label>
                  <input
                    placeholder="e.g. 4th Mentor Talk"
                    value={form.session_number}
                    onChange={(e) => setForm({ ...form, session_number: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Pick Speaker from Directory</label>
                  <Select
                    onChange={(e) => {
                      const m = directory.find((d) => String(d.id) === e.target.value);
                      if (m) {
                        setForm((p) => ({
                          ...p,
                          speaker_name: m.full_name,
                          designation: m.designation || "",
                          organization: m.organization || "",
                          speaker_linkedin: m.linkedin_url || p.speaker_linkedin,
                        }));
                      }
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
                    min={form.is_scheduled_preview || form.session_type === "Scheduled Preview" ? getTodayDateString() : undefined}
                    onChange={(e) => setForm({ ...form, session_date: e.target.value })}
                    placeholder="Select session date (optional)"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Speaker Designation</label>
                  <input
                    placeholder="e.g. Chief Quality Officer"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Speaker Organization</label>
                  <input
                    placeholder="e.g. Organization / Institution"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Speaker LinkedIn URL</label>
                  <LinkInput
                    placeholder="https://www.linkedin.com/in/..."
                    value={form.speaker_linkedin}
                    onChange={(e) => setForm({ ...form, speaker_linkedin: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Key Message</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Core takeaway message of the session..."
                    value={form.key_message}
                    onChange={(e) => setForm({ ...form, key_message: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Session Summary &amp; Bullet Highlights *</label>
                  <RichTextEditor
                    key={editingId || "new-session"}
                    value={form.summary}
                    onChange={(nextHtml) => setForm((p) => ({ ...p, summary: nextHtml }))}
                    placeholder="Write session summary and key bullet points..."
                    minHeight="160px"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Regulatory Learning</label>
                  <LinkInput
                    multiline
                    rows={3}
                    placeholder="Regulatory significance and QMS connection..."
                    value={form.regulatory_learning}
                    onChange={(e) => setForm({ ...form, regulatory_learning: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Foundation Principle &amp; Leadership Reflection</label>
                  <LinkInput
                    multiline
                    rows={3}
                    placeholder="Foundation principle and leadership reflection..."
                    value={form.reflection}
                    onChange={(e) => setForm({ ...form, reflection: e.target.value })}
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
                <div className="sm:col-span-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                    <input
                      type="checkbox"
                      checked={form.is_scheduled_preview}
                      onChange={(e) => setForm({ ...form, is_scheduled_preview: e.target.checked })}
                    />
                    Scheduled Session Preview (confirmation pending before publication)
                  </label>
                  {form.is_scheduled_preview && (
                    <input
                      placeholder="Preview note (e.g. Scheduled; verify delivery and speaker-approved content before publication)"
                      value={form.preview_note}
                      onChange={(e) => setForm({ ...form, preview_note: e.target.value })}
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs"
                    />
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  {editingId ? "Save Changes" : "Save Session"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
