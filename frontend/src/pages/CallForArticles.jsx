import { useEffect, useState } from "react";
import { callAction, createCall, getBulletins, getCalls, getStaffUsers } from "../services/api";
import { hasRole } from "../utils/rbac";
import LinkInput from "../components/LinkInput";
import LinkText from "../components/LinkText";
import Select from "../components/Select";
import DateInput, { getTodayDateString } from "../components/DateInput";

const categoriesList = [
  "Featured Technical Article",
  "Member Contribution",
  "Industry Insight",
  "Scientific Review",
  "Case Study",
  "Regulatory Commentary",
  "Young Professional Corner",
  "Leadership Reflection",
  "Opinion Article",
];

export default function CallForArticles({ role, onNavigate }) {
  const isCoordinator = hasRole(role, "Editorial Coordinator");
  const isAuthor = hasRole(role, "Contributor / Author");
  const [calls, setCalls] = useState([]);
  const [bulletins, setBulletins] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [selectedCall, setSelectedCall] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({
    bulletin_id: "",
    theme: "",
    topics: "",
    guidelines: "",
    word_count: "800–1,500 words",
    reference_req: "Cite official regulatory and peer-reviewed sources",
    deadline: "",
    categories: ["Featured Technical Article"],
    targets: [],
  });

  const loadData = async () => {
    try {
      const [cRes, bRes, sRes] = await Promise.all([
        getCalls().catch(() => ({ calls: [] })),
        getBulletins().catch(() => ({ bulletins: [] })),
        getStaffUsers().catch(() => ({ users: [] })),
      ]);
      setCalls(cRes.calls || []);
      const openBs = (bRes.bulletins || []).filter((b) => !["Published", "Archived"].includes(b.status));
      setBulletins(openBs);
      const authorUsers = (sRes.users || [])
        .filter((u) => String(u.status || "").toLowerCase() === "active" && hasRole(u, "Contributor / Author"))
        .map((u) => ({
          id: u.id,
          full_name: String(u.full_name || "").trim(),
        }))
        .filter((u) => u.full_name);
      setAuthors(authorUsers);
      if (!form.bulletin_id && openBs[0]) {
        setForm((p) => ({
          ...p,
          bulletin_id: String(openBs[0].id),
          theme: openBs[0].theme || "",
          deadline: openBs[0].submission_deadline ? String(openBs[0].submission_deadline).slice(0, 10) : "",
        }));
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (showCreate) {
      loadData();
    }
  }, [showCreate]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await createCall(form);
      setToast(res.message);
      setShowCreate(false);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAction = async (id, action) => {
    try {
      const res = await callAction(id, action);
      setToast(res.message);
      setSelectedCall(res.call);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleArr = (field, val) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(val) ? prev[field].filter((x) => x !== val) : [...prev[field], val],
    }));
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Contributor Invitations
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Call for Articles</h1>
          <p className="mt-1 text-sm text-slate-500">
            Prepare issue invitations, dispatch reminders, and track contributor responses.
          </p>
        </div>

        <button
          type="button"
          disabled={!isCoordinator}
          title={isCoordinator ? "Create invitation" : "Only Editorial Coordinator can create invitations"}
          onClick={() => setShowCreate(true)}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#06686b] disabled:cursor-not-allowed disabled:opacity-45"
        >
          + Create Invitation
        </button>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {calls.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">No invitations available.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Invitation</th>
                  <th className="px-4 py-3">Bulletin</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3">Responses</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {calls.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCall(c)}
                        className="font-bold text-[#087f83] hover:underline text-left"
                      >
                        {c.theme}
                      </button>
                      <p className="font-mono text-xs text-slate-400">{c.ref_code}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{c.bulletin_ref || `BLQ-${c.bulletin_id}`}</td>
                    <td className="px-4 py-3 text-slate-600">{c.deadline ? String(c.deadline).slice(0, 10) : "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{Object.keys(c.responses || {}).length} responses</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">{c.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCall(c)}
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#087f83]"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Invitation Modal */}
      {selectedCall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="rounded-2xl bg-gradient-to-r from-[#10283f] to-[#145b65] p-6 text-white">
              <div className="flex justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-[#aee5d5]">
                  {selectedCall.ref_code} · {selectedCall.bulletin_ref || ""}
                </p>
                <button onClick={() => setSelectedCall(null)} className="text-lg">✕</button>
              </div>
              <h2 className="mt-2 text-2xl font-bold">{selectedCall.theme}</h2>
              <p className="mt-1 text-xs text-[#cee0ea]">
                Submissions due {selectedCall.deadline ? String(selectedCall.deadline).slice(0, 10) : "—"}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {selectedCall.status === "Draft" && (
                <button
                  type="button"
                  disabled={!isCoordinator}
                  onClick={() => handleAction(selectedCall.id, "send")}
                  className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white disabled:opacity-45"
                >
                  Send In-App Invitations
                </button>
              )}
              {selectedCall.status === "Open" && (
                <>
                  <button
                    type="button"
                    disabled={!isCoordinator}
                    onClick={() => handleAction(selectedCall.id, "remind")}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-45"
                  >
                    Send Reminder
                  </button>
                  <button
                    type="button"
                    disabled={!isCoordinator}
                    onClick={() => handleAction(selectedCall.id, "close")}
                    className="rounded-xl border border-rose-300 px-4 py-2 text-xs font-semibold text-rose-700 disabled:opacity-45"
                  >
                    Close Invitation
                  </button>
                </>
              )}
              {isAuthor && selectedCall.status === "Open" && (
                <>
                  <button
                    type="button"
                    onClick={() => handleAction(selectedCall.id, "accept")}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Accept Invitation
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(selectedCall.id, "decline")}
                    className="rounded-xl border border-rose-300 px-4 py-2 text-xs font-semibold text-rose-700"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedCall.bulletin_id) {
                        sessionStorage.setItem("qlb-prefill-bulletin", String(selectedCall.bulletin_id));
                      }
                      setSelectedCall(null);
                      onNavigate?.("Article Submissions");
                    }}
                    className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Write Article →
                  </button>
                </>
              )}
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Guidelines</p>
                <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selectedCall.guidelines} /></p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-xs text-slate-400">Word Count</p>
                  <p className="font-semibold">{selectedCall.word_count || "—"}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-xs text-slate-400">Categories</p>
                  <p className="font-semibold">{(selectedCall.categories || []).join(", ") || "—"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Recorded Responses</p>
                {Object.keys(selectedCall.responses || {}).length === 0 ? (
                  <p className="mt-1 text-xs text-slate-400">No responses yet.</p>
                ) : (
                  <div className="mt-2 space-y-1.5">
                    {Object.entries(selectedCall.responses).map(([uname, info]) => (
                      <div key={uname} className="flex justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs">
                        <span className="font-semibold">{info.name || uname}</span>
                        <span className="font-bold text-[#087f83]">{info.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Invitation Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-xl font-bold text-[#10283f]">Create Call for Articles</h3>
              <button onClick={() => setShowCreate(false)} className="text-2xl text-slate-400">×</button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Linked Bulletin *</label>
                  <Select
                    value={form.bulletin_id}
                    onChange={(e) => setForm({ ...form, bulletin_id: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    <option value="">Select bulletin</option>
                    {bulletins.map((b) => (
                      <option key={b.id} value={b.id}>{b.ref_code || `BLQ-${b.id}`} · {b.theme}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Submission Deadline *</label>
                  <DateInput
                    value={form.deadline}
                    min={getTodayDateString()}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    placeholder="Select deadline"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Invitation Theme *</label>
                  <input
                    value={form.theme}
                    onChange={(e) => setForm({ ...form, theme: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Submission Guidelines *</label>
                  <LinkInput
                    multiline
                    rows={3}
                    value={form.guidelines}
                    onChange={(e) => setForm({ ...form, guidelines: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Categories</label>
                  <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2.5">
                    {categoriesList.map((cat) => (
                      <label key={cat} className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={form.categories.includes(cat)}
                          onChange={() => toggleArr("categories", cat)}
                        />
                        {cat}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-slate-700">Target Contributors</label>
                    {authors.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            targets:
                              prev.targets.length === authors.length
                                ? []
                                : authors.map((a) => a.full_name),
                          }))
                        }
                        className="text-[11px] font-semibold text-[#087f83] hover:underline"
                      >
                        {form.targets.length === authors.length ? "Clear all" : "Select All"}
                      </button>
                    )}
                  </div>
                  <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2.5">
                    {authors.length === 0 ? (
                      <p className="text-xs text-slate-400">No active users with Contributor / Author role found.</p>
                    ) : (
                      authors.map((a) => (
                        <label key={a.id} className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={form.targets.includes(a.full_name)}
                            onChange={() => toggleArr("targets", a.full_name)}
                          />
                          {a.full_name}
                        </label>
                      ))
                    )}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-5 py-2 text-sm font-semibold text-white">
                  Save Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
