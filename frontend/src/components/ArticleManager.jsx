import { useEffect, useMemo, useState } from "react";
import {
  createArticle,
  deleteArticle,
  downloadAttachment,
  getArticles,
  getBulletins,
  getCalls,
  updateArticle,
} from "../services/api";
import ESignModal from "../components/ESignModal";
import LinkInput from "../components/LinkInput";
import LinkText from "../components/LinkText";
import RichTextEditor from "../components/RichTextEditor";
import SafeHtml from "../components/SafeHtml";
import Select from "./Select";
import { hasRole } from "../utils/rbac";
import { stripHtmlText } from "../utils/htmlFormat";
import { exportArticlePdf } from "../utils/articlePdf";

const categoryOptions = [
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

const declarationsList = [
  "Original work confirmed",
  "Sources attributed",
  "Publication permission confirmed",
  "Conflict of interest declared",
];

export default function ArticleManager({ role, user, mode = "submissions" }) {
  const canAuthor = hasRole(role, "Contributor / Author");
  const [articles, setArticles] = useState([]);
  const [bulletins, setBulletins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);

  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    bulletin_id: "",
    category: categoryOptions[0],
    title: "",
    subtitle: "",
    author_name: user?.fullName || "",
    coauthor_name: "",
    designation: "",
    organization: "",
    author_email: user?.email || "",
    linkedin_url: "",
    keywords: "",
    abstract: "",
    content: "",
    reference_list: "",
    supporting_notes: "",
    coi_details: "",
    declarations: [false, false, false, false],
    attachments: [],
  });
  const [esignOpen, setEsignOpen] = useState(false);
  const [esignLoading, setEsignLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [aRes, bRes, cRes] = await Promise.all([
        getArticles(),
        getBulletins(),
        getCalls().catch(() => ({ calls: [] })),
      ]);
      setArticles(aRes.articles || []);
      const openCallBulletinIds = new Set(
        (cRes.calls || []).filter((c) => c.status === "Open" && c.bulletin_id).map((c) => Number(c.bulletin_id))
      );
      const acceptedCallBulletinIds = new Set(
        (cRes.calls || [])
          .filter((c) => c.bulletin_id && c.responses?.[user?.username]?.status === "Accepted")
          .map((c) => Number(c.bulletin_id))
      );
      const eligible = (bRes.bulletins || [])
        .filter((b) => !["Published", "Archived"].includes(b.status))
        .map((b) => ({
          ...b,
          hasOpenCall: openCallBulletinIds.has(Number(b.id)),
          hasAcceptedInvite: acceptedCallBulletinIds.has(Number(b.id)),
        }))
        .sort((a, b) => Number(b.hasAcceptedInvite) - Number(a.hasAcceptedInvite) || Number(b.status === "Open for Submissions") - Number(a.status === "Open for Submissions"));

      setBulletins(eligible);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const prefill = sessionStorage.getItem("qlb-prefill-bulletin");
    if (prefill && bulletins.length > 0 && canAuthor) {
      sessionStorage.removeItem("qlb-prefill-bulletin");
      setEditingId(null);
      setError("");
      setForm((prev) => ({
        ...prev,
        bulletin_id: prefill,
        author_name: user?.fullName || "",
        author_email: user?.email || "",
        coi_details: prev.coi_details || "None declared",
      }));
      setShowEditor(true);
    }
  }, [bulletins]);

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const isMine = a.owner_user_id === user?.id || a.author_email === user?.email;
      const mOwner = mode === "mine" ? isMine : true;
      const mStatus = statusFilter === "All" || a.status === statusFilter;
      const mSearch = `${a.ref_code || ""} ${a.title} ${a.author_name || ""} ${a.category || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return mOwner && mStatus && mSearch;
    });
  }, [articles, search, statusFilter, mode, user]);

  const openNew = () => {
    setEditingId(null);
    setError("");
    setForm({
      bulletin_id: bulletins[0]?.id ? String(bulletins[0].id) : "",
      category: categoryOptions[0],
      title: "",
      subtitle: "",
      author_name: user?.fullName || "",
      coauthor_name: "",
      designation: "",
      organization: "",
      author_email: user?.email || "",
      linkedin_url: "",
      keywords: "",
      abstract: "",
      content: "",
      reference_list: "",
      supporting_notes: "",
      coi_details: "None declared",
      declarations: [false, false, false, false],
      attachments: [],
    });
    setShowEditor(true);
  };

  const openEdit = (a) => {
    setEditingId(a.id);
    setError("");
    setForm({
      bulletin_id: a.bulletin_id ? String(a.bulletin_id) : "",
      category: a.category || categoryOptions[0],
      title: a.title || "",
      subtitle: a.subtitle || "",
      author_name: a.author_name || user?.fullName || "",
      coauthor_name: a.coauthor_name || "",
      designation: a.designation || "",
      organization: a.organization || "",
      author_email: a.author_email || user?.email || "",
      linkedin_url: a.linkedin_url || "",
      keywords: a.keywords || "",
      abstract: a.abstract || "",
      content: a.content || "",
      reference_list: a.reference_list || "",
      supporting_notes: a.supporting_notes || "",
      coi_details: a.coi_details || "",
      declarations: Array.isArray(a.declarations) ? a.declarations : [false, false, false, false],
      attachments: a.attachments || [],
    });
    setSelectedArticle(null);
    setShowEditor(true);
  };

  const handleFileUpload = async (e) => {
    const files = [...e.target.files];
    for (const file of files) {
      if (file.size > 3 * 1024 * 1024) {
        alert(`${file.name} exceeds the 3 MB per-file limit.`);
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setForm((prev) => ({
          ...prev,
          attachments: [
            ...prev.attachments,
            {
              file_name: file.name,
              mime_type: file.type || "application/octet-stream",
              file_size: file.size,
              file_data: reader.result,
            },
          ],
        }));
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const handleSaveDraft = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { ...form, submit: false };
      const res = editingId ? await updateArticle(editingId, payload) : await createArticle(payload);
      setToast(res.message);
      setShowEditor(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const triggerSubmitForReview = () => {
    setError("");
    if (
      !form.bulletin_id ||
      !form.title.trim() ||
      !form.abstract.trim() ||
      !stripHtmlText(form.content) ||
      !form.reference_list.trim() ||
      !form.coi_details.trim()
    ) {
      setError("Complete Bulletin, Title, Abstract, Article Body, References, and Conflict of Interest before submitting.");
      return;
    }
    if (form.declarations.some((x) => !x)) {
      setError("Please check all four submission declarations before submitting.");
      return;
    }
    setEsignOpen(true);
  };

  const handleESignSubmit = async ({ esign_password, signature_meaning }) => {
    setEsignLoading(true);
    try {
      const payload = {
        ...form,
        submit: true,
        esign_password,
        signature_meaning,
      };
      const res = editingId ? await updateArticle(editingId, payload) : await createArticle(payload);
      setToast(`${res.message} (E-Signature Hash: ${res.esign?.signatureHash?.slice(0, 12)}...)`);
      setEsignOpen(false);
      setShowEditor(false);
      await loadData();
    } finally {
      setEsignLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this draft permanently?")) return;
    try {
      await deleteArticle(id);
      setSelectedArticle(null);
      setToast("Draft deleted.");
      await loadData();
    } catch (err) {
      alert(err.message);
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
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            {mode === "mine" ? "Contributor Workspace" : "Manuscript Drafting"}
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">
            {mode === "mine" ? "My Articles" : "Article Submissions"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Save drafts, attach supporting documents, e-sign declarations, and respond to revision requests.
          </p>
        </div>

        <button
          type="button"
          disabled={!canAuthor}
          title={canAuthor ? "Write new article" : "Only Contributor / Author can create articles"}
          onClick={openNew}
          className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#06686b] disabled:cursor-not-allowed disabled:opacity-45"
        >
          + New Article
        </button>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            type="search"
            placeholder="Search title, reference, author or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[220px] rounded-xl border border-slate-300 px-4 py-2 text-sm outline-none"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none"
          >
            <option value="All">All Status</option>
            {["Draft", "Submitted", "Under Editorial Screening", "Under Technical Review", "Under Fact Checking", "Awaiting Editor-in-Chief Decision", "Revision Requested", "Resubmitted", "Accepted", "Rejected", "Deferred", "Assigned to Bulletin", "Published"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-400">Loading manuscripts...</p>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">No articles found. Click "+ New Article" to begin.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Article</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Bulletin</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((a) => {
                  const isOwner = a.owner_user_id === user?.id || a.author_email === user?.email;
                  const canEdit = canAuthor && isOwner && ["Draft", "Revision Requested", "Deferred"].includes(a.status);
                  return (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedArticle(a)}
                          className="text-left font-bold text-[#087f83] hover:underline"
                        >
                          {a.title}
                        </button>
                        <p className="font-mono text-xs text-slate-400">
                          {a.ref_code || `ART-${a.id}`} · {a.author_name || "Author"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{a.category || "—"}</td>
                      <td className="px-4 py-3 text-slate-600">{a.bulletin_ref || "—"}</td>
                      <td className="px-4 py-3 font-mono text-xs">v{a.current_version || 0}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedArticle(a)}
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          View
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEdit(a)}
                            className="rounded-lg bg-[#087f83] px-3 py-1 text-xs font-semibold text-white"
                          >
                            {a.status === "Revision Requested" ? "Revise & Resubmit" : "Edit"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Article Details & Timeline Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#087f83]">
                  {selectedArticle.ref_code} · {selectedArticle.status}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#10283f]">{selectedArticle.title}</h2>
                {selectedArticle.subtitle && (
                  <p className="mt-0.5 text-sm font-medium text-slate-600">{selectedArticle.subtitle}</p>
                )}
                <p className="mt-1 text-xs text-slate-500">
                  {selectedArticle.author_name}
                  {selectedArticle.designation ? `, ${selectedArticle.designation}` : ""}
                  {selectedArticle.organization ? ` · ${selectedArticle.organization}` : ""}
                  {selectedArticle.coauthor_name ? ` · Co-author: ${selectedArticle.coauthor_name}` : ""}
                </p>
                {selectedArticle.linkedin_url && (
                  <p className="mt-0.5 text-xs">
                    <LinkText text={selectedArticle.linkedin_url} />
                  </p>
                )}
              </div>
              <button onClick={() => setSelectedArticle(null)} className="text-2xl text-slate-400">×</button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => exportArticlePdf(selectedArticle)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10283f] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#193b5c]"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Download / Save PDF
              </button>
              {canAuthor && ["Draft", "Revision Requested", "Deferred"].includes(selectedArticle.status) && (
                <button
                  type="button"
                  onClick={() => openEdit(selectedArticle)}
                  className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white"
                >
                  {selectedArticle.status === "Revision Requested" ? "Edit & Resubmit Revised Version" : "Edit Article"}
                </button>
              )}
              {canAuthor && selectedArticle.status === "Draft" && (
                <button
                  type="button"
                  onClick={() => handleDelete(selectedArticle.id)}
                  className="rounded-xl border border-rose-300 px-4 py-2 text-xs font-semibold text-rose-700"
                >
                  Delete Draft
                </button>
              )}
              {(selectedArticle.versions || []).length > 1 && (
                <button
                  type="button"
                  onClick={() => setCompareOpen(!compareOpen)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  {compareOpen ? "Hide Version Comparison" : "Compare Versions"}
                </button>
              )}
            </div>

            {compareOpen && (selectedArticle.versions || []).length >= 2 && (
              <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-teal-200 bg-teal-50/40 p-4 md:grid-cols-2">
                {selectedArticle.versions.slice(0, 2).map((v) => (
                  <div key={v.id} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-bold text-[#087f83]">Version {v.version_number}</p>
                    <p className="mt-1 text-sm font-bold">{v.title}</p>
                    <div className="mt-2 text-xs text-slate-600">
                      <SafeHtml html={v.content} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 space-y-4 text-sm">
              {selectedArticle.abstract && (
                <div className="rounded-xl border-l-4 border-[#087f83] bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase text-slate-500">Abstract</p>
                  <p className="mt-1 text-slate-700"><LinkText text={selectedArticle.abstract} /></p>
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Manuscript Body</p>
                <div className="mt-1 rounded-xl border border-slate-200 p-4 text-slate-700">
                  <SafeHtml html={selectedArticle.content} />
                </div>
              </div>
              {selectedArticle.reference_list && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">References</p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700"><LinkText text={selectedArticle.reference_list} /></p>
                </div>
              )}
              {selectedArticle.supporting_notes && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-xs font-bold uppercase text-slate-500">About the Author / Supporting Notes</p>
                  <p className="mt-1 whitespace-pre-wrap text-xs text-slate-700"><LinkText text={selectedArticle.supporting_notes} /></p>
                </div>
              )}

              {(selectedArticle.attachments || []).length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Supporting Documents</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedArticle.attachments.map((att) => (
                      <button
                        key={att.id}
                        type="button"
                        onClick={() => handleDownload(att.id)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#087f83] hover:bg-teal-50"
                      >
                        ⬇ {att.file_name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments from reviewers */}
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Editorial Comments</p>
                {(selectedArticle.comments || []).length === 0 ? (
                  <p className="mt-1 text-xs text-slate-400">No editorial comments recorded.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {selectedArticle.comments.map((c) => (
                      <div key={c.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                        <div className="flex justify-between">
                          <span className="font-bold text-[#10283f]">
                            {c.section_name} · {c.author_name} ({c.author_role})
                          </span>
                          <span className={c.is_resolved ? "text-emerald-700 font-bold" : "text-amber-700 font-bold"}>
                            {c.is_resolved ? "Resolved" : "Open"}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-700"><LinkText text={c.comment_text} /></p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Workflow & E-Sign History */}
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Review Timeline & E-Signatures</p>
                <ul className="mt-2 space-y-2 border-l-2 border-teal-200 pl-4">
                  {(selectedArticle.history || []).slice().reverse().map((h, i) => (
                    <li key={i} className="text-xs">
                      <span className="font-bold text-[#10283f]">{h.message}</span>
                      <span className="ml-2 text-slate-400">
                        {h.by} · {h.at ? new Date(h.at).toLocaleString() : ""}
                      </span>
                      {h.note && <p className="mt-0.5 text-slate-600">{h.note}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Write / Edit Article Modal */}
      {showEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-xl font-bold text-[#10283f]">
                {editingId ? "Edit Manuscript" : "Write New Article"}
              </h3>
              <button onClick={() => setShowEditor(false)} className="text-2xl text-slate-400">×</button>
            </div>

            <form onSubmit={handleSaveDraft} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Linked Bulletin *</label>
                  <Select
                    value={form.bulletin_id}
                    onChange={(e) => setForm({ ...form, bulletin_id: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    <option value="">Select open bulletin</option>
                    {bulletins.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.ref_code || `BLQ-${b.id}`} · {b.bulletin_title || b.theme} ({b.hasAcceptedInvite ? "Accepted Invitation" : b.hasOpenCall ? "Open Invitation" : b.status})
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Category *</label>
                  <Select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    {categoryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                  </Select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Article Title *</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                    placeholder="Enter main article title"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Article Subtitle</label>
                  <input
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="Optional subtitle (e.g. Why Pharma Must Fix Systems, Not Just People)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Author Name *</label>
                  <input
                    value={form.author_name}
                    onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Co-Author Name</label>
                  <input
                    value={form.coauthor_name}
                    onChange={(e) => setForm({ ...form, coauthor_name: e.target.value })}
                    placeholder="Optional co-author"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Designation / Role</label>
                  <input
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    placeholder="e.g. Chief Technology Officer / Managing Director"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Organization</label>
                  <input
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Author LinkedIn URL</label>
                  <LinkInput
                    placeholder="https://www.linkedin.com/in/..."
                    value={form.linkedin_url}
                    onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    value={form.author_email}
                    onChange={(e) => setForm({ ...form, author_email: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Keywords</label>
                  <input
                    value={form.keywords}
                    onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                    placeholder="e.g. GMP, CAPA, Data Integrity"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Abstract *</label>
                  <LinkInput
                    multiline
                    rows={3}
                    value={form.abstract}
                    onChange={(e) => setForm({ ...form, abstract: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Article Body *</label>
                  <RichTextEditor
                    key={editingId || "new-article"}
                    value={form.content}
                    onChange={(nextHtml) => setForm((prev) => ({ ...prev, content: nextHtml }))}
                    placeholder="Write your full manuscript here..."
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">References *</label>
                  <LinkInput
                    multiline
                    rows={3}
                    value={form.reference_list}
                    onChange={(e) => setForm({ ...form, reference_list: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Conflict of Interest Details *</label>
                  <LinkInput
                    value={form.coi_details}
                    onChange={(e) => setForm({ ...form, coi_details: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">About the Author / Editorial Bio</label>
                  <LinkInput
                    multiline
                    rows={2}
                    placeholder="Short author biography or editorial notes (optional)"
                    value={form.supporting_notes}
                    onChange={(e) => setForm({ ...form, supporting_notes: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Supporting Documents (PDF, DOCX, Images, up to 3 MB each)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                    onChange={handleFileUpload}
                    className="block w-full text-xs text-slate-600"
                  />
                  {form.attachments.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {form.attachments.map((att, idx) => (
                        <span key={idx} className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-2.5 py-1 text-xs">
                          {att.file_name}
                          {!att.id && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((p) => ({
                                  ...p,
                                  attachments: p.attachments.filter((_, i) => i !== idx),
                                }))
                              }
                              className="text-rose-600 font-bold"
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-2 text-xs font-bold uppercase text-slate-600">Submission Declarations</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {declarationsList.map((label, idx) => (
                      <label key={label} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={!!form.declarations[idx]}
                          onChange={(e) => {
                            const next = [...form.declarations];
                            next[idx] = e.target.checked;
                            setForm({ ...form, declarations: next });
                          }}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setShowEditor(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl border border-[#087f83] px-4 py-2 text-sm font-semibold text-[#087f83]">
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={triggerSubmitForReview}
                  className="rounded-xl bg-[#087f83] px-5 py-2 text-sm font-semibold text-white hover:bg-[#06686b]"
                >
                  E-Sign & Submit for Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ESignModal
        isOpen={esignOpen}
        onClose={() => setEsignOpen(false)}
        onConfirm={handleESignSubmit}
        loading={esignLoading}
        actionTitle="E-Sign & Submit Manuscript for Review"
        defaultMeaning="I confirm this manuscript is original work and submit it for editorial review."
      />
    </div>
  );
}
