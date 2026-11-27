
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
      },
    ],
    versions: [{ version: 1, date: "05 Nov 2026" }],
  },
];

const statusClasses = {
  "Awaiting Editor-in-Chief Decision":
    "bg-amber-50 text-amber-700 border-amber-200",
  Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
  Deferred: "bg-slate-100 text-slate-600 border-slate-200",
  "Revision Requested":
    "bg-orange-50 text-orange-700 border-orange-200",
  "Further Review Requested":
    "bg-violet-50 text-violet-700 border-violet-200",
};

function StatusPill({ value }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-bold ${statusClasses[value] || "bg-slate-100 text-slate-600 border-slate-200"}`}
    >
      {value}
    </span>
  );
}

function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}

function SectionTitle({ children }) {
  return (
    <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
      {children}
    </h3>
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
  const [notice, setNotice] = useState("");

  const selectedArticle = articles.find(
    (article) => article.id === selectedId
  );

  const filteredArticles = useMemo(() => {
    let result = articles.filter((article) => {
      const query = search.toLowerCase();

      const matchesSearch =
        article.title.toLowerCase().includes(query) ||
        article.ref.toLowerCase().includes(query) ||
        article.author.toLowerCase().includes(query);

      const matchesIssue =
        issueFilter === "All issues" ||
        article.issue === issueFilter;

      const matchesCategory =
        categoryFilter === "All categories" ||
        article.category === categoryFilter;

      const matchesReviewer =
        reviewerFilter === "All reviewers" ||
        article.reviewer === reviewerFilter;

      return (
        matchesSearch &&
        matchesIssue &&
        matchesCategory &&
        matchesReviewer
      );
    });

    if (sort === "Oldest first") {
      result = [...result].reverse();
    }

    return result;
  }, [
    articles,
    search,
    issueFilter,
    categoryFilter,
    reviewerFilter,
    sort,
  ]);

  const pendingAcceptance = articles.filter(
    (a) => a.status === "Awaiting Editor-in-Chief Decision"
  ).length;

  const awaitingRevision = 1;
  const acceptedCount =
    6 + articles.filter((a) => a.status === "Accepted").length -
    initialArticles.filter((a) => a.status === "Accepted").length;
  const rejectedDeferred = articles.filter(
    (a) => ["Rejected", "Deferred"].includes(a.status)
  ).length;

  function chooseDecision(value) {
    setDecision(value);
    setComments("");
    setDeferIssue("");
    setNotice("");
  }

  function cancelDecision() {
    setDecision("");
    setComments("");
    setDeferIssue("");
    setNotice("");
  }

  function recordDecision(event) {
    event.preventDefault();

    if (!selectedArticle || !decision) return;

    if (
      ["Rejected", "Deferred", "Revision Requested", "Further Review Requested"].includes(decision) &&
      !comments.trim()
    ) {
      setNotice("Please enter comments for this decision.");
      return;
    }

    if (decision === "Deferred" && !deferIssue) {
      setNotice("Please select an issue before deferring this article.");
      return;
    }

    if (decision === "Accepted") {
      if (!selectedArticle.checks.every(Boolean)) {
        setNotice("Complete all verification checks before accepting.");
        return;
      }

      const unresolved = selectedArticle.comments.some(
        (comment) => !comment.resolved
      );

      if (unresolved) {
        setNotice("Resolve all open comments before accepting.");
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

    setArticles((previous) =>
      previous.map((article) =>
        article.id === selectedArticle.id
          ? {
              ...article,
              status: decision,
              history: [
                ...article.history,
                {
                  action: actionLabels[decision],
                  by: "Editor-in-Chief",
                  date: new Date().toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }),
                  detail:
                    comments +
                    (decision === "Deferred"
                      ? ` | Issue: ${deferIssue}`
                      : ""),
                },
              ],
            }
          : article
      )
    );

    setNotice("Final decision recorded successfully.");
    cancelDecision();
  }

  const decisionOptions = [
    {
      value: "Accepted",
      label: "Accept for publication",
      description: "Approve this article for publication.",
      style:
        "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
    },
    {
      value: "Rejected",
      label: "Reject",
      description: "Decline the article with a reason.",
      style: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100",
    },
    {
      value: "Deferred",
      label: "Defer",
      description: "Move the decision to a future issue.",
      style: "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    },
    {
      value: "Revision Requested",
      label: "Request revision",
      description: "Ask the author to revise and resubmit.",
      style:
        "border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100",
    },
    {
      value: "Further Review Requested",
      label: "Request further review",
      description: "Send the article back for additional review.",
      style:
        "border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100",
    },
  ];

  return (
    <div className="min-h-screen space-y-5 pb-10 text-slate-800">

      {/* Page heading */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#10283f] via-[#173d55] to-[#176b70] p-6 text-white shadow-lg">
        <div className="relative z-10">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-teal-200">
            <span className="h-2 w-2 rounded-full bg-teal-300" />
            Editorial Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            Editor-in-Chief Approval
          </h1>

          <p className="mt-2 text-sm text-slate-200">
            Review submissions awaiting Uday Sir’s decision.
          </p>
        </div>

        <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-teal-400/10 blur-3xl" />
      </div>

      {/* Prototype metrics */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Pending acceptance",
            value: pendingAcceptance,
            icon: "◷",
            color: "bg-amber-50 text-amber-700",
          },
          {
            label: "Awaiting revision",
            value: awaitingRevision,
            icon: "↻",
            color: "bg-orange-50 text-orange-700",
          },
          {
            label: "Accepted",
            value: acceptedCount,
            icon: "✓",
            color: "bg-emerald-50 text-emerald-700",
          },
          {
            label: "Rejected / deferred",
            value: rejectedDeferred,
            icon: "×",
            color: "bg-rose-50 text-rose-700",
          },
        ].map((item) => (
          <Panel key={item.label} className="p-4 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {item.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-[#10283f]">
                  {item.value}
                </p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${item.color}`}>
                {item.icon}
              </div>
            </div>
          </Panel>
        ))}
      </div>

      {/* Issue readiness */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-100 bg-teal-50/70 px-4 py-3">
        <p className="text-sm font-semibold text-teal-900">
          BLQ-006 · 61% issue workflow readiness
        </p>
        <button
          type="button"
          className="text-xs font-bold text-teal-800 underline underline-offset-4"
          onClick={() => setNotice("Issue history is available in Bulletin Management.")}
        >
          Issue history
        </button>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-teal-100 bg-teal-50 px-4 py-3 text-sm text-teal-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="font-bold"
          >
            ×
          </button>
        </div>
      )}

      {/* Filters */}
      <Panel className="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search article number or title…"
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          />

          <select
            value={issueFilter}
            onChange={(e) => setIssueFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-teal-500"
          >
            <option>All issues</option>
            <option value="BLQ-006">BLQ-006 · Quality in Everyday Practice</option>
            <option value="BLQ-004">BLQ-004 · From Capability to Culture</option>
            <option value="BLQ-005">BLQ-005 · Quality in everyday practice</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-teal-500"
          >
            <option>All categories</option>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>

          <select
            value={reviewerFilter}
            onChange={(e) => setReviewerFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-teal-500"
          >
            <option>All reviewers</option>
            <option>Stage queue</option>
            <option>Demo Contributor</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-teal-500"
          >
            <option>Newest first</option>
            <option>Oldest first</option>
          </select>
        </div>
      </Panel>

      {/* Three-column review workspace */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[0.82fr_1.35fr_1fr]">

        {/* Review queue */}
        <Panel className="overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-4">
            <h2 className="font-bold text-[#10283f]">Review queue</h2>
            <p className="mt-1 text-xs text-slate-500">
              Submissions awaiting your decision
            </p>
          </div>

          <div className="space-y-2 p-3">
            {filteredArticles.length ? (
              filteredArticles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(article.id);
                    cancelDecision();
                    setNotice("");
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    selectedId === article.id
                      ? "border-teal-400 bg-teal-50/70 shadow-sm"
                      : "border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <p className="text-sm font-bold leading-5 text-[#10283f]">
                    {article.title}
                  </p>
                  <p className="mt-2 text-[10px] font-semibold text-teal-700">
                    {article.ref}
                  </p>
                  <div className="mt-2">
                    <StatusPill value={article.status} />
                  </div>
                </button>
              ))
            ) : (
              <p className="px-3 py-8 text-center text-xs text-slate-500">
                No matching submissions.
              </p>
            )}
          </div>
        </Panel>

        {/* Article details */}
        <Panel className="overflow-hidden">
          {selectedArticle ? (
            <>
              <div className="border-b border-slate-100 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-teal-700">
                    {selectedArticle.ref}
                  </span>
                  <StatusPill value={selectedArticle.status} />
                </div>

                <h2 className="mt-3 text-lg font-bold leading-7 text-[#10283f]">
                  {selectedArticle.title}
                </h2>

                <p className="mt-2 text-xs text-slate-500">
                  {selectedArticle.author} · {selectedArticle.category}
                </p>

                <span className="mt-3 inline-flex rounded-md bg-amber-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-700">
                  Sample data
                </span>
              </div>

              <div className="space-y-5 p-4">
                <div>
                  <SectionTitle>Abstract</SectionTitle>
                  <p className="rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                    {selectedArticle.abstract}
                  </p>
                </div>

                <div>
                  <SectionTitle>Article content</SectionTitle>
                  <div className="space-y-3 rounded-xl border border-slate-100 p-3 text-sm leading-7 text-slate-600">
                    {selectedArticle.body.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </div>

                <div>
                  <SectionTitle>References</SectionTitle>
                  <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                    {selectedArticle.references.map((reference, index) => (
                      <p key={index}>• {reference}</p>
                    ))}
                  </div>
                </div>

                <div>
                  <SectionTitle>Version history</SectionTitle>
                  {selectedArticle.versions.map((version) => (
                    <div
                      key={version.version}
                      className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-700">
                          Version {version.version}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          {version.date}
                        </p>
                      </div>
                      <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                        Current
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-sm text-slate-500">
              Select a submission to inspect its current version.
            </div>
          )}
        </Panel>

        {/* Review controls */}
        <Panel className="overflow-hidden">
          {selectedArticle ? (
            <>
              <div className="border-b border-slate-100 p-4">
                <h2 className="font-bold text-[#10283f]">Review controls</h2>
                <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  Assigned reviewer:{" "}
                  <strong>{selectedArticle.reviewer}</strong>
                </p>
              </div>

              <div className="space-y-5 p-4">
                <div>
                  <SectionTitle>Verification checklist</SectionTitle>
                  <div className="space-y-2">
                    {checks.map((check, index) => (
                      <div
                        key={check}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-3"
                      >
                        <span className="text-xs leading-5 text-slate-600">
                          {check}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${
                            selectedArticle.checks[index]
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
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
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => chooseDecision(option.value)}
                          className={`w-full rounded-xl border p-3 text-left transition ${option.style} ${
                            decision === option.value
                              ? "ring-2 ring-teal-500 ring-offset-2"
                              : ""
                          }`}
                        >
                          <p className="text-xs font-bold">{option.label}</p>
                          <p className="mt-1 text-[10px] opacity-75">
                            {option.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                      Final decision recorded:{" "}
                      <strong>{selectedArticle.status}</strong>
                    </div>
                  )}

                  {decision && (
                    <form
                      onSubmit={recordDecision}
                      className="mt-4 space-y-3 rounded-xl border border-teal-100 bg-teal-50/40 p-3"
                    >
                      <label className="block text-xs font-bold text-slate-700">
                        Decision comments
                        {decision !== "Accepted" && (
                          <span className="text-rose-500"> *</span>
                        )}
                      </label>

                      <textarea
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        rows={4}
                        required={decision !== "Accepted"}
                        placeholder="Enter decision notes..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs leading-6 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                      />

                      {decision === "Deferred" && (
                        <div>
                          <label className="text-xs font-bold text-slate-700">
                            Select issue <span className="text-rose-500">*</span>
                          </label>
                          <select
                            required
                            value={deferIssue}
                            onChange={(e) => setDeferIssue(e.target.value)}
                            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-teal-500"
                          >
                            <option value="">Choose issue</option>
                            <option value="BLQ-006">BLQ-006</option>
                            <option value="BLQ-007">BLQ-007</option>
                            <option value="BLQ-008">BLQ-008</option>
                          </select>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full rounded-xl bg-[#173d50] px-4 py-3 text-xs font-bold text-white transition hover:bg-teal-700"
                      >
                        Confirm Decision
                      </button>

                      <button
                        type="button"
                        onClick={cancelDecision}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>

                <div>
                  <SectionTitle>Comments</SectionTitle>
                  {selectedArticle.comments.length ? (
                    selectedArticle.comments.map((comment, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-slate-100 p-3 text-xs text-slate-600"
                      >
                        {comment.text}
                      </div>
                    ))
                  ) : (
                    <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                      No editorial comments.
                    </p>
                  )}
                </div>

                <div>
                  <SectionTitle>Workflow history</SectionTitle>
                  <div className="space-y-4 border-l-2 border-slate-200 pl-4">
                    {selectedArticle.history.map((item, index) => (
                      <div key={index} className="relative">
                        <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-teal-500 ring-2 ring-teal-100" />
                        <p className="text-xs font-bold text-slate-700">
                          {item.action}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {item.by} · {item.date}
                        </p>
                        {item.detail && (
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {item.detail}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-sm text-slate-500">
              Review controls appear with a submission.
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
