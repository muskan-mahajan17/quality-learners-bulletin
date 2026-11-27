
import React, { useMemo, useState } from "react";

const issues = [
  "BLQ-006 · Quality in Everyday Practice",
  "kjhafks · nknkj112 · Quality Management",
  "BLQ-004 · From Capability to Culture",
  "BLQ-005 · Quality in everyday practice",
];

const speakers = [
  "Dr Subhash Pande",
  "Dr Govind Shankar Pande",
  "Mr Amit Guru",
  "Dr Sanjit Singh Lamba",
];

const initialSessions = [
  {
    id: "QL26/310",
    title: "Supply chain resilience",
    speaker: "Dr Sanjit Singh Lamba",
    date: "2026-10-25",
    bulletin: "BLQ-004",
    status: "Reviewed",
    summary: "",
    learnings: "",
    source: "",
    documents: "",
  },
  {
    id: "QL26/309",
    title: "AI-driven pharmaceutical quality control",
    speaker: "Mr Amit Guru",
    date: "2026-10-18",
    bulletin: "BLQ-004",
    status: "Reviewed",
    summary: "",
    learnings: "",
    source: "",
    documents: "",
  },
  {
    id: "QL26/308",
    title: "Problem solving through scientific root cause analysis, validation and CAPA effectiveness",
    speaker: "Dr Govind Shankar Pande",
    date: "2026-10-11",
    bulletin: "BLQ-004",
    status: "Reviewed",
    summary: "",
    learnings: "",
    source: "",
    documents: "",
  },
  {
    id: "QL26/307",
    title: "Purpose and importance of vendor qualification in achieving consistent quality",
    speaker: "Dr Subhash Pande",
    date: "2026-10-04",
    bulletin: "BLQ-004",
    status: "Reviewed",
    summary: "",
    learnings: "",
    source: "",
    documents: "",
  },
];

const statuses = [
  "Draft",
  "Unverified",
  "Verified",
  "Reviewed",
  "Approved",
  "Re-verification required",
];

const emptyForm = {
  title: "",
  speaker: "",
  date: "",
  bulletin: "",
  summary: "",
  learnings: "",
  source: "",
  documents: "",
};

function SundayLearningJourney() {
  const [sessions, setSessions] = useState(initialSessions);
  const [search, setSearch] = useState("");
  const [issueFilter, setIssueFilter] = useState("All issues");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [speakerFilter, setSpeakerFilter] = useState("All speakers");
  const [view, setView] = useState("sessions");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(9);

  const filteredSessions = useMemo(() => {
    return sessions.filter((item) => {
      const query = search.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.speaker.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query);

      const matchesIssue =
        issueFilter === "All issues" ||
        item.bulletin === issueFilter.split(" · ")[0];

      const matchesStatus =
        statusFilter === "All statuses" || item.status === statusFilter;

      const matchesSpeaker =
        speakerFilter === "All speakers" || item.speaker === speakerFilter;

      return matchesSearch && matchesIssue && matchesStatus && matchesSpeaker;
    });
  }, [sessions, search, issueFilter, statusFilter, speakerFilter]);

  const updateForm = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const saveSession = (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.speaker ||
      !form.date ||
      !form.bulletin ||
      !form.summary.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const newSession = {
      ...form,
      id: `QL26/${311 + sessions.length - initialSessions.length}`,
      status: "Draft",
    };

    setSessions((prev) => [newSession, ...prev]);
    setForm(emptyForm);
    setShowForm(false);
    setError("");
  };

  const updateStatus = (id, status) => {
    setSessions((prev) =>
      prev.map((item) => item.id === id ? { ...item, status } : item)
    );
    setSelected((prev) =>
      prev?.id === id ? { ...prev, status } : prev
    );
  };

  const generateSummary = () => {
    if (!selected) return;

    const generated = [
      selected.title,
      selected.summary,
      selected.learnings,
    ].filter(Boolean).join("\n\n");

    setSessions((prev) =>
      prev.map((item) =>
        item.id === selected.id
          ? { ...item, summary: generated || "Summary pending." }
          : item
      )
    );

    setSelected((prev) => ({
      ...prev,
      summary: generated || "Summary pending.",
    }));
  };

  const monthName = new Date(2026, calendarMonth).toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const calendarSessions = sessions.filter((item) => {
    const date = new Date(item.date + "T00:00:00");
    return date.getMonth() === calendarMonth && date.getFullYear() === 2026;
  });

  const formatDate = (date) =>
    date
      ? new Date(date + "T00:00:00").toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";

  return (
    <div className="slj-page">
      <style>{`
        .slj-page {
          color: #20334a;
          font-family: inherit;
          padding-bottom: 30px;
        }
        .slj-header {
          background: linear-gradient(120deg,#142b49,#087f86);
          color: white;
          padding: 26px 28px;
          border-radius: 16px;
          margin-bottom: 22px;
          box-shadow: 0 8px 22px #142b4920;
        }
        .slj-eyebrow {
          color: #a9e6e3;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .slj-header h1 {
          font-size: 27px;
          font-weight: 800;
          margin: 0;
        }
        .slj-header p {
          color: #d5e8ed;
          font-size: 13px;
          margin: 8px 0 0;
        }
        .slj-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }
        .slj-actions { display:flex; gap:10px; flex-wrap:wrap; }
        .slj-btn {
          border: 0;
          border-radius: 9px;
          padding: 11px 16px;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
        }
        .slj-primary { background:#087f86; color:white; }
        .slj-secondary { background:white; color:#26435a; border:1px solid #dce5eb; }
        .slj-filters {
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:12px;
          padding:16px;
          background:white;
          border:1px solid #e3eaf0;
          border-radius:13px;
          margin-bottom:18px;
        }
        .slj-input, .slj-select, .slj-textarea {
          width:100%;
          box-sizing:border-box;
          border:1px solid #dce5eb;
          border-radius:9px;
          padding:11px 12px;
          font-size:13px;
          color:#263b50;
          background:white;
          outline:none;
        }
        .slj-input:focus, .slj-select:focus, .slj-textarea:focus {
          border-color:#07878a;
          box-shadow:0 0 0 3px #07878a15;
        }
        .slj-table-wrap {
          background:white;
          border:1px solid #e3eaf0;
          border-radius:14px;
          overflow-x:auto;
        }
        .slj-table { width:100%; border-collapse:collapse; min-width:700px; }
        .slj-table th {
          text-align:left;
          padding:15px 17px;
          background:#f5f8fa;
          color:#66788a;
          font-size:11px;
          text-transform:uppercase;
          letter-spacing:.6px;
        }
        .slj-table td {
          padding:16px 17px;
          border-top:1px solid #edf1f4;
          font-size:13px;
        }
        .slj-title {
          color:#173a55;
          font-weight:750;
          cursor:pointer;
        }
        .slj-title:hover { color:#07878a; }
        .slj-id { display:block; color:#8795a3; font-size:11px; margin-top:5px; }
        .slj-status {
          display:inline-block;
          border-radius:20px;
          padding:6px 10px;
          background:#e6f5ef;
          color:#18734e;
          font-size:11px;
          font-weight:750;
          white-space:nowrap;
        }
        .slj-empty { padding:35px; text-align:center; color:#7b8996; }
        .slj-overlay {
          position:fixed; inset:0; z-index:999;
          background:#08182799; display:flex;
          align-items:center; justify-content:center;
          padding:18px; overflow-y:auto;
        }
        .slj-modal {
          background:white; border-radius:16px; padding:24px;
          width:100%; max-width:650px; max-height:90vh;
          overflow-y:auto; box-shadow:0 20px 60px #07182740;
        }
        .slj-modal h2 { margin:0 0 18px; color:#18334d; font-size:21px; }
        .slj-form-grid {
          display:grid; grid-template-columns:1fr 1fr; gap:14px;
        }
        .slj-field label {
          display:block; font-size:12px; font-weight:700;
          color:#53677a; margin-bottom:7px;
        }
        .slj-field.full { grid-column:1/-1; }
        .slj-textarea { min-height:90px; resize:vertical; }
        .slj-error { color:#c0392b; font-size:12px; margin-top:12px; }
        .slj-modal-footer {
          display:flex; justify-content:flex-end; gap:10px;
          margin-top:20px; flex-wrap:wrap;
        }
        .slj-detail {
          background:#f6f9fb; border:1px solid #e7edf1;
          padding:14px; border-radius:10px; margin:12px 0;
        }
        .slj-detail small { color:#788898; font-weight:700; }
        .slj-detail p { white-space:pre-wrap; font-size:13px; line-height:1.7; margin:7px 0 0; }
        .slj-calendar-head {
          display:flex; align-items:center; justify-content:space-between;
          padding:17px; border-bottom:1px solid #edf1f4;
        }
        .slj-calendar-list { padding:18px; display:grid; gap:10px; }
        .slj-calendar-item {
          border:1px solid #e3eaf0; border-radius:10px;
          padding:13px; display:flex; justify-content:space-between;
          gap:12px; align-items:center;
        }
        @media(max-width:750px) {
          .slj-filters { grid-template-columns:1fr 1fr; }
          .slj-form-grid { grid-template-columns:1fr; }
          .slj-field.full { grid-column:auto; }
        }
        @media(max-width:480px) {
          .slj-filters { grid-template-columns:1fr; }
          .slj-header { padding:21px; }
        }
      `}</style>

      <div className="slj-header">
        <div className="slj-eyebrow">Editorial workspace</div>
        <h1>Sunday Learning Journey</h1>
        <p>Record sessions and link reviewed summaries to issues.</p>
      </div>

      <div className="slj-toolbar">
        <div className="slj-actions">
          <button
            className={`slj-btn ${view === "sessions" ? "slj-primary" : "slj-secondary"}`}
            onClick={() => setView("sessions")}
          >
            Session list
          </button>
          <button
            className={`slj-btn ${view === "calendar" ? "slj-primary" : "slj-secondary"}`}
            onClick={() => setView("calendar")}
          >
            Session calendar
          </button>
        </div>
        <button className="slj-btn slj-primary" onClick={() => setShowForm(true)}>
          + New session
        </button>
      </div>

      <div className="slj-filters">
        <input
          className="slj-input"
          placeholder="Search sessions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="slj-select" value={issueFilter} onChange={(e) => setIssueFilter(e.target.value)}>
          <option>All issues</option>
          {issues.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="slj-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All statuses</option>
          {statuses.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="slj-select" value={speakerFilter} onChange={(e) => setSpeakerFilter(e.target.value)}>
          <option>All speakers</option>
          {speakers.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>

      {view === "sessions" ? (
        <div className="slj-table-wrap">
          <table className="slj-table">
            <thead>
              <tr>
                <th>Session</th>
                <th>Speaker</th>
                <th>Date / Updated</th>
                <th>Bulletin</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="slj-title" onClick={() => setSelected(item)}>
                      {item.title}
                    </span>
                    <span className="slj-id">{item.id}</span>
                  </td>
                  <td>{item.speaker}</td>
                  <td>{formatDate(item.date)}</td>
                  <td>{item.bulletin}</td>
                  <td><span className="slj-status">{item.status}</span></td>
                </tr>
              ))}
              {filteredSessions.length === 0 && (
                <tr><td colSpan="5" className="slj-empty">No sessions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="slj-table-wrap">
          <div className="slj-calendar-head">
            <button className="slj-btn slj-secondary" onClick={() => setCalendarMonth((m) => Math.max(0, m - 1))}>←</button>
            <strong>{monthName}</strong>
            <button className="slj-btn slj-secondary" onClick={() => setCalendarMonth((m) => Math.min(11, m + 1))}>→</button>
          </div>
          <div className="slj-calendar-list">
            {calendarSessions.map((item) => (
              <div className="slj-calendar-item" key={item.id}>
                <div>
                  <div className="slj-title" onClick={() => setSelected(item)}>{item.title}</div>
                  <span className="slj-id">{item.speaker} · {item.id}</span>
                </div>
                <strong>{formatDate(item.date)}</strong>
              </div>
            ))}
            {calendarSessions.length === 0 && <div className="slj-empty">No sessions scheduled for this month.</div>}
          </div>
        </div>
      )}

      {showForm && (
        <div className="slj-overlay" onClick={() => setShowForm(false)}>
          <form className="slj-modal" onSubmit={saveSession} onClick={(e) => e.stopPropagation()}>
            <h2>New session</h2>
            <div className="slj-form-grid">
              <div className="slj-field full">
                <label>Session title *</label>
                <input className="slj-input" value={form.title} onChange={(e) => updateForm("title", e.target.value)} placeholder="Enter session title" />
              </div>
              <div className="slj-field">
                <label>Speaker *</label>
                <select className="slj-select" value={form.speaker} onChange={(e) => updateForm("speaker", e.target.value)}>
                  <option value="">Select speaker</option>
                  {speakers.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="slj-field">
                <label>Session date *</label>
                <input type="date" className="slj-input" value={form.date} onChange={(e) => updateForm("date", e.target.value)} />
              </div>
              <div className="slj-field full">
                <label>Linked bulletin *</label>
                <select className="slj-select" value={form.bulletin} onChange={(e) => updateForm("bulletin", e.target.value)}>
                  <option value="">Select bulletin</option>
                  {issues.map((issue) => <option key={issue} value={issue.split(" · ")[0]}>{issue}</option>)}
                </select>
              </div>
              <div className="slj-field full">
                <label>Session summary *</label>
                <textarea className="slj-textarea" value={form.summary} onChange={(e) => updateForm("summary", e.target.value)} placeholder="Enter session summary" />
              </div>
              <div className="slj-field full">
                <label>Key learnings</label>
                <textarea className="slj-textarea" value={form.learnings} onChange={(e) => updateForm("learnings", e.target.value)} placeholder="Record key learnings" />
              </div>
              <div className="slj-field">
                <label>Supporting source</label>
                <input className="slj-input" value={form.source} onChange={(e) => updateForm("source", e.target.value)} placeholder="Source / reference" />
              </div>
              <div className="slj-field">
                <label>Linked documents</label>
                <input className="slj-input" value={form.documents} onChange={(e) => updateForm("documents", e.target.value)} placeholder="Document link" />
              </div>
            </div>
            {error && <div className="slj-error">{error}</div>}
            <div className="slj-modal-footer">
              <button type="button" className="slj-btn slj-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="slj-btn slj-primary">Save session</button>
            </div>
          </form>
        </div>
      )}

      {selected && (
        <div className="slj-overlay" onClick={() => setSelected(null)}>
          <div className="slj-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{selected.title}</h2>
            <p style={{ color: "#728292", fontSize: 13 }}>
              {selected.id} · {selected.speaker} · {formatDate(selected.date)}
            </p>
            <div className="slj-detail">
              <small>Linked bulletin</small>
              <p>{selected.bulletin}</p>
            </div>
            <div className="slj-detail">
              <small>Session summary</small>
              <p>{selected.summary || "No summary recorded."}</p>
            </div>
            <div className="slj-detail">
              <small>Key learnings</small>
              <p>{selected.learnings || "No key learnings recorded."}</p>
            </div>
            <div className="slj-detail">
              <small>Supporting source</small>
              <p>{selected.source || "No source added."}</p>
            </div>
            <div className="slj-detail">
              <small>Linked documents</small>
              <p>{selected.documents || "No documents linked."}</p>
            </div>
            <div className="slj-detail">
              <small>Current status</small>
              <p>{selected.status}</p>
            </div>
            <div className="slj-modal-footer" style={{ justifyContent: "space-between" }}>
              <button className="slj-btn slj-secondary" onClick={() => setSelected(null)}>Close</button>
              <div className="slj-actions">
                <button className="slj-btn slj-secondary" onClick={generateSummary}>Generate Rule-Based Summary</button>
                {selected.status !== "Reviewed" && (
                  <button
                    className="slj-btn slj-primary"
                    onClick={() => updateStatus(selected.id, "Reviewed")}
                  >
                    Mark Reviewed
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SundayLearningJourney;
