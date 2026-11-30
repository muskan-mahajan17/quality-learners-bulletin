import { useMemo, useState } from "react";

const categories = [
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

const checks = [
  "Formatting checked",
  "Technical accuracy assessed",
  "References checked",
  "Sources verified",
  "Conflict of interest checked",
];

const issueOptions = [
  { value: "BLQ-006", label: "BLQ-006 · Quality in Everyday Practice" },
  { value: "BLQ-004", label: "BLQ-004 · From Capability to Culture" },
  { value: "BLQ-005", label: "BLQ-005 · Quality in Everyday Practice" },
  { value: "BLQ-007", label: "BLQ-007 · Upcoming issue" },
  { value: "BLQ-008", label: "BLQ-008 · Upcoming issue" },
];

const initialArticles = [
  {
    id: "ART-004",
    ref: "ART-004",
    issue: "BLQ-006",
    title: "Documenting assumptions in a case review",
    category: "Scientific Review",
    author: "Demo Contributor",
    reviewer: "Stage queue",
    status: "Awaiting Editor-in-Chief Decision",
    abstract: "A demonstration article about the editorial process.",
    body: [
      "Document the intended audience, the decision under review and the evidence available. A clear handoff makes these details easy to find.",
      "Record what changed and why.",
    ],
    references: ["Internal demonstration material."],
    checks: [true, true, true, true, true],
    comments: [],
    history: [
      {
        action: "Sample workflow record initialized",
        by: "Demo Contributor",
        date: "05 Nov 2026",
        detail: "Demonstration record; replace with live API data when connected.",
      },
    ],
    versions: [
      {
        version: 1,
        date: "05 Nov 2026",
        title: "Documenting assumptions in a case review",
        abstract: "A demonstration article about the editorial process.",
        body: [
          "Document the intended audience, the decision under review and the evidence available. A clear handoff makes these details easy to find.",
          "Record what changed and why.",
        ],
        references: ["Internal demonstration material."],
      },
    ],
  },
];

const statusClasses = {
  "Awaiting Editor-in-Chief Decision":
    "border-amber-200 bg-amber-50 text-amber-800",
  Accepted: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Rejected: "border-rose-200 bg-rose-50 text-rose-800",
  Deferred: "border-slate-200 bg-slate-100 text-slate-700",
  "Revision Requested": "border-orange-200 bg-orange-50 text-orange-800",
  "Further Review Requested": "border-violet-200 bg-violet-50 text-violet-800",
};

const decisionOptions = [
  {
    value: "Accepted",
    label: "Accept for publication",
    description: "Approve this article for publication.",
    icon: "✓",
    style: "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
  },
  {
    value: "Rejected",
    label: "Reject",
    description: "Decline the article with a recorded reason.",
    icon: "×",
    style: "border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100",
  },
  {
    value: "Deferred",
    label: "Defer",
    description: "Move the decision to a future bulletin issue.",
    icon: "◷",
    style: "border-slate-200 bg-white text-slate-800 hover:bg-slate-50",
  },
  {
    value: "Revision Requested",
    label: "Request revision",
    description: "Return the article to the author for revision.",
    icon: "↻",
    style: "border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100",
  },
  {
    value: "Further Review Requested",
    label: "Request further review",
    description: "Send the article back for an additional review stage.",
    icon: "↗",
    style: "border-violet-200 bg-violet-50 text-violet-900 hover:bg-violet-100",
  },
];

function todayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusPill({ value }) {
  return (
    <span
      className={`inline-flex max-w-full items-center rounded-full border px-3 py-1 text-[10px] font-bold ${
        statusClasses[value] || "border-slate-200 bg-slate-100 text-slate-700"
      }`}
    >
      {value}
    </span>
  );
}

function Panel({ children, className = "" }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-slate-200/90 bg-white shadow-[0_4px_18px_rgba(16,40,63,0.045)] ${className}`}
    >
      {children}
    </section>
  );
}

function SectionTitle({ children, action }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-500">
        {children}
      </h3>
      {action}
    </div>
  );
}

function SmallButton({ children, onClick, variant = "default", disabled = false }) {
  const variants = {
    default: "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
    navy: "border-[#173653] bg-[#173653] text-white hover:bg-[#244765]",
    soft: "border-[#dce6ef] bg-[#f3f7fb] text-[#173653] hover:bg-[#eaf1f7]",
    danger: "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
  };
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-9 items-center justify-center rounded-lg border px-3 py-2 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]}`}
    >
      {children}
    </button>
  );
}

function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
      {children}
    </div>
  );
}

export default function EditorInChiefApproval() {
  const [articles, setArticles] = useState(initialArticles);
  const [selectedId, setSelectedId] = useState("ART-004");
  const [search, setSearch] = useState("");
  const [issueFilter, setIssueFilter] = useState("All issues");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [reviewerFilter, setReviewerFilter] = useState("All reviewers");
  const [sort, setSort] = useState("Newest first");
  const [decision, setDecision] = useState("");
  const [comments, setComments] = useState("");
  const [deferIssue, setDeferIssue] = useState("");
  const [notice, setNotice] = useState(null);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentSection, setCommentSection] = useState("Main article body");
  const [quotedText, setQuotedText] = useState("");
  const [commentText, setCommentText] = useState("");
  const [assignReviewer, setAssignReviewer] = useState("");
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareA, setCompareA] = useState("1");
  const [compareB, setCompareB] = useState("1");

  const selectedArticle = articles.find((article) => article.id === selectedId);

  // The Chief Approval queue contains only articles at the final-decision stage,
  // matching the role-specific queue in sir's prototype.
  const pendingArticles = useMemo(
    () => articles.filter((article) => article.status === "Awaiting Editor-in-Chief Decision"),
    [articles]
  );

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase();
    let result = pendingArticles.filter((article) => {
      const matchesSearch =
        article.title.toLowerCase().includes(query) ||
        article.ref.toLowerCase().includes(query) ||
        article.author.toLowerCase().includes(query);
      const matchesIssue = issueFilter === "All issues" || article.issue === issueFilter;
      const matchesCategory =
        categoryFilter === "All categories" || article.category === categoryFilter;
      const matchesReviewer =
        reviewerFilter === "All reviewers" || article.reviewer === reviewerFilter;
      return matchesSearch && matchesIssue && matchesCategory && matchesReviewer;
    });
    if (sort === "Oldest first") result = [...result].reverse();
    return result;
  }, [pendingArticles, search, issueFilter, categoryFilter, reviewerFilter, sort]);

  const pendingAcceptance = pendingArticles.length;
  const awaitingRevision = articles.filter((article) => article.status === "Revision Requested").length;
  const acceptedCount = articles.filter((article) => article.status === "Accepted").length;
  const rejectedDeferred = articles.filter((article) => ["Rejected", "Deferred"].includes(article.status)).length;
  const reviewerOptions = [...new Set(articles.map((article) => article.reviewer).filter(Boolean))];

    function showNotice(message, type = "info") {
    setNotice({ message, type });
  }

  function clearDecision() {
    setDecision("");
    setComments("");
    setDeferIssue("");
  }

  function chooseDecision(value) {
    setDecision(value);
    setComments("");
    setDeferIssue("");
    setNotice(null);
  }

  function selectArticle(id) {
    setSelectedId(id);
    clearDecision();
    setShowCommentForm(false);
    setShowAssignForm(false);
    setNotice(null);
  }

  function recordDecision(event) {
    event.preventDefault();
    if (!selectedArticle || !decision) return;

    const commentRequired = [
      "Rejected",
      "Deferred",
      "Revision Requested",
      "Further Review Requested",
    ].includes(decision);

    if (commentRequired && !comments.trim()) {
      showNotice("Please enter decision comments before recording this decision.", "error");
      return;
    }

    if (decision === "Deferred" && !deferIssue) {
      showNotice("Please select an issue before deferring this article.", "error");
      return;
    }

    if (decision === "Accepted") {
      if (!selectedArticle.checks.every(Boolean)) {
        showNotice("Complete all five verification checks before accepting this article.", "error");
        return;
      }
      const unresolved = selectedArticle.comments.some((comment) => !comment.resolved);
      if (unresolved) {
        showNotice("Resolve all open comments on the current version before accepting.", "error");
        return;
      }
      const currentVersion = selectedArticle.versions.find(
        (version) => version.version === Math.max(...selectedArticle.versions.map((item) => item.version))
      );
      if (!currentVersion) {
        showNotice("The current submitted article version is missing.", "error");
        return;
      }
    }

    const actionLabels = {
      Accepted: "Article accepted for publication",
      Rejected: "Article rejected",
      Deferred: "Article deferred",
      "Revision Requested": "Revision requested",
      "Further Review Requested": "Further review requested",
    };

    const detail = [comments.trim(), decision === "Deferred" ? `Proposed issue: ${deferIssue}` : ""]
      .filter(Boolean)
      .join(" · ");

    setArticles((previous) =>
      previous.map((article) =>
        article.id === selectedArticle.id
          ? {
              ...article,
              status: decision,
              acceptedVersion:
                decision === "Accepted"
                  ? Math.max(...article.versions.map((version) => version.version))
                  : article.acceptedVersion,
              deferredTo: decision === "Deferred" ? deferIssue : article.deferredTo,
              history: [
                ...article.history,
                {
                  action: actionLabels[decision],
                  by: "Editor-in-Chief",
                  date: todayLabel(),
                  detail: detail || "Final decision recorded.",
                },
              ],
            }
          : article
      )
    );

    showNotice("Final decision recorded successfully in this page session.", "success");
    clearDecision();
  }

  function addAnchoredComment(event) {
    event.preventDefault();
    if (!selectedArticle || !commentText.trim()) {
      showNotice("Enter a review comment before saving.", "error");
      return;
    }
    const newComment = {
      id: `COMMENT-${Date.now()}`,
      section: commentSection,
      quote: quotedText.trim(),
      text: commentText.trim(),
      by: "Editor-in-Chief",
      date: todayLabel(),
      resolved: false,
      version: Math.max(...selectedArticle.versions.map((version) => version.version)),
    };
    setArticles((previous) =>
      previous.map((article) =>
        article.id === selectedArticle.id
          ? { ...article, comments: [...article.comments, newComment], history: [...article.history, {
              action: "Editorial comment added",
              by: "Editor-in-Chief",
              date: todayLabel(),
              detail: `${commentSection}${quotedText.trim() ? ` · “${quotedText.trim()}”` : ""}`,
            }] }
          : article
      )
    );
    setCommentText("");
    setQuotedText("");
    setShowCommentForm(false);
    showNotice("Anchored editorial comment added.", "success");
  }

  function resolveComment(commentId) {
    setArticles((previous) =>
      previous.map((article) =>
        article.id === selectedId
          ? {
              ...article,
              comments: article.comments.map((comment) =>
                comment.id === commentId ? { ...comment, resolved: true } : comment
              ),
              history: [...article.history, {
                action: "Editorial comment resolved",
                by: "Editor-in-Chief",
                date: todayLabel(),
                detail: "A current-version comment was marked resolved.",
              }],
            }
          : article
      )
    );
    showNotice("Comment marked as resolved.", "success");
  }

  function saveReviewer(event) {
    event.preventDefault();
    if (!selectedArticle || !assignReviewer.trim()) {
      showNotice("Enter a reviewer name to assign.", "error");
      return;
    }
    setArticles((previous) =>
      previous.map((article) =>
        article.id === selectedId
          ? {
              ...article,
              reviewer: assignReviewer.trim(),
              history: [...article.history, {
                action: "Reviewer assigned",
                by: "Editor-in-Chief",
                date: todayLabel(),
                detail: assignReviewer.trim(),
              }],
            }
          : article
      )
    );
    setShowAssignForm(false);
    setAssignReviewer("");
    showNotice("Reviewer assignment updated locally. Connect the active-contributor API for live assignments.", "success");
  }

  const currentVersionNumber = selectedArticle?.versions?.length
    ? Math.max(...selectedArticle.versions.map((version) => version.version))
    : null;
  const currentVersion = selectedArticle?.versions?.find(
    (version) => version.version === currentVersionNumber
  );
  const openComments = selectedArticle?.comments?.filter((comment) => !comment.resolved) || [];
  const versionList = selectedArticle?.versions || [];
  const versionOne = versionList.find((version) => String(version.version) === compareA) || versionList[0];
  const versionTwo = versionList.find((version) => String(version.version) === compareB) || versionList[0];

  return (
    <div className="min-h-screen space-y-5 pb-10 text-slate-800">
      {/* Page heading */}
      <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-[#10283f] via-[#173653] to-[#244765] p-6 text-white shadow-[0_14px_35px_rgba(16,40,63,0.16)] sm:p-7">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#c8d8e8]">
            <span className="h-2 w-2 rounded-full bg-[#b7d8ce] ring-4 ring-white/10" />
            Editorial Management · Final Stage
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">
            Editor-in-Chief Approval
          </h1>
          <p className="mt-2 max-w-xl text-xs leading-6 text-slate-200 sm:text-sm">
            Review the completed editorial checks, inspect submitted versions and record the final decision.
          </p>
        </div>
        <div className="pointer-events-none absolute -right-12 -top-28 h-72 w-72 rounded-full border-[34px] border-white/[0.055]" />
        <div className="pointer-events-none absolute -bottom-32 right-36 h-64 w-64 rounded-full border border-[#c6ddd9]/20" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-40 w-64 bg-[#a9c8d6]/[0.07] blur-3xl" />
      </div>

      {/* Dynamic workflow metrics */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Pending acceptance", value: pendingAcceptance, icon: "◷", tone: "bg-amber-50 text-amber-700" },
          { label: "Awaiting revision", value: awaitingRevision, icon: "↻", tone: "bg-orange-50 text-orange-700" },
          { label: "Accepted", value: acceptedCount, icon: "✓", tone: "bg-emerald-50 text-emerald-700" },
          { label: "Rejected / deferred", value: rejectedDeferred, icon: "×", tone: "bg-rose-50 text-rose-700" },
        ].map((item) => (
          <Panel key={item.label} className="p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">{item.label}</p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#10283f]">{item.value}</p>
              </div>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold ${item.tone}`}>
                {item.icon}
              </div>
            </div>
          </Panel>
        ))}
      </div>

      {/* Issue context - readiness is a prototype sample value, not calculated by this isolated page */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce6ef] bg-[#f3f7fb] px-4 py-3">
        <div>
          <p className="text-xs font-bold text-[#173653]">{selectedArticle?.issue || "No issue selected"} · Issue workflow readiness</p>
          <p className="mt-1 text-[10px] text-slate-500">61% is the prototype's sample readiness figure.</p>
        </div>
        <SmallButton variant="soft" onClick={() => showNotice("Open Bulletin Management → Issue history to view the complete issue history.")}>Issue history ↗</SmallButton>
      </div>

      {notice && (
        <div className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
          notice.type === "error"
            ? "border-rose-200 bg-rose-50 text-rose-800"
            : notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-[#dce6ef] bg-[#f3f7fb] text-[#29445e]"
        }`} role="status">
          <span>{notice.message}</span>
          <button type="button" onClick={() => setNotice(null)} className="font-extrabold" aria-label="Dismiss message">×</button>
        </div>
      )}
            {/* Filters */}
      <Panel className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#10283f]">Find a submission</h2>
            <p className="mt-1 text-[10px] text-slate-500">Filter articles currently awaiting the Editor-in-Chief decision.</p>
          </div>
          <span className="rounded-full bg-[#edf3f8] px-3 py-1 text-[10px] font-bold text-[#29445e]">{filteredArticles.length} matching</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search article number, title or author…"
            aria-label="Search article number, title or author"
            className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition placeholder:text-slate-400 focus:border-[#54718d] focus:ring-2 focus:ring-[#dce6ef]"
          />
          <select value={issueFilter} onChange={(event) => setIssueFilter(event.target.value)} aria-label="Filter by issue" className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#54718d]">
            <option>All issues</option>
            {issueOptions.map((issue) => <option key={issue.value} value={issue.value}>{issue.label}</option>)}
          </select>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category" className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#54718d]">
            <option>All categories</option>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
          <select value={reviewerFilter} onChange={(event) => setReviewerFilter(event.target.value)} aria-label="Filter by reviewer" className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#54718d]">
            <option>All reviewers</option>
            {reviewerOptions.map((reviewer) => <option key={reviewer}>{reviewer}</option>)}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort submissions" className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#54718d]">
            <option>Newest first</option>
            <option>Oldest first</option>
          </select>
        </div>
      </Panel>

      {/* Three-column review workspace */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[0.82fr_1.38fr_1fr]">
        {/* Queue */}
        <Panel className="overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#10283f]">Review queue</h2>
              <span className="rounded-full bg-[#edf3f8] px-2.5 py-1 text-[10px] font-bold text-[#29445e]">{pendingArticles.length}</span>
            </div>
            <p className="mt-1 text-[10px] leading-5 text-slate-500">Submissions awaiting your final decision.</p>
          </div>
          <div className="max-h-[620px] space-y-2 overflow-y-auto p-3">
            {filteredArticles.length ? filteredArticles.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => selectArticle(article.id)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  selectedId === article.id
                    ? "border-[#6d879f] bg-[#f0f5f9] shadow-sm ring-1 ring-[#dce6ef]"
                    : "border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <p className="text-xs font-bold leading-5 text-[#10283f]">{article.title}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold tracking-wide text-[#48647e]">{article.ref}</span>
                  <span className="text-[9px] text-slate-400">{article.issue}</span>
                </div>
                <div className="mt-2"><StatusPill value={article.status} /></div>
                <p className="mt-2 truncate text-[10px] text-slate-500">{article.author} · {article.category}</p>
              </button>
            )) : (
              <EmptyState>No matching submissions are awaiting a final decision.</EmptyState>
            )}
          </div>
        </Panel>

        {/* Article details */}
        <Panel className="overflow-hidden">
          {selectedArticle ? (
            <>
              <div className="border-b border-slate-100 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold tracking-[0.12em] text-[#48647e]">{selectedArticle.ref} · {selectedArticle.issue}</span>
                  <StatusPill value={selectedArticle.status} />
                </div>
                <h2 className="mt-3 text-lg font-extrabold leading-7 text-[#10283f]">{selectedArticle.title}</h2>
                <p className="mt-2 text-[11px] text-slate-500">{selectedArticle.author} <span className="px-1.5 text-slate-300">·</span> {selectedArticle.category}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-md bg-[#edf3f8] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#36536e]">Sample data</span>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">Current version · v{currentVersionNumber ?? "—"}</span>
                </div>
              </div>

              <div className="space-y-5 p-4 sm:p-5">
                <div>
                  <SectionTitle>Abstract</SectionTitle>
                  <p className="rounded-xl bg-[#f5f8fb] p-3 text-xs leading-6 text-slate-600">{selectedArticle.abstract || "No abstract provided."}</p>
                </div>
                <div>
                  <SectionTitle>Article content</SectionTitle>
                  <div className="space-y-3 rounded-xl border border-slate-100 p-3 text-xs leading-6 text-slate-600">
                    {selectedArticle.body?.length ? selectedArticle.body.map((paragraph, index) => <p key={index}>{paragraph}</p>) : <p>No article content provided.</p>}
                  </div>
                </div>
                <div>
                  <SectionTitle>References</SectionTitle>
                  <div className="space-y-2 rounded-xl bg-[#f5f8fb] p-3 text-xs leading-5 text-slate-600">
                    {selectedArticle.references?.length ? selectedArticle.references.map((reference, index) => <p key={index}><span className="mr-2 font-bold text-[#48647e]">{index + 1}.</span>{reference}</p>) : <p>No references provided.</p>}
                  </div>
                </div>
                <div>
                  <SectionTitle action={
                    <SmallButton variant="soft" onClick={() => {
                      if (versionList.length < 2) {
                        showNotice("Version comparison becomes available when at least two submitted versions exist.");
                        return;
                      }
                      setCompareA(String(versionList[0].version));
                      setCompareB(String(versionList[versionList.length - 1].version));
                      setCompareOpen(true);
                    }}>Compare versions</SmallButton>
                  }>Submitted version history</SectionTitle>
                  <div className="space-y-2">
                    {versionList.length ? [...versionList].sort((a, b) => b.version - a.version).map((version) => (
                      <div key={version.version} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-3">
                        <div>
                          <p className="text-xs font-bold text-slate-700">Version {version.version}</p>
                          <p className="mt-1 text-[10px] text-slate-500">{version.date || "Date not recorded"}</p>
                        </div>
                        <span className={`rounded-lg px-2 py-1 text-[9px] font-bold ${version.version === currentVersionNumber ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          {version.version === currentVersionNumber ? "Current" : "Previous version"}
                        </span>
                      </div>
                    )) : <EmptyState>No submitted versions are available.</EmptyState>}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="p-6"><EmptyState>Select an article from the queue to inspect its details.</EmptyState></div>
          )}
        </Panel>
                {/* Review controls */}
        <Panel className="overflow-hidden">
          {selectedArticle ? (
            <>
              <div className="border-b border-slate-100 p-4">
                <h2 className="text-sm font-bold text-[#10283f]">Review controls</h2>
                <div className="mt-3 rounded-xl bg-[#f3f7fb] px-3 py-3">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-slate-500">Assigned reviewer</p>
                  <p className="mt-1 text-xs font-bold text-[#29445e]">{selectedArticle.reviewer || "Stage queue"}</p>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <SmallButton variant="soft" onClick={() => { setAssignReviewer(selectedArticle.reviewer === "Stage queue" ? "" : selectedArticle.reviewer); setShowAssignForm((value) => !value); }}>Assign reviewer</SmallButton>
                  <SmallButton variant="soft" onClick={() => setShowCommentForm((value) => !value)}>Add anchored comment</SmallButton>
                </div>
                {showAssignForm && (
                  <form onSubmit={saveReviewer} className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                    <label className="block text-[10px] font-bold text-slate-600" htmlFor="reviewer-name">Reviewer name</label>
                    <input id="reviewer-name" list="reviewer-options" value={assignReviewer} onChange={(event) => setAssignReviewer(event.target.value)} placeholder="Enter reviewer name" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#54718d]" />
                    <datalist id="reviewer-options">{reviewerOptions.map((reviewer) => <option key={reviewer} value={reviewer} />)}</datalist>
                    <p className="text-[9px] leading-4 text-slate-400">Demo-only assignment. The active-contributor dropdown in sir's prototype needs Aarti's user API.</p>
                    <div className="flex gap-2"><SmallButton variant="navy">Save assignment</SmallButton><SmallButton onClick={() => setShowAssignForm(false)}>Cancel</SmallButton></div>
                  </form>
                )}
                {showCommentForm && (
                  <form onSubmit={addAnchoredComment} className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                    <label className="block text-[10px] font-bold text-slate-600" htmlFor="comment-section">Article section</label>
                    <select id="comment-section" value={commentSection} onChange={(event) => setCommentSection(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs">
                      {["Title", "Author credits", "Abstract", "Main article body", "References", "Declarations"].map((section) => <option key={section}>{section}</option>)}
                    </select>
                    <label className="block text-[10px] font-bold text-slate-600" htmlFor="quoted-text">Quoted text (optional)</label>
                    <textarea id="quoted-text" rows={2} value={quotedText} onChange={(event) => setQuotedText(event.target.value)} placeholder="Paste the exact text being commented on…" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#54718d]" />
                    <label className="block text-[10px] font-bold text-slate-600" htmlFor="comment-text">Review comment <span className="text-rose-600">*</span></label>
                    <textarea id="comment-text" required rows={3} value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Write your editorial comment…" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#54718d]" />
                    <div className="flex gap-2"><SmallButton variant="navy">Save comment</SmallButton><SmallButton onClick={() => setShowCommentForm(false)}>Cancel</SmallButton></div>
                  </form>
                )}
              </div>

              <div className="space-y-5 p-4">
                <div>
                  <SectionTitle>Verification checklist</SectionTitle>
                  <p className="mb-2 text-[9px] leading-4 text-slate-400">Checklist completion is recorded by the preceding editorial stages. All five checks are required for final acceptance.</p>
                  <div className="space-y-2">
                    {checks.map((check, index) => (
                      <div key={check} className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 px-3 py-3">
                        <span className="text-[10px] leading-5 text-slate-600">{check}</span>
                        <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${selectedArticle.checks[index] ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                          {selectedArticle.checks[index] ? "Complete" : "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <SectionTitle>Final decision</SectionTitle>
                  {selectedArticle.status === "Awaiting Editor-in-Chief Decision" ? (
                    <div className="space-y-2">
                      {decisionOptions.map((option) => (
                        <button key={option.value} type="button" onClick={() => chooseDecision(option.value)} className={`w-full rounded-xl border p-3 text-left transition ${option.style} ${decision === option.value ? "ring-2 ring-[#54718d] ring-offset-2" : ""}`}>
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/80 text-xs font-extrabold">{option.icon}</span>
                            <span><span className="block text-[11px] font-extrabold">{option.label}</span><span className="mt-1 block text-[10px] leading-4 opacity-75">{option.description}</span></span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#f3f7fb] p-3 text-xs text-slate-600">Final decision recorded: <strong className="text-[#173653]">{selectedArticle.status}</strong></div>
                  )}

                  {decision && (
                    <form onSubmit={recordDecision} className="mt-3 space-y-3 rounded-xl border border-[#dce6ef] bg-[#f5f8fb] p-3">
                      <div>
                        <label className="mb-1.5 block text-[10px] font-bold text-slate-700" htmlFor="decision-comments">Decision comments {decision !== "Accepted" && <span className="text-rose-600">*</span>}</label>
                        <textarea id="decision-comments" value={comments} onChange={(event) => setComments(event.target.value)} rows={4} required={decision !== "Accepted"} placeholder="Record the reason or final decision notes…" className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs leading-5 outline-none focus:border-[#54718d] focus:ring-2 focus:ring-[#dce6ef]" />
                      </div>
                      {decision === "Deferred" && (
                        <div>
                          <label className="mb-1.5 block text-[10px] font-bold text-slate-700" htmlFor="defer-issue">Select issue <span className="text-rose-600">*</span></label>
                          <select id="defer-issue" required value={deferIssue} onChange={(event) => setDeferIssue(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#54718d]">
                            <option value="">Choose issue</option>
                            {issueOptions.map((issue) => <option key={issue.value} value={issue.value}>{issue.label}</option>)}
                          </select>
                        </div>
                      )}
                      {decision === "Accepted" && (
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] leading-5 text-slate-600">
                          Acceptance requires all five checks to be complete, no unresolved comments on the current version, and a valid current submitted version.
                          <span className="mt-1 block font-bold text-[#29445e]">{selectedArticle.checks.filter(Boolean).length}/5 checks complete · {openComments.length} open comments</span>
                        </div>
                      )}
                      <SmallButton variant="navy">Confirm decision</SmallButton>
                      <SmallButton onClick={clearDecision}>Cancel</SmallButton>
                    </form>
                  )}
                </div>

                <div>
                  <SectionTitle>Editorial comments <span className="ml-1 normal-case tracking-normal">({selectedArticle.comments.length})</span></SectionTitle>
                  {selectedArticle.comments.length ? (
                    <div className="space-y-2">
                      {selectedArticle.comments.map((comment) => (
                        <div key={comment.id} className="rounded-xl border border-slate-100 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[10px] font-extrabold text-[#29445e]">{comment.section || "Article comment"}</p>
                            <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${comment.resolved ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{comment.resolved ? "Resolved" : "Open"}</span>
                          </div>
                          {comment.quote && <blockquote className="mt-2 border-l-2 border-[#9eb2c5] bg-[#f5f8fb] px-3 py-2 text-[10px] italic leading-5 text-slate-500">“{comment.quote}”</blockquote>}
                          <p className="mt-2 text-[11px] leading-5 text-slate-600">{comment.text}</p>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[9px] text-slate-400">{comment.by || "Reviewer"} · {comment.date || "Date not recorded"} · v{comment.version || currentVersionNumber}</span>
                            {!comment.resolved && comment.version === currentVersionNumber && <SmallButton variant="soft" onClick={() => resolveComment(comment.id)}>Resolve comment</SmallButton>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <EmptyState>No editorial comments have been recorded for this article.</EmptyState>}
                </div>

                <div>
                  <SectionTitle>Workflow history</SectionTitle>
                  {selectedArticle.history?.length ? (
                    <div className="space-y-4 border-l-2 border-[#dce6ef] pl-4">
                      {[...selectedArticle.history].reverse().map((item, index) => (
                        <div key={`${item.action}-${index}`} className="relative">
                          <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#48647e] ring-2 ring-[#e7eef4]" />
                          <p className="text-[10px] font-extrabold text-slate-700">{item.action}</p>
                          <p className="mt-1 text-[9px] text-slate-400">{item.by} · {item.date}</p>
                          {item.detail && <p className="mt-1 text-[10px] leading-5 text-slate-500">{item.detail}</p>}
                        </div>
                      ))}
                    </div>
                  ) : <EmptyState>No workflow history is available.</EmptyState>}
                </div>
              </div>
            </>
          ) : (
            <div className="p-6"><EmptyState>Review controls appear when an article is selected from the queue.</EmptyState></div>
          )}
        </Panel>
      </div>

      {/* Version comparison dialog */}
      {compareOpen && selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#081a2b]/60 p-3 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-labelledby="compare-title" onMouseDown={(event) => { if (event.target === event.currentTarget) setCompareOpen(false); }}>
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
              <div><h2 id="compare-title" className="text-sm font-extrabold text-[#10283f]">Compare submitted versions</h2><p className="mt-1 text-[10px] text-slate-500">{selectedArticle.ref} · {selectedArticle.title}</p></div>
              <button type="button" onClick={() => setCompareOpen(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Close ×</button>
            </div>
            <div className="grid gap-4 p-5 md:grid-cols-2">
              {[{ label: "Version A", value: compareA, set: setCompareA, version: versionOne }, { label: "Version B", value: compareB, set: setCompareB, version: versionTwo }].map((column) => (
                <section key={column.label} className="min-w-0 rounded-xl border border-slate-200 p-4">
                  <label className="mb-2 block text-[10px] font-bold text-slate-500">{column.label}</label>
                  <select value={column.value} onChange={(event) => column.set(event.target.value)} className="mb-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                    {versionList.map((version) => <option key={version.version} value={String(version.version)}>Version {version.version} · {version.date || "Date not recorded"}</option>)}
                  </select>
                  <h3 className="text-xs font-extrabold text-[#10283f]">{column.version?.title || selectedArticle.title}</h3>
                  <p className="mt-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Abstract</p>
                  <p className="mt-1 text-xs leading-5 text-slate-600">{column.version?.abstract || "No abstract stored for this version."}</p>
                  <p className="mt-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Article content</p>
                  <div className="mt-1 space-y-2 text-xs leading-5 text-slate-600">{column.version?.body?.length ? column.version.body.map((paragraph, index) => <p key={index}>{paragraph}</p>) : <p>No content stored for this version.</p>}</div>
                  <p className="mt-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">References</p>
                  <div className="mt-1 space-y-1 text-xs text-slate-600">{column.version?.references?.length ? column.version.references.map((reference, index) => <p key={index}>{index + 1}. {reference}</p>) : <p>No references stored for this version.</p>}</div>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}