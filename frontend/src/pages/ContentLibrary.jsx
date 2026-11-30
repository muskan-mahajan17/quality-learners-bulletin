
import React, { useMemo, useState } from "react";

const issues = [
  "BLQ-006 · Quality in Everyday Practice",
  "kjhafks · nknkj112 · Quality Management",
  "BLQ-004 · From Capability to Culture",
  "BLQ-005 · Quality in everyday practice",
];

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

const statuses = [
  "Draft",
  "Unverified",
  "Verified",
  "Reviewed",
  "Approved",
  "Re-verification required",
];

const initialArticles = [
  {
    id: "ART-005",
    title: "Building a reusable learning template",
    author: "Demo Contributor",
    issue: "BLQ-005",
    category: "Member Contribution",
    version: 1,
    assignment: "Assign to bulletin",
  },
  {
    id: "BLQ004-ART-1",
    title: "Osmolality: Principles, Measurement and Troubleshooting",
    author: "Pankaj Kumar Srivastava",
    issue: "BLQ-004",
    category: "Featured Technical Article",
    version: 1,
    assignment: "Reference summary",
  },
  {
    id: "BLQ004-ART-2",
    title: "Digital Quality Systems and Data Integrity",
    author: "Rajendra N. Dadhich",
    issue: "BLQ-004",
    category: "Industry Insight",
    version: 1,
    assignment: "Reference summary",
  },
  {
    id: "BLQ004-ART-3",
    title: "Resilient pharmaceutical supply chains that bend without breaking",
    author: "Dr Sanjit Singh Lamba",
    issue: "BLQ-004",
    category: "Industry Insight",
    version: 1,
    assignment: "Reference summary",
  },
  {
    id: "BLQ004-ART-4",
    title: "Can We Treat Medicines Like Commodity Products?",
    author: "Dr Ashok Omray",
    issue: "BLQ-004",
    category: "Opinion Article",
    version: 1,
    assignment: "Reference summary",
  },
  {
    id: "BLQ004-ART-5",
    title: "The Human Side of GMP",
    author: "Hari Vayas Bansal",
    issue: "BLQ-004",
    category: "Leadership Reflection",
    version: 1,
    assignment: "Reference summary",
  },
];

const initialRecords = [
  {
    id: "BLQ004-CNT-1",
    title: "Capability and culture",
    type: "Executive Summary",
    date: "05 Nov 2026",
    bulletin: "BLQ-004",
    status: "Reviewed",
    owner: "",
    source: "",
    body: "",
  },
  {
    id: "BLQ004-CNT-2",
    title: "Purpose and scope",
    type: "Purpose & Scope",
    date: "05 Nov 2026",
    bulletin: "BLQ-004",
    status: "Reviewed",
    owner: "",
    source: "",
    body: "",
  },
  {
    id: "BLQ004-CNT-3",
    title: "Themes across the issue",
    type: "Key Themes & Findings",
    date: "05 Nov 2026",
    bulletin: "BLQ-004",
    status: "Reviewed",
    owner: "",
    source: "",
    body: "",
  },
  {
    id: "BLQ004-CNT-4",
    title: "From Capability to Culture",
    type: "Editor's Note",
    date: "05 Nov 2026",
    bulletin: "BLQ-004",
    status: "Reviewed",
    owner: "",
    source: "",
    body: "",
  },
  {
    id: "BLQ004-CNT-5",
    title: "Practical implications",
    type: "Practical Recommendations",
    date: "05 Nov 2026",
    bulletin: "BLQ-004",
    status: "Reviewed",
    owner: "",
    source: "",
    body: "",
  },
  {
    id: "BLQ004-CNT-6",
    title: "Case index and consolidated references",
    type: "References and Appendices",
    date: "05 Nov 2026",
    bulletin: "BLQ-004",
    status: "Reviewed",
    owner: "",
    source: "",
    body: "",
  },
  {
    id: "BLQ004-CNT-7",
    title: "Editorial and publication team",
    type: "Editorial Team & Contributors",
    date: "05 Nov 2026",
    bulletin: "BLQ-004",
    status: "Reviewed",
    owner: "",
    source: "",
    body: "",
  },
];

const emptyForm = {
  title: "",
  type: "Executive Summary",
  bulletin: "",
  owner: "",
  source: "",
  body: "",
  status: "Draft",
};

export default function ContentLibrary() {
  const [activeTab, setActiveTab] = useState("articles");
  const [articles, setArticles] = useState(initialArticles);

const [assignmentForm, setAssignmentForm] = useState({
  issue: "",
  section: "Featured Articles",
});
  const [records, setRecords] = useState(initialRecords);

  const [articleSearch, setArticleSearch] = useState("");
  const [articleIssue, setArticleIssue] = useState("All issues");
  const [articleCategory, setArticleCategory] = useState("All categories");

  const [recordSearch, setRecordSearch] = useState("");
  const [recordIssue, setRecordIssue] = useState("All issues");
  const [recordStatus, setRecordStatus] = useState("All statuses");

  const [modal, setModal] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const articleRows = useMemo(() => {
    return articles.filter((item) => {
      const query = articleSearch.toLowerCase();
      const matchesSearch =
        `${item.title} ${item.id} ${item.author}`.toLowerCase().includes(query);
      const matchesIssue =
        articleIssue === "All issues" || item.issue === articleIssue.split(" · ")[0];
      const matchesCategory =
        articleCategory === "All categories" || item.category === articleCategory;

      return matchesSearch && matchesIssue && matchesCategory;
    });
  }, [articles, articleSearch, articleIssue, articleCategory]);

  const recordRows = useMemo(() => {
    return records.filter((item) => {
      const query = recordSearch.toLowerCase();
      const matchesSearch =
        `${item.title} ${item.id} ${item.type}`.toLowerCase().includes(query);
      const matchesIssue =
        recordIssue === "All issues" || item.bulletin === recordIssue.split(" · ")[0];
      const matchesStatus =
        recordStatus === "All statuses" || item.status === recordStatus;

      return matchesSearch && matchesIssue && matchesStatus;
    });
  }, [records, recordSearch, recordIssue, recordStatus]);

  const openNewRecord = () => {
    setSelectedRecord(null);
    setForm(emptyForm);
    setErrors({});
    setModal("record");
  };

  const openEditRecord = (record) => {
    setSelectedRecord(record);
    setForm({
      title: record.title,
      type: record.type,
      bulletin: record.bulletin,
      owner: record.owner || "",
      source: record.source || "",
      body: record.body || "",
      status: record.status,
    });
    setErrors({});
    setModal("record");
  };

  const validateRecord = () => {
    const nextErrors = {};

    if (!form.title.trim()) {
      nextErrors.title = "Editorial content title is required.";
    } else if (
      records.some(
        (item) =>
          item.title.trim().toLowerCase() === form.title.trim().toLowerCase() &&
          item.id !== selectedRecord?.id
      )
    ) {
      nextErrors.title = "A record with this title already exists.";
    }

    if (!form.type) nextErrors.type = "Please select a content type.";
    if (!form.owner.trim()) nextErrors.owner = "Owner is required.";
    if (!form.body.trim()) nextErrors.body = "Content description is required.";

    if (form.source.trim()) {
      try {
        const url = new URL(form.source.trim());
        if (!["http:", "https:"].includes(url.protocol)) {
          nextErrors.source = "Only valid HTTP or HTTPS URLs are allowed.";
        }
      } catch {
        nextErrors.source = "Please enter a valid source URL.";
      }
    }

    if (form.bulletin && !issues.some((issue) => issue.startsWith(form.bulletin))) {
      nextErrors.bulletin = "Please select a valid bulletin.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveRecord = (event) => {
    event.preventDefault();
    if (!validateRecord()) return;

    if (selectedRecord) {
      setRecords((prev) =>
        prev.map((item) =>
          item.id === selectedRecord.id
            ? { ...item, ...form, date: "Updated just now" }
            : item
        )
      );
    } else {
      const newRecord = {
        ...form,
        id: `NEW-CNT-${Date.now().toString().slice(-6)}`,
        date: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        bulletin: form.bulletin || "—",
      };
      setRecords((prev) => [newRecord, ...prev]);
    }

    setModal("");
    setSelectedRecord(null);
    setForm(emptyForm);
  };

  const deleteRecord = (record) => {
    const confirmed = window.confirm(
      `Delete "${record.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setRecords((prev) => prev.filter((item) => item.id !== record.id));
    setModal("");
  };

  const openAssignment = (article) => {
  setSelectedArticle(article);

  setAssignmentForm({
    issue: article.issue || "",
    section:
      article.category === "Member Contribution"
        ? "Member Contributions"
        : "Featured Articles",
  });

  setModal("assignment");
};

const saveAssignment = (event) => {
  event.preventDefault();

  if (!selectedArticle || !assignmentForm.issue || !assignmentForm.section) {
    return;
  }

  setArticles((prev) =>
    prev.map((article) =>
      article.id === selectedArticle.id
        ? {
            ...article,
            issue: assignmentForm.issue,
            assignment: assignmentForm.section,
            status: "Assigned to Bulletin",
          }
        : article
    )
  );

  setModal("");
  setSelectedArticle(null);
};

  const statusClass = (status) => {
    if (status === "Approved") return "approved";
    if (status === "Assigned to Bulletin") return "assigned";
    if (status === "Reviewed") return "reviewed";
    if (status === "Verified") return "verified";
    if (status === "Draft") return "draft";
    if (status === "Unverified") return "unverified";
    return "warning";
  };

  return (
    <div className="cl-page">
      <style>{`
        .cl-page {
          color: #172b45;
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          padding: 26px;
          min-height: 100%;
          background: #f4f7fb;
        }
        
.cl-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
  padding: 24px 28px;
  border-radius: 15px;
  background: linear-gradient(120deg, #142b49 0%, #244d78 100%);
  box-shadow: 0 8px 22px rgba(20, 43, 73, 0.16);
}

.cl-eyebrow {
  color: #c5d8ee;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin-bottom: 7px;
}

.cl-header h1 {
  margin: 0;
  font-size: 27px;
  color: #ffffff;
  font-weight: 800;
}

.cl-header p {
  margin: 7px 0 0;
  color: #d5e8ed;
  font-size: 13px;
}

        .cl-tabs {
          display:flex; gap:7px; background:#e9eff6; padding:5px;
          border-radius:12px; width:max-content; margin-bottom:20px;
        }
        .cl-tab {
          border:0; border-radius:9px; padding:11px 20px; cursor:pointer;
          color:#63748b; background:transparent; font-weight:700; font-size:13px;
        }
        .cl-tab.active {
  background:#fff;
  color:#203f63;
  box-shadow:0 2px 8px rgba(23,43,69,.10);
}
        .cl-panel {
          background:#fff; border:1px solid #e5ebf2; border-radius:15px;
          box-shadow:0 5px 20px rgba(25,48,75,.04); overflow:hidden;
        }
        .cl-panel-head {
          display:flex; justify-content:space-between; align-items:center;
          flex-wrap:wrap; gap:14px; padding:20px 22px; border-bottom:1px solid #edf1f5;
        }
        .cl-panel-head h2 { margin:0; font-size:17px; color:#1b3554; }
        .cl-panel-head p { margin:5px 0 0; color:#8794a5; font-size:12px; }
        .cl-filters {
          display:flex; flex-wrap:wrap; gap:10px; padding:16px 22px;
          border-bottom:1px solid #edf1f5; background:#fbfcfe;
        }
        .cl-control {
          min-width:175px; border:1px solid #dce4ed; border-radius:9px;
          padding:10px 12px; outline:none; background:#fff; color:#334a65;
          font-size:12px;
        }
        .cl-control:focus {
  border-color:#527ba5;
  box-shadow:0 0 0 3px rgba(82,123,165,.12);
}
        .cl-search { min-width:220px; flex:1; }
        .cl-table-wrap { overflow-x:auto; }
        .cl-table { width:100%; border-collapse:collapse; min-width:760px; }
        .cl-table th {
          text-align:left; padding:13px 18px; color:#7b8a9e;
          background:#f8fafc; font-size:10px; letter-spacing:.7px;
          text-transform:uppercase; font-weight:800; white-space:nowrap;
        }
        .cl-table td {
          padding:16px 18px; border-top:1px solid #edf1f5;
          color:#53657b; font-size:12px; vertical-align:middle;
        }
        .cl-table tbody tr:hover { background:#fbfdff; }
        .cl-main-title { color:#203b5b; font-weight:750; font-size:13px; }
        .cl-id { display:block; color:#94a1b1; font-size:10px; margin-top:5px; }
        .cl-author { color:#334c68; font-weight:650; }
        .cl-muted { color:#91a0b1; }
        .cl-bulletin {
          display:inline-flex; padding:5px 8px; border-radius:6px;
          background:#eff5fa; color:#536c87; font-size:10px; font-weight:750;
        }
        .cl-status {
          display:inline-flex; align-items:center; gap:6px; padding:6px 9px;
          border-radius:20px; font-size:10px; font-weight:800; white-space:nowrap;
        }
        .cl-status:before { content:""; width:6px; height:6px; border-radius:50%; background:currentColor; }
        .cl-status.reviewed,.cl-status.approved { color:#16846c; background:#e8f7f1; }
        .cl-status.assigned {
             color: #16846c;
             background: #e8f7f1;
           }
        .cl-status.verified { color:#2875b7; background:#eaf3fc; }
        .cl-status.draft { color:#778398; background:#eff2f6; }
        .cl-status.unverified { color:#b47b20; background:#fff5df; }
        .cl-status.warning { color:#b56b27; background:#fff0e3; }
        .cl-btn {
  border:0;
  border-radius:8px;
  padding:9px 13px;
  cursor:pointer;
  background:#203f63;
  color:#fff;
  font-weight:750;
  font-size:11px;
  transition:.2s;
}
.cl-btn:hover {
  background:#142b49;
  transform:translateY(-1px);
}
        .cl-btn.secondary {
  background:#edf2f8;
  color:#294c72;
}
.cl-btn.secondary:hover {
  background:#dce6f1;
}
        .cl-btn.danger { background:#fff0f0; color:#c34f55; }
        .cl-btn.danger:hover { background:#ffe1e1; }
        .cl-action-text {
  color:#315d89;
  font-weight:800;
  cursor:pointer;
  border:0;
  background:none;
  font-size:11px;
  padding:5px 0;
  transition: color .2s ease;
}

.cl-action-text:hover {
  color:#142b49;
  text-decoration:underline;
}
        .cl-empty { text-align:center; padding:48px 20px; color:#8795a7; font-size:13px; }
        .cl-empty strong { display:block; color:#425b77; margin-bottom:6px; }
        .cl-modal-backdrop {
          position:fixed; inset:0; z-index:1000; background:rgba(13,30,50,.48);
          display:flex; align-items:center; justify-content:center; padding:20px;
        }
        .cl-modal {
          width:min(620px,100%); max-height:90vh; overflow:auto; background:#fff;
          border-radius:16px; box-shadow:0 20px 70px rgba(0,0,0,.2);
        }
        .cl-modal-head {
          padding:20px 23px; border-bottom:1px solid #edf1f5;
          display:flex; justify-content:space-between; align-items:center;
        }
        .cl-modal-head h3 { margin:0; font-size:17px; color:#1b3554; }
        .cl-close {
          border:0; background:#f1f4f7; color:#64758b; border-radius:8px;
          width:30px; height:30px; cursor:pointer; font-size:18px;
        }
        .cl-form { padding:22px 23px; }
        .cl-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:15px; }
        .cl-field { display:flex; flex-direction:column; gap:7px; margin-bottom:15px; }
        .cl-field.full { grid-column:1/-1; }
        .cl-field label { color:#52657d; font-size:11px; font-weight:750; }
        .cl-field input,.cl-field select,.cl-field textarea {
          border:1px solid #dce4ed; border-radius:8px; padding:11px 12px;
          outline:none; font:12px inherit; color:#334a65; background:#fff;
        }
        .cl-field textarea { min-height:100px; resize:vertical; }
        .cl-field input:focus,
.cl-field select:focus,
.cl-field textarea:focus {
  border-color:#527ba5;
  box-shadow:0 0 0 3px rgba(82,123,165,.12);
}
        .cl-error { color:#c64d55; font-size:10px; margin-top:-3px; }
        .cl-modal-actions {
          display:flex; justify-content:space-between; gap:10px;
          padding-top:15px; border-top:1px solid #edf1f5; margin-top:5px;
        }
        .cl-modal-actions-right { display:flex; gap:8px; }
        .cl-note {
  background:#eef3f9;
  border:1px solid #dce6f1;
  border-radius:9px;
  padding:13px 15px;
  color:#385572;
  font-size:11px;
  line-height:1.7;
  margin-bottom:16px;
}
        @media(max-width:700px) {
          .cl-page { padding:15px; }
          .cl-header { flex-direction:column; }
          .cl-header h1 { font-size:23px; }
          .cl-form-grid { grid-template-columns:1fr; }
          .cl-field.full { grid-column:auto; }
          .cl-tabs { width:100%; }
          .cl-tab { flex:1; padding:10px 8px; }
        }
      `}</style>

      <div className="cl-header">
        <div>
          <div className="cl-eyebrow">Editorial workspace</div>
          <h1>Content Library</h1>
          <p>Manage structured content and approved article versions.</p>
        </div>
      </div>

      <div className="cl-tabs">
        <button
          className={`cl-tab ${activeTab === "articles" ? "active" : ""}`}
          onClick={() => setActiveTab("articles")}
        >
          Accepted articles
        </button>
        <button
          className={`cl-tab ${activeTab === "records" ? "active" : ""}`}
          onClick={() => setActiveTab("records")}
        >
          Structured records
        </button>
      </div>

      {activeTab === "articles" && (
        <section className="cl-panel">
          <div className="cl-panel-head">
            <div>
              <h2>Accepted articles</h2>
              <p>Approved article versions available for editorial use.</p>
            </div>
            <span className="cl-bulletin">{articleRows.length} articles</span>
          </div>

          <div className="cl-filters">
            <input
              className="cl-control cl-search"
              placeholder="Search article, ID or author..."
              value={articleSearch}
              onChange={(e) => setArticleSearch(e.target.value)}
            />
            <select
              className="cl-control"
              value={articleIssue}
              onChange={(e) => setArticleIssue(e.target.value)}
            >
              <option>All issues</option>
              {issues.map((issue) => <option key={issue}>{issue}</option>)}
            </select>
            <select
              className="cl-control"
              value={articleCategory}
              onChange={(e) => setArticleCategory(e.target.value)}
            >
              <option>All categories</option>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </div>

          <div className="cl-table-wrap">
            <table className="cl-table">
              <thead>
                <tr>
                  <th>Accepted article</th>
                  <th>Author</th>
                  <th>Origin</th>
                  <th>Version</th>
                  <th>Assignment</th>
                </tr>
              </thead>
              <tbody>
                {articleRows.map((article) => (
                  <tr key={article.id}>
                    <td>
                      <span className="cl-main-title">{article.title}</span>
                      <span className="cl-id">{article.id}</span>
                    </td>
                    <td><span className="cl-author">{article.author}</span></td>
                    <td><span className="cl-bulletin">{article.issue}</span></td>
                    <td>Version {article.version}</td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
  <button
    className="cl-action-text"
    onClick={() => openAssignment(article)}
  >
    {article.assignment}
  </button>

  {article.status === "Assigned to Bulletin" && (
    <span className={`cl-status ${statusClass(article.status)}`}>
      {article.status}
    </span>
  )}
</div>
                    </td>
                  </tr>
                ))}
                {articleRows.length === 0 && (
                  <tr>
                    <td colSpan="5" className="cl-empty">
                      <strong>No accepted articles found</strong>
                      Try changing your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "records" && (
        <section className="cl-panel">
          <div className="cl-panel-head">
            <div>
              <h2>New editorial content</h2>
              <p>Manage structured editorial records for each bulletin.</p>
            </div>
            <button className="cl-btn" onClick={openNewRecord}>+ New editorial content</button>
          </div>

          <div className="cl-filters">
            <input
              className="cl-control cl-search"
              placeholder="Search editorial content..."
              value={recordSearch}
              onChange={(e) => setRecordSearch(e.target.value)}
            />
            <select
              className="cl-control"
              value={recordIssue}
              onChange={(e) => setRecordIssue(e.target.value)}
            >
              <option>All issues</option>
              {issues.map((issue) => <option key={issue}>{issue}</option>)}
            </select>
            <select
              className="cl-control"
              value={recordStatus}
              onChange={(e) => setRecordStatus(e.target.value)}
            >
              <option>All statuses</option>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>

          <div className="cl-table-wrap">
            <table className="cl-table">
              <thead>
                <tr>
                  <th>Editorial content</th>
                  <th>Type</th>
                  <th>Date / Updated</th>
                  <th>Bulletin</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recordRows.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <span className="cl-main-title">{record.title}</span>
                      <span className="cl-id">{record.id}</span>
                    </td>
                    <td>{record.type}</td>
                    <td>{record.date}</td>
                    <td><span className="cl-bulletin">{record.bulletin}</span></td>
                    <td>
                      <span className={`cl-status ${statusClass(record.status)}`}>
                        {record.status}
                      </span>
                    </td>
                    <td>
                      <button className="cl-action-text" onClick={() => openEditRecord(record)}>
                        View / Edit
                      </button>
                    </td>
                  </tr>
                ))}
                {recordRows.length === 0 && (
                  <tr>
                    <td colSpan="6" className="cl-empty">
                      <strong>No editorial records found</strong>
                      Try changing your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {modal === "record" && (
        <div className="cl-modal-backdrop" onClick={() => setModal("")}>
          <div className="cl-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cl-modal-head">
              <h3>{selectedRecord ? "Edit editorial content" : "New editorial content"}</h3>
              <button className="cl-close" onClick={() => setModal("")}>×</button>
            </div>

            <form className="cl-form" onSubmit={saveRecord} noValidate>
              <div className="cl-note">
                Required fields are marked with *. Record titles must be unique.
                Bulletin association is optional.
              </div>

              <div className="cl-form-grid">
                <div className="cl-field full">
                  <label>Editorial content title *</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Enter editorial content title"
                  />
                  {errors.title && <span className="cl-error">{errors.title}</span>}
                </div>

                <div className="cl-field">
                  <label>Content type *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option>Executive Summary</option>
                    <option>Purpose & Scope</option>
                    <option>Key Themes & Findings</option>
                    <option>Editor's Note</option>
                    <option>Practical Recommendations</option>
                    <option>References and Appendices</option>
                    <option>Editorial Team & Contributors</option>
                  </select>
                  {errors.type && <span className="cl-error">{errors.type}</span>}
                </div>

                <div className="cl-field">
                  <label>Bulletin / Issue</label>
                  <select
                    value={form.bulletin}
                    onChange={(e) => setForm({ ...form, bulletin: e.target.value })}
                  >
                    <option value="">No bulletin association</option>
                    {issues.map((issue) => (
                      <option key={issue} value={issue.split(" · ")[0]}>
                        {issue}
                      </option>
                    ))}
                  </select>
                  {errors.bulletin && <span className="cl-error">{errors.bulletin}</span>}
                </div>

                <div className="cl-field">
                  <label>Owner *</label>
                  <input
                    value={form.owner}
                    onChange={(e) => setForm({ ...form, owner: e.target.value })}
                    placeholder="Enter owner name"
                  />
                  {errors.owner && <span className="cl-error">{errors.owner}</span>}
                </div>

                <div className="cl-field">
                  <label>Source URL</label>
                  <input
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value })}
                    placeholder="https://example.com"
                  />
                  {errors.source && <span className="cl-error">{errors.source}</span>}
                </div>

                <div className="cl-field">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </div>

                <div className="cl-field full">
                  <label>Content / Description *</label>
                  <textarea
                    value={form.body}
                    onChange={(e) => setForm({ ...form, body: e.target.value })}
                    placeholder="Enter the editorial content or description..."
                  />
                  {errors.body && <span className="cl-error">{errors.body}</span>}
                </div>
              </div>

              <div className="cl-modal-actions">
                <div>
                  {selectedRecord && (
                    <button
                      type="button"
                      className="cl-btn danger"
                      onClick={() => deleteRecord(selectedRecord)}
                    >
                      Delete
                    </button>
                  )}
                </div>
                <div className="cl-modal-actions-right">
                  <button type="button" className="cl-btn secondary" onClick={() => setModal("")}>
                    Cancel
                  </button>
                  <button type="submit" className="cl-btn">
                    {selectedRecord ? "Save changes" : "Create record"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      
{modal === "assignment" && selectedArticle && (
  <div className="cl-modal-backdrop" onClick={() => setModal("")}>
    <div className="cl-modal" onClick={(e) => e.stopPropagation()}>
      <div className="cl-modal-head">
        <h3>Assign Article to Bulletin</h3>
        <button className="cl-close" onClick={() => setModal("")}>×</button>
      </div>

      <form className="cl-form" onSubmit={saveAssignment}>
        <div className="cl-note">
          <strong>{selectedArticle.title}</strong>
          <br />
          {selectedArticle.id} · {selectedArticle.author}
        </div>

        <div className="cl-field">
          <label>Select Bulletin / Issue</label>
          <select
            value={assignmentForm.issue}
            onChange={(e) =>
              setAssignmentForm({
                ...assignmentForm,
                issue: e.target.value,
              })
            }
            required
          >
            <option value="">Select bulletin</option>
            {issues.map((issue) => (
              <option key={issue} value={issue.split(" · ")[0]}>
                {issue}
              </option>
            ))}
          </select>
        </div>

        <div className="cl-field">
          <label>Target Section</label>
          <select
            value={assignmentForm.section}
            onChange={(e) =>
              setAssignmentForm({
                ...assignmentForm,
                section: e.target.value,
              })
            }
            required
          >
            <option value="Featured Articles">Featured Articles</option>
            <option value="Member Contributions">Member Contributions</option>
          </select>
        </div>

        <div className="cl-modal-actions">
          <button
            type="button"
            className="cl-btn secondary"
            onClick={() => setModal("")}
          >
            Cancel
          </button>
          <button type="submit" className="cl-btn">
            Assign Article
          </button>
        </div>
      </form>
    </div>
  </div>
)}

    </div>
  );
}
