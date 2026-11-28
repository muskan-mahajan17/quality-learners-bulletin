
import React, { useMemo, useState } from "react";
import React, { useEffect, useMemo, useState } from "react";

const checks = [
  "Article format and structure verified",
  "Technical accuracy verified",
  "References and citations verified",
  "Sources independently verified",
  "Conflict of interest and declarations checked",
];

const roles = {
  coord: "Editorial Coordinator",
  section: "Section Editor",
  tech: "Technical Reviewer",
  fact: "Fact Checker",
  chief: "Editor-in-Chief",
};

const roleChecks = {
  coord: [0, 4],
  section: [0, 4],
  tech: [1],
  fact: [2, 3],
  chief: [],
};

const rules = {
  Submitted: {
    roles: ["coord", "section"],
    forward: "Under Editorial Screening",
    label: "Start screening",
    to: "section",
  },
  Resubmitted: {
    roles: ["coord", "section"],
    forward: "Under Editorial Screening",
    label: "Screen revised article",
    to: "section",
  },
  "Under Editorial Screening": {
    roles: ["coord", "section"],
    forward: "Under Technical Review",
    label: "Forward for technical review",
    to: "tech",
    need: [0, 4],
    back: "Submitted",
  },
  "Under Technical Review": {
    roles: ["tech"],
    forward: "Under Fact Checking",
    label: "Forward for fact checking",
    to: "fact",
    need: [1],
    back: "Under Editorial Screening",
    backRole: "section",
  },
  "Under Fact Checking": {
    roles: ["fact"],
    forward: "Awaiting Editor-in-Chief Decision",
    label: "Forward to Editor-in-Chief",
    to: "chief",
    need: [2, 3],
    back: "Under Technical Review",
    backRole: "tech",
  },
  "Awaiting Editor-in-Chief Decision": {
    roles: ["chief"],
    back: "Under Technical Review",
    backRole: "tech",
  },
};

const initialArticles = [
  {
    id: "QLB-006",
    issue: "BLQ-006",
    title: "Quality in Everyday Practice",
    author: "Dr. Ananya Sharma",
    category: "Quality Improvement",
    date: "2026-11-24",
    status: "Submitted",
    abstract:
      "An overview of practical quality improvement methods and their application in everyday healthcare settings.",
    content:
      "Quality improvement is a continuous process that focuses on improving patient outcomes, operational efficiency and safety. A structured approach helps healthcare teams identify gaps, evaluate processes and implement measurable improvements.",
    references: "WHO Quality of Care Framework (2024)\nNational Quality Assurance Standards",
    reviewer: "",
    checks: [false, false, false, false, false],
    comments: [],
    history: [
      { action: "Article submitted", by: "Contributor", date: "24 Nov 2026" },
    ],
    versions: [
      {
        version: 1,
        content:
          "Quality improvement is a continuous process that focuses on improving patient outcomes, operational efficiency and safety.",
        date: "24 Nov 2026",
      },
    ],
  },
  {
    id: "QLB-007",
    issue: "BLQ-006",
    title: "Building Safer Healthcare Systems",
    author: "Dr. Rahul Mehta",
    category: "Patient Safety",
    date: "2026-11-23",
    status: "Under Technical Review",
    abstract:
      "Exploring structured safety systems and practical methods for reducing preventable risks.",
    content:
      "Healthcare safety depends on consistent processes, transparent reporting and effective teamwork. Organizations can improve outcomes through structured audits and continuous monitoring.",
    references: "WHO Patient Safety Action Plan",
    reviewer: "Technical Reviewer",
    checks: [true, true, false, false, true],
    comments: [],
    history: [
      { action: "Article submitted", by: "Contributor", date: "23 Nov 2026" },
      { action: "Editorial screening completed", by: "Section Editor", date: "24 Nov 2026" },
      { action: "Forwarded for technical review", by: "Editorial Coordinator", date: "25 Nov 2026" },
    ],
    versions: [
      {
        version: 1,
        content: "Healthcare safety depends on consistent processes and effective teamwork.",
        date: "23 Nov 2026",
      },
    ],
  },
  {
    id: "QLB-008",
    issue: "BLQ-007",
    title: "Evidence Based Quality Management",
    author: "Dr. Priya Verma",
    category: "Research",
    date: "2026-11-22",
    status: "Under Fact Checking",
    abstract:
      "A review of evidence-based methods for quality management and regulatory compliance.",
    content:
      "Evidence-based quality management uses reliable research, validated methods and transparent documentation to improve institutional performance.",
    references: "NABH Standards\nWHO Quality Toolkit",
    reviewer: "Fact Checker",
    checks: [true, true, true, false, true],
    comments: [],
    history: [
      { action: "Article submitted", by: "Contributor", date: "22 Nov 2026" },
      { action: "Technical review completed", by: "Technical Reviewer", date: "24 Nov 2026" },
      { action: "Forwarded for fact checking", by: "Technical Reviewer", date: "25 Nov 2026" },
    ],
    versions: [
      {
        version: 1,
        content: "Evidence-based quality management uses reliable research and validated methods.",
        date: "22 Nov 2026",
      },
    ],
  },
  {
    id: "QLB-009",
    issue: "BLQ-007",
    title: "Improving Clinical Documentation",
    author: "Dr. Neha Jain",
    category: "Clinical Quality",
    date: "2026-11-21",
    status: "Awaiting Editor-in-Chief Decision",
    abstract:
      "Understanding the role of accurate clinical documentation in improving quality and patient safety.",
    content:
      "Accurate documentation supports continuity of care, accountability and clinical decision-making. Standardized documentation practices help healthcare organizations maintain quality standards.",
    references: "Clinical Documentation Guidelines\nWHO Patient Safety Resources",
    reviewer: "Editor-in-Chief",
    checks: [true, true, true, true, true],
    comments: [],
    history: [
      { action: "Article submitted", by: "Contributor", date: "21 Nov 2026" },
      { action: "Editorial screening completed", by: "Section Editor", date: "22 Nov 2026" },
      { action: "Technical review completed", by: "Technical Reviewer", date: "23 Nov 2026" },
      { action: "Fact checking completed", by: "Fact Checker", date: "24 Nov 2026" },
    ],
    versions: [
      {
        version: 1,
        content: "Accurate documentation supports continuity of care and accountability.",
        date: "21 Nov 2026",
      },
    ],
  },
];

const statusColors = {
  Submitted: "bg-slate-100 text-slate-700",
  Resubmitted: "bg-blue-50 text-blue-700",
  "Under Editorial Screening": "bg-violet-50 text-violet-700",
  "Under Technical Review": "bg-amber-50 text-amber-700",
  "Under Fact Checking": "bg-cyan-50 text-cyan-700",
  "Awaiting Editor-in-Chief Decision": "bg-indigo-50 text-indigo-700",
  "Revision Requested": "bg-orange-50 text-orange-700",
  Accepted: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-rose-50 text-rose-700",
  Deferred: "bg-slate-100 text-slate-600",
};

const sections = [
  "Title",
  "Author credits",
  "Abstract",
  "Main article body",
  "References",
  "Declarations",
];

function Status({ value }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${statusColors[value] || "bg-slate-100 text-slate-600"}`}
    >
      {value}
    </span>
  );
}

function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_5px_24px_rgba(15,35,55,0.045)] ${className}`}
    >
      {children}
    </section>
  );
}

function SectionTitle({ children }) {
  return (
    <h3 className="mb-3 text-[13px] font-bold tracking-wide text-slate-800">
      {children}
    </h3>
  );
}

export default function EditorialReviewDesk() {
  const [articles, setArticles] = useState(initialArticles);
  const [selectedId, setSelectedId] = useState("QLB-006");
  const [role, setRole] = useState("coord");
  const [search, setSearch] = useState("");
  const [issueFilter, setIssueFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [reviewerFilter, setReviewerFilter] = useState("All");
  const [sort, setSort] = useState("newest");
  const [commentForm, setCommentForm] = useState(false);
  const [commentSection, setCommentSection] = useState("Main article body");
  const [quote, setQuote] = useState("");
  const [comment, setComment] = useState("");
  const [decision, setDecision] = useState(null);
  const [decisionNote, setDecisionNote] = useState("");
  const [deferIssue, setDeferIssue] = useState("");
  const [reviewer, setReviewer] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [versionCompare, setVersionCompare] = useState(false);
  const [notice, setNotice] = useState("");


  useEffect(() => {
    const loadEditorialData = async () => {
      try {
        const [articlesRes, submissionsRes, workflowsRes] =
          await Promise.all([
            fetch("http://localhost:5000/api/articles"),
            fetch("http://localhost:5000/api/submissions"),
            fetch("http://localhost:5000/api/editorial-workflows"),
          ]);

        if (!articlesRes.ok || !submissionsRes.ok || !workflowsRes.ok) {
          throw new Error("Failed to fetch backend data");
        }

        const articlesData = await articlesRes.json();
        const submissionsData = await submissionsRes.json();
        const workflowsData = await workflowsRes.json();

        const articleRecords = articlesData.articles || [];
        const submissionRecords = submissionsData.submissions || [];
        const workflowRecords = workflowsData.workflows || [];

        // Latest workflow record for each submission
        const workflowMap = new Map();

        workflowRecords
          .sort(
            (a, b) =>
              new Date(b.updated_at) - new Date(a.updated_at)
          )
          .forEach((workflow) => {
            if (!workflowMap.has(Number(workflow.submission_id))) {
              workflowMap.set(
                Number(workflow.submission_id),
                workflow
              );
            }
          });

        const normalizedArticles = submissionRecords.map((submission) => {
          const article = articleRecords.find(
            (item) => Number(item.id) === Number(submission.article_id)
          );

          const workflow = workflowMap.get(Number(submission.id));

          let editorialStatus = "Submitted";

          if (workflow?.eic_status === "Approved") {
            editorialStatus = "Accepted";
          } else if (workflow?.eic_status === "Rejected") {
            editorialStatus = "Rejected";
          } else if (workflow?.review_status === "Approved") {
            editorialStatus = "Awaiting Editor-in-Chief Decision";
          } else if (submission.status === "Under Review") {
            editorialStatus = "Under Editorial Screening";
          }

          const references = Array.isArray(article?.reference_list)
            ? article.reference_list.join("\n")
            : article?.reference_list || "";

          const submittedDate = submission.created_at
            ? new Date(submission.created_at)
            : new Date();

          const comments = [];

          if (workflow?.reviewer_comments) {
            comments.push({
              id: `review-${workflow.id}`,
              version: 1,
              section: "Reviewer feedback",
              quote: "",
              note: workflow.reviewer_comments,
              by: workflow.reviewer_name || "Reviewer",
              date: new Date(workflow.updated_at).toLocaleString("en-IN"),
              resolved: workflow.review_status === "Approved",
            });
          }

          if (workflow?.eic_comments) {
            comments.push({
              id: `eic-${workflow.id}`,
              version: 1,
              section: "Editor-in-Chief feedback",
              quote: "",
              note: workflow.eic_comments,
              by: "Editor-in-Chief",
              date: new Date(workflow.updated_at).toLocaleString("en-IN"),
              resolved: workflow.eic_status === "Approved",
            });
          }

          const history = [
            {
              action: "Article submitted",
              by: submission.submitted_by || "Contributor",
              date: submittedDate.toLocaleString("en-IN"),
            },
          ];

          if (workflow) {
            history.push({
              action: `Reviewer status: ${workflow.review_status}`,
              by: workflow.reviewer_name || "Reviewer",
              date: new Date(workflow.updated_at).toLocaleString("en-IN"),
            });

            history.push({
              action: `Editor-in-Chief status: ${workflow.eic_status}`,
              by: "Editor-in-Chief",
              date: new Date(workflow.updated_at).toLocaleString("en-IN"),
            });
          }

          const content = article?.content || "";

          return {
            submissionId: submission.id,
            workflowId: workflow?.id || null,
            reviewerEmail: workflow?.reviewer_email || "",
            id: `SUB-${submission.id}`,
            issue: "Current Bulletin",
            title: article?.title || submission.article_title || "Untitled Article",
            author:
              submission.submitted_by ||
              submission.submitted_by_email ||
              "Contributor",
            category: article?.category || "Uncategorized",
            date: submittedDate.toISOString().slice(0, 10),
            status: editorialStatus,
            abstract: article?.abstract || "",
            content,
            references,
            reviewer: workflow?.reviewer_name || "",
            checks: [false, false, false, false, false],
            comments,
            history,
            versions: [
              {
                version: 1,
                content,
                date: submittedDate.toLocaleDateString("en-IN"),
              },
            ],
          };
        });

        setArticles(normalizedArticles);
        setSelectedId(normalizedArticles[0]?.id || "");
        setNotice("Editorial data loaded successfully from backend.");
      } catch (error) {
        console.error("Editorial API Error:", error);
        setNotice("Backend data could not be loaded. Please check the server.");
      }
    };

    loadEditorialData();
  }, []);


  const selected = articles.find((a) => a.id === selectedId);

  const filtered = useMemo(() => {
    let rows = [...articles];

    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (a) =>
          a.id.toLowerCase().includes(q) ||
          a.title.toLowerCase().includes(q)
      );
    }

    if (issueFilter !== "All") rows = rows.filter((a) => a.issue === issueFilter);
    if (statusFilter !== "All") rows = rows.filter((a) => a.status === statusFilter);
    if (categoryFilter !== "All") rows = rows.filter((a) => a.category === categoryFilter);
    if (reviewerFilter !== "All") rows = rows.filter((a) => a.reviewer === reviewerFilter);

    rows.sort((a, b) =>
      sort === "newest"
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date)
    );

    return rows;
  }, [articles, search, issueFilter, statusFilter, categoryFilter, reviewerFilter, sort]);

  
const rule = selected ? rules[selected.status] : null;

const authorized =
  !!rule && (role === "admin" || rule.roles.includes(role));

const allowed =
  role === "admin" ? checks.map((_, i) => i) : roleChecks[role] || [];

const allChecksDone = selected?.checks.every(Boolean);

  const currentUnresolved = selected?.comments.filter(
    (c) => c.version === selected.versions.length && !c.resolved
  );

  function updateArticle(id, updater) {
    setArticles((old) =>
      old.map((a) => (a.id === id ? updater({ ...a }) : a))
    );
  }

  function historyEntry(action, by, detail = "") {
    return {
      action,
      by,
      detail,
      date: new Date().toLocaleString("en-IN"),
    };
  }

 
async function transition(nextStatus, action, note = "", targetRole = "") {
  if (!selected || !authorized) {
    setNotice("Your role is not authorized to perform this action.");
    return;
  }

  if (
    ["Revision Requested", "Rejected", "Deferred"].includes(nextStatus) ||
    action.includes("Returned") ||
    action.includes("Further review")
  ) {
    if (!note.trim()) {
      setNotice("Decision comments are required for this action.");
      return;
    }
  }

  if (nextStatus === "Deferred" && !deferIssue) {
    setNotice("Please select an issue before deferring this article.");
    return;
  }

  if (nextStatus === "Accepted") {
    if (!allChecksDone) {
      setNotice("All five verification checks must be completed before acceptance.");
      return;
    }

    if (currentUnresolved.length > 0) {
      setNotice("Resolve all current-version comments before acceptance.");
      return;
    }
  }

  try {
    // Save reviewer approval before sending to Editor-in-Chief
if (nextStatus === "Awaiting Editor-in-Chief Decision") {
  if (!selected.workflowId) {
    setNotice("Workflow ID not found. Reviewer approval cannot be saved.");
    return;
  }

  const reviewerComments = selected.comments
    .map((item) => item.note)
    .filter(Boolean)
    .join("\n");

  const reviewerResponse = await fetch(
    `http://localhost:5000/api/editorial-workflows/${selected.workflowId}/reviewer`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        review_status: "Approved",
        reviewer_comments: reviewerComments,
      }),
    }
  );

  const reviewerResult = await reviewerResponse.json();

  if (!reviewerResponse.ok || !reviewerResult.success) {
    throw new Error(
      reviewerResult.message || "Unable to save reviewer approval."
    );
  }
}
    // Save Editor-in-Chief decisions in backend
    if (
      role === "chief" &&
      ["Accepted", "Rejected"].includes(nextStatus)
    ) {
      if (!selected.workflowId) {
        setNotice("Workflow ID not found. Decision cannot be saved.");
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/editorial-workflows/${selected.workflowId}/editor-in-chief`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            eic_status: nextStatus === "Accepted" ? "Approved" : "Rejected",
            eic_comments: note.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save Editor-in-Chief decision.");
      }
    }

    // Update final submission status in database
const submissionResponse = await fetch(
  `http://localhost:5000/api/submissions/${selected.submissionId}/status`,
  {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status: nextStatus === "Accepted" ? "Accepted" : "Rejected",
    }),
  }
);

const submissionResult = await submissionResponse.json();

if (!submissionResponse.ok || !submissionResult.success) {
  throw new Error(
    submissionResult.message || "Unable to update final submission status."
  );
}

    // Update frontend state
    updateArticle(selected.id, (a) => {
      a.status = nextStatus;
      a.reviewer = targetRole ? roles[targetRole] : "";

      a.history = [
        ...a.history,
        historyEntry(action, roles[role] || "Administrator", note),
      ];

      return a;
    });

    setDecision(null);
    setDecisionNote("");
    setNotice(
      role === "chief" && ["Accepted", "Rejected"].includes(nextStatus)
        ? "Editor-in-Chief decision saved successfully."
        : "Workflow updated successfully."
    );
  } catch (error) {
    console.error("Workflow decision error:", error);
    setNotice(error.message || "Unable to update workflow.");
  }
}


  function forward() {
    if (!rule?.forward) return;
    if ((rule.need || []).some((n) => !selected.checks[n])) {
      setNotice("Complete the required stage checklist before forwarding.");
      return;
    }
    transition(rule.forward, rule.label, "", rule.to);
  }

  function saveChecklist(event) {
    event.preventDefault();
    if (!authorized || !selected) {
  setNotice("Your role is not authorized to update this checklist.");
  return;
}
    const form = new FormData(event.currentTarget);
    const values = [...selected.checks];

    allowed.forEach((index) => {
      values[index] = form.get(`check-${index}`) === "on";
    });

    updateArticle(selected.id, (a) => {
      a.checks = values;
      a.history = [
        ...a.history,
        historyEntry("Verification checklist updated", roles[role]),
      ];
      return a;
    });

    setNotice("Verification checklist saved.");
  }

  function saveComment(event) {
    event.preventDefault();

    if (!authorized || !selected) {
  setNotice("Your role is not authorized to add comments.");
  return;
}

    if (!comment.trim()) {
      setNotice("Review comment is required.");
      return;
    }

    updateArticle(selected.id, (a) => {
      a.comments = [
        ...a.comments,
        {
          id: Date.now(),
          version: a.versions.length,
          section: commentSection,
          quote,
          note: comment,
          by: roles[role],
          date: new Date().toLocaleString("en-IN"),
          resolved: false,
        },
      ];
      a.history = [
        ...a.history,
        historyEntry("Editorial comment added", roles[role], commentSection),
      ];
      return a;
    });

    setComment("");
    setQuote("");
    setCommentForm(false);
    setNotice("Editorial comment added.");
  }

  function resolveComment(commentId) {
    updateArticle(selected.id, (a) => {
      a.comments = a.comments.map((c) =>
        c.id === commentId ? { ...c, resolved: true } : c
      );
      a.history = [
        ...a.history,
        historyEntry("Editorial comment resolved", roles[role]),
      ];
      return a;
    });
  }

  async function assignReviewer(event) {
  event.preventDefault();

  if (!authorized || !selected) {
    setNotice("Your role is not authorized to assign reviewers.");
    return;
  }

  if (!reviewer.trim()) {
    setNotice("Please enter reviewer name.");
    return;
  }

  if (!reviewerEmail.trim()) {
    setNotice("Please enter reviewer email.");
    return;
  }

  if (!selected.submissionId) {
    setNotice("Submission ID not found. Reviewer cannot be assigned.");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/editorial-workflows",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          submission_id: selected.submissionId,
          reviewer_name: reviewer.trim(),
          reviewer_email: reviewerEmail.trim(),
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Reviewer assignment failed.");
    }

    // Update submission status in database
const submissionResponse = await fetch(
  `http://localhost:5000/api/submissions/${selected.submissionId}/status`,
  {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status: "Under Review",
    }),
  }
);

const submissionResult = await submissionResponse.json();

if (!submissionResponse.ok || !submissionResult.success) {
  throw new Error(
    submissionResult.message || "Unable to update submission status."
  );
}

    // Latest workflow backend se fetch karo
    const workflowResponse = await fetch(
      "http://localhost:5000/api/editorial-workflows"
    );

    const workflowResult = await workflowResponse.json();

    if (!workflowResponse.ok || !workflowResult.success) {
      throw new Error("Reviewer assigned, but workflow refresh failed.");
    }

    const latestWorkflow = workflowResult.workflows
      .filter(
        (workflow) =>
          Number(workflow.submission_id) ===
          Number(selected.submissionId)
      )
      .sort((a, b) => Number(b.id) - Number(a.id))[0];

    updateArticle(selected.id, (a) => ({
      ...a,
      workflowId: latestWorkflow?.id || a.workflowId,
      reviewer: latestWorkflow?.reviewer_name || reviewer.trim(),
      reviewerEmail:
        latestWorkflow?.reviewer_email || reviewerEmail.trim(),
      history: [
        ...a.history,
        historyEntry(
          "Reviewer assigned",
          roles[role],
          reviewer.trim()
        ),
      ],
    }));

    setNotice("Reviewer assigned successfully and saved to database.");
  } catch (error) {
    console.error("Reviewer assignment error:", error);
    setNotice(error.message || "Unable to assign reviewer.");
  }
}

  function requestDecision(type) {
    if (!selected || !authorized) {
      setNotice("Your role is not authorized to perform this action.");
      return;
    }

    const map = {
      revision: ["Revision Requested", "Revision requested"],
      reject: ["Rejected", "Article rejected"],
      defer: ["Deferred", "Article deferred"],
      back: [rule?.back, "Returned for further review"],
      accept: ["Accepted", "Article accepted for publication"],
    };

    const [nextStatus, action] = map[type];
    if (!nextStatus) return;

    if (["revision", "reject", "defer", "back"].includes(type)) {
      setDecision({ type, nextStatus, action });
      setDecisionNote("");
      return;
    }

    transition(nextStatus, action);
  }

  function simulateResubmission() {
    if (!selected || selected.status !== "Revision Requested") return;

    updateArticle(selected.id, (a) => {
      const nextVersion = a.versions.length + 1;
      a.versions = [
        ...a.versions,
        {
          version: nextVersion,
          content: a.content + "\n\nUpdated after editorial feedback.",
          date: new Date().toLocaleDateString("en-IN"),
        },
      ];
      a.status = "Resubmitted";
      a.checks = [false, false, false, false, false];
      a.history = [
        ...a.history,
        historyEntry("Revised article resubmitted", "Contributor", `Version ${nextVersion}`),
      ];
      return a;
    });

    setNotice("Revised version submitted.");
  }

  return (
    <div className="min-h-screen bg-[#f4f7fa] px-4 py-6 text-slate-800 md:px-7">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#102b43] via-[#163b52] to-[#17645f] px-6 py-7 text-white shadow-xl md:px-8">
          <div className="absolute -right-16 -top-28 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-32 right-52 h-64 w-64 rounded-full bg-teal-300/10 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-teal-200">
                <span className="h-2 w-2 rounded-full bg-teal-300" />
                Quality Learners Bulletin
              </div>
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                Editorial Review Desk
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-200">
                Screen submissions, record comments and verify sources.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                <p className="text-[10px] uppercase tracking-wider text-teal-100">Submissions</p>
                <p className="mt-1 text-2xl font-bold">{articles.length}</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                <p className="text-[10px] uppercase tracking-wider text-teal-100">Pending review</p>
                <p className="mt-1 text-2xl font-bold">
                  {articles.filter((a) => !["Accepted", "Rejected"].includes(a.status)).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <Panel className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
            <div className="xl:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Search article
              </label>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Article number or title..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
              />
            </div>
            {[
              ["Issue", issueFilter, setIssueFilter, ["All", ...new Set(articles.map((a) => a.issue))]],
              ["Status", statusFilter, setStatusFilter, ["All", ...new Set(articles.map((a) => a.status))]],
              ["Category", categoryFilter, setCategoryFilter, ["All", ...new Set(articles.map((a) => a.category))]],
              ["Reviewer", reviewerFilter, setReviewerFilter, ["All", ...new Set(articles.map((a) => a.reviewer).filter(Boolean))]],
              ["Sort", sort, setSort, ["newest", "oldest"]],
            ].map(([label, value, setter, options]) => (
              <div key={label}>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {label}
                </label>
                <select
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                >
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {label === "Sort"
                        ? option === "newest"
                          ? "Newest first"
                          : "Oldest first"
                        : option}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </Panel>

        {notice && (
          <div className="flex items-center justify-between rounded-xl border border-teal-100 bg-teal-50 px-4 py-3 text-sm text-teal-800">
            <span>{notice}</span>
            <button onClick={() => setNotice("")} className="font-bold">×</button>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[0.82fr_1.35fr_1fr]">
          <Panel className="overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">Review Queue</h2>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {filtered.length} articles
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">Select a submission to review</p>
            </div>
            <div className="max-h-[850px] space-y-2 overflow-y-auto p-3">
              {filtered.map((article) => (
                <button
                  key={article.id}
                  onClick={() => {
                    setSelectedId(article.id);
                    setNotice("");
                  }}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    selectedId === article.id
                      ? "border-teal-300 bg-teal-50/70 shadow-sm ring-1 ring-teal-200"
                      : "border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-wide text-teal-700">
                      {article.id}
                    </span>
                    {selectedId === article.id && (
                      <span className="h-2 w-2 rounded-full bg-teal-500" />
                    )}
                  </div>
                  <p className="mt-2 text-[13px] font-bold leading-5 text-slate-800">
                    {article.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{article.author}</p>
                  <div className="mt-3">
                    <Status value={article.status} />
                  </div>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="p-5 text-center text-sm text-slate-500">
                  No matching submissions.
                </p>
              )}
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            {selected ? (
              <>
                <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700">
                      {selected.id} · {selected.issue}
                    </span>
                    <Status value={selected.status} />
                  </div>
                  <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900">
                    {selected.title}
                  </h2>
                  <p className="mt-2 text-xs text-slate-500">
                    Submitted by <strong className="text-slate-700">{selected.author}</strong>
                    {" · "}{selected.category}
                  </p>
                </div>

                <div className="space-y-5 p-5">
                  <div>
                    <SectionTitle>Abstract</SectionTitle>
                    <p className="rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                      {selected.abstract}
                    </p>
                  </div>

                  <div>
                    <SectionTitle>Full Article Content</SectionTitle>
                    <div className="rounded-xl border border-slate-100 p-4 text-sm leading-7 text-slate-600">
                      {selected.content}
                    </div>
                  </div>

                  <div>
                    <SectionTitle>References & Sources</SectionTitle>
                    <div className="rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                      {selected.references.split("\n").map((ref, index) => (
                        <p key={index}>• {ref}</p>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <SectionTitle>Version History</SectionTitle>
                      <button
                        onClick={() => setVersionCompare(!versionCompare)}
                        className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                      >
                        {versionCompare ? "Hide comparison" : "Compare versions"}
                      </button>
                    </div>
                    <div className="space-y-2">
                      {selected.versions.map((version) => (
                        <div
                          key={version.version}
                          className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-700">
                              Version {version.version}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">{version.date}</p>
                          </div>
                          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                            {version.version === selected.versions.length ? "Current" : "Previous"}
                          </span>
                        </div>
                      ))}
                    </div>
                    {versionCompare && selected.versions.length > 1 && (
                      <div className="mt-3 grid gap-3 md:grid-cols-2">
                        {selected.versions.slice(-2).map((version) => (
                          <div key={version.version} className="rounded-xl bg-slate-50 p-3">
                            <p className="mb-2 text-xs font-bold">Version {version.version}</p>
                            <p className="text-xs leading-6 text-slate-600">{version.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-10 text-center text-sm text-slate-500">
                Select a submission to inspect its current version.
              </div>
            )}
          </Panel>

          <Panel className="overflow-hidden">
            {selected ? (
              <div className="space-y-5 p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-800">Review Controls</h2>
                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">
                      Workflow
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Assigned reviewer: {selected.reviewer || "Stage queue"}
                  </p>
                </div>

                <div>
                  <SectionTitle>Active Review Role</SectionTitle>
                  <select
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      setNotice("");
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-teal-500"
                  >
                    {Object.entries(roles).map(([key, name]) => (
                      <option key={key} value={key}>{name}</option>
                    ))}
                    <option value="admin">Administrator (testing)</option>
                  </select>
                  <p className="mt-2 text-[11px] leading-5 text-slate-400">
                    Role selector is for prototype workflow testing.
                  </p>
                </div>

                <div>
                  <SectionTitle>Verification Checklist</SectionTitle>
                  <div className="space-y-2">
                    {checks.map((item, index) => (
                      <div
                        key={item}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-100 px-3 py-2.5"
                      >
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                          selected.checks[index]
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-400"
                        }`}>
                          {selected.checks[index] ? "✓" : "–"}
                        </span>
                        <span className="text-xs leading-5 text-slate-600">{item}</span>
                      </div>
                    ))}
                  </div>
                  {authorized && allowed.length > 0 && (
                    <form onSubmit={saveChecklist} className="mt-3 rounded-xl bg-slate-50 p-3">
                      <p className="mb-2 text-xs font-bold text-slate-700">Update permitted checks</p>
                      <div className="space-y-2">
                        {allowed.map((index) => (
                          <label key={index} className="flex cursor-pointer items-start gap-2 text-xs text-slate-600">
                            <input
                              type="checkbox"
                              name={`check-${index}`}
                              defaultChecked={selected.checks[index]}
                              className="mt-0.5 accent-teal-600"
                            />
                            {checks[index]}
                          </label>
                        ))}
                      </div>
                      <button className="mt-3 w-full rounded-lg bg-[#173d50] px-3 py-2 text-xs font-semibold text-white hover:bg-[#20566a]">
                        Save checklist
                      </button>
                    </form>
                  )}
                </div>

                {authorized && (
                  <div>
                    <SectionTitle>Reviewer Assignment</SectionTitle>
                    <form onSubmit={assignReviewer} className="space-y-2">
                      <input
                        value={reviewer}
                        onChange={(e) => setReviewer(e.target.value)}
                        placeholder="Reviewer name"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-teal-500"
                      />

                      <input
                        type="email"
                        value={reviewerEmail}
                        onChange={(e) => setReviewerEmail(e.target.value)}
                        placeholder="Reviewer email"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-teal-500"
                      />

                      <button className="w-full rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">
                        Assign Reviewer
                      </button>
                    </form>
                  </div>
                )}

                {authorized && (
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <SectionTitle>Anchored Comments</SectionTitle>
                      <button
                        onClick={() => setCommentForm(!commentForm)}
                        className="text-xs font-semibold text-teal-700"
                      >
                        {commentForm ? "Cancel" : "+ Add comment"}
                      </button>
                    </div>
                    {commentForm && (
                      <form onSubmit={saveComment} className="space-y-2 rounded-xl bg-slate-50 p-3">
                        <select
                          value={commentSection}
                          onChange={(e) => setCommentSection(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        >
                          {sections.map((section) => (
                            <option key={section}>{section}</option>
                          ))}
                        </select>
                        <textarea
                          value={quote}
                          onChange={(e) => setQuote(e.target.value)}
                          placeholder="Quoted text (optional)"
                          rows={2}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-teal-500"
                        />
                        <textarea
                          required
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Review comment..."
                          rows={3}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-teal-500"
                        />
                        <button className="w-full rounded-lg bg-[#173d50] py-2 text-xs font-semibold text-white">
                          Save comment
                        </button>
                      </form>
                    )}
                    <div className="mt-3 space-y-2">
                      {selected.comments.map((c) => (
                        <div key={c.id} className="rounded-xl border border-slate-100 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-700">{c.section}</p>
                            <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                              c.resolved
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}>
                              {c.resolved ? "Resolved" : "Open"}
                            </span>
                          </div>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {c.by} · Version {c.version} · {c.date}
                          </p>
                          {c.quote && (
                            <blockquote className="mt-2 border-l-2 border-teal-300 pl-2 text-xs italic text-slate-500">
                              {c.quote}
                            </blockquote>
                          )}
                          <p className="mt-2 text-xs leading-5 text-slate-600">{c.note}</p>
                          {!c.resolved && c.version === selected.versions.length && (
                            <button
                              onClick={() => resolveComment(c.id)}
                              className="mt-2 text-xs font-semibold text-teal-700 hover:text-teal-900"
                            >
                              Resolve comment
                            </button>
                          )}
                        </div>
                      ))}
                      {selected.comments.length === 0 && (
                        <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-400">
                          No editorial comments.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {authorized && (
                  <div>
                    <SectionTitle>Workflow Actions</SectionTitle>
                    <div className="space-y-2">
                      {rule?.forward && (
                        <button
                          onClick={forward}
                          className="w-full rounded-xl bg-[#173d50] px-4 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#20566a]"
                        >
                          {rule.label}
                        </button>
                      )}
                      {selected.status === "Awaiting Editor-in-Chief Decision" && role === "chief" && (
                        <>
                          <button
                            onClick={() => requestDecision("accept")}
                            className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Accept for publication
                          </button>
                          <button
                            onClick={() => requestDecision("reject")}
                            className="w-full rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Reject article
                          </button>
                          <button
                            onClick={() => requestDecision("defer")}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Defer article
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => requestDecision("revision")}
                        className="w-full rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-semibold text-orange-700 hover:bg-orange-100"
                      >
                        Request revision
                      </button>
                      {rule?.back && (
                        <button
                          onClick={() => requestDecision("back")}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          {selected.status === "Awaiting Editor-in-Chief Decision"
                            ? "Request further review"
                            : "Return to previous stage"}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {decision && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      transition(
                        decision.nextStatus,
                        decision.action,
                        decisionNote,
                        decision.type === "back" ? rule?.backRole : ""
                      );
                    }}
                    className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-800">{decision.action}</p>
                      <button type="button" onClick={() => setDecision(null)} className="text-slate-500">×</button>
                    </div>
                    <label className="block text-xs font-semibold text-slate-600">
                      Decision comments <span className="text-rose-500">*</span>
                      <textarea
                        required
                        value={decisionNote}
                        onChange={(e) => setDecisionNote(e.target.value)}
                        rows={3}
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-teal-500"
                      />
                    </label>
                    {decision.type === "defer" && (
                      <label className="block text-xs font-semibold text-slate-600">
                        Select issue
                        <select
                          required
                          value={deferIssue}
                          onChange={(e) => setDeferIssue(e.target.value)}
                          className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm"
                        >
                          <option value="">Choose issue</option>
                          {[...new Set(articles.map((a) => a.issue))].map((issue) => (
                            <option key={issue}>{issue}</option>
                          ))}
                        </select>
                      </label>
                    )}
                    <button className="w-full rounded-lg bg-[#173d50] py-2.5 text-xs font-semibold text-white">
                      Record decision
                    </button>
                  </form>
                )}

                {selected.status === "Revision Requested" && (
                  <button
                    onClick={simulateResubmission}
                    className="w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-700"
                  >
                    Simulate revised submission
                  </button>
                )}

                <div>
                  <SectionTitle>Workflow History</SectionTitle>
                  <div className="space-y-3 border-l-2 border-slate-200 pl-4">
                    {selected.history.map((item, index) => (
                      <div key={index} className="relative">
                        <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-teal-500 ring-2 ring-teal-100" />
                        <p className="text-xs font-semibold text-slate-700">{item.action}</p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {item.by} · {item.date}
                        </p>
                        {item.detail && (
                          <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-10 text-center text-sm text-slate-500">
                Review controls appear with a submission.
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
