
import { useMemo, useState } from "react";

const issues = [
  "BLQ-006 · Quality in Everyday Practice",
  "kjhafks · nknkj112 · Quality Management",
  "BLQ-004 · From Capability to Culture",
  "BLQ-005 · Quality in everyday practice",
];

const legalStatuses = [
  "Recommendation",
  "Draft Notification",
  "Final Notification",
  "Effective Requirement",
  "Withdrawn/Superseded",
];

const recordStatuses = [
  "Draft",
  "Unverified",
  "Verified",
  "Reviewed",
  "Approved",
  "Re-verification required",
];

const authorities = [
  "DTAB",
  "DCC",
  "CDSCO",
  "Ministry of Health and Family Welfare",
  "Other",
];

const initialRecords = [
  {
    id: "BLQ004-IND-5",
    title: "Cough syrup labelling",
    authority: "DCC",
    date: "2026-09-18",
    legal: "Recommendation",
    decision:
      "DCC agreed in principle to a proposed Rule 96 labelling change concerning cough syrup and young children.",
    impact: "",
    expected: "",
    proactive: "",
    source: "Issue 4 · Section 8.4 · Page 28",
    url: "",
    previous: "Issue 3, as cited in BLQ-004",
    issue: issues[2],
    status: "Re-verification required",
  },
  {
    id: "BLQ004-IND-6",
    title: "Common QC laboratory for adjacent units",
    authority: "DCC",
    date: "2026-09-18",
    legal: "Recommendation",
    decision:
      "Issue 4 reports that DCC declined the shared QC laboratory arrangement for separately licensed premises described in the proceedings.",
    impact: "",
    expected: "",
    proactive: "",
    source: "Issue 4 · Section 8.4 · Page 29",
    url: "",
    previous: "Issue 3, as cited in BLQ-004",
    issue: issues[2],
    status: "Re-verification required",
  },
  {
    id: "BLQ004-IND-7",
    title: "Medical Devices Rules, Rule 30(1)",
    authority: "DCC",
    date: "2026-09-18",
    legal: "Recommendation",
    decision:
      "DCC recommended an amendment concerning Licensing Authority powers in cases of contravention.",
    impact: "",
    expected: "",
    proactive: "",
    source: "Issue 4 · Section 8.4 · Page 29",
    url: "",
    previous: "Issue 3, as cited in BLQ-004",
    issue: issues[2],
    status: "Re-verification required",
  },
  {
    id: "BLQ004-IND-1",
    title: "Proposed lindane prohibition",
    authority: "DTAB",
    date: "2026-08-27",
    legal: "Recommendation",
    decision:
      "DTAB recommended prohibiting manufacture, sale and import of lindane and formulations containing it.",
    impact: "",
    expected: "",
    proactive: "",
    source: "Issue 4 · Section 8.1 · Page 27",
    url: "",
    previous: "Issue 3, as cited in BLQ-004",
    issue: issues[2],
    status: "Re-verification required",
  },
  {
    id: "BLQ004-IND-2",
    title: "New nicotine formulations",
    authority: "DTAB",
    date: "2026-08-27",
    legal: "Recommendation",
    decision: "DTAB recommended against approving new nicotine formulations.",
    impact: "",
    expected: "",
    proactive: "",
    source: "Issue 4 · Section 8.1 · Page 27",
    url: "",
    previous: "Issue 3, as cited in BLQ-004",
    issue: issues[2],
    status: "Re-verification required",
  },
  {
    id: "BLQ004-IND-3",
    title: "GMP provisions for trial batches",
    authority: "DTAB",
    date: "2026-08-27",
    legal: "Recommendation",
    decision:
      "DTAB proposed clarifying Rules 55 and 63 of the New Drugs and Clinical Trials Rules, 2019, regarding trial batches.",
    impact: "",
    expected: "",
    proactive: "",
    source: "Issue 4 · Section 8.2 · Page 27",
    url: "",
    previous: "Issue 3, as cited in BLQ-004",
    issue: issues[2],
    status: "Re-verification required",
  },
  {
    id: "BLQ004-IND-4",
    title: "Medical device test licence exemption",
    authority: "DTAB",
    date: "2026-08-27",
    legal: "Recommendation",
    decision:
      "DTAB recommended an exemption for certain medical devices made solely for testing, evaluation, demonstration or training.",
    impact: "",
    expected: "",
    proactive: "",
    source: "Issue 4 · Section 8.3 · Page 28",
    url: "",
    previous: "Issue 3, as cited in BLQ-004",
    issue: issues[2],
    status: "Re-verification required",
  },
];

const emptyForm = {
  title: "",
  authority: "DTAB",
  date: "",
  legal: "Recommendation",
  decision: "",
  impact: "",
  expected: "",
  proactive: "",
  source: "",
  url: "",
  previous: "",
  issue: issues[2],
};

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function IndianRegulatoryIntelligence() {
  const [records, setRecords] = useState(initialRecords);
  const [search, setSearch] = useState("");
  const [issueFilter, setIssueFilter] = useState("All issues");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [legalFilter, setLegalFilter] = useState("All legal statuses");

  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        item.title,
        item.id,
        item.authority,
        item.decision,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      return (
        matchesSearch &&
        (issueFilter === "All issues" || item.issue === issueFilter) &&
        (statusFilter === "All statuses" ||
          item.status === statusFilter) &&
        (legalFilter === "All legal statuses" ||
          item.legal === legalFilter)
      );
    });
  }, [records, search, issueFilter, statusFilter, legalFilter]);

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setForm({
      ...emptyForm,
      ...item,
    });
    setError("");
    setSelected(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const saveRecord = (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.authority ||
      !form.date ||
      !form.legal ||
      !form.decision.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.url.trim()) {
      try {
        const url = new URL(form.url);
        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        setError("Please enter a valid HTTP or HTTPS source URL.");
        return;
      }
    }

    if (editingId) {
      setRecords((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, ...form, id: editingId }
            : item
        )
      );
    } else {
      const nextNumber =
        Math.max(
          0,
          ...records.map((r) => Number(r.id.split("-").pop()) || 0)
        ) + 1;

      const newRecord = {
        ...form,
        id: `BLQ004-IND-${nextNumber}`,
        status: "Draft",
      };

      setRecords((prev) => [newRecord, ...prev]);
    }

    closeForm();
  };

  const updateStatus = (id, status) => {
    setRecords((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );

    setSelected((prev) =>
      prev?.id === id ? { ...prev, status } : prev
    );
  };

  const deleteRecord = (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    setRecords((prev) => prev.filter((item) => item.id !== id));
    setSelected(null);
  };

  const field = (label, name, type = "text", required = false) => (
    <div className="ir-field" key={name}>
      <label>
        {label} {required && <span>*</span>}
      </label>

      {type === "textarea" ? (
        <textarea
          name={name}
          value={form[name] || ""}
          onChange={handleChange}
          required={required}
          rows={3}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={form[name] || ""}
          onChange={handleChange}
          required={required}
        />
      )}
    </div>
  );

  const selectField = (label, name, options, required = false) => (
    <div className="ir-field" key={name}>
      <label>
        {label} {required && <span>*</span>}
      </label>

      <select
        name={name}
        value={form[name] || ""}
        onChange={handleChange}
        required={required}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="ir-page">
      <style>{`
        .ir-page {
          color: #24364b;
          padding: 24px;
          background: #f4f7fb;
          min-height: 100vh;
        }
        .ir-wrap { max-width: 1500px; margin: auto; }
        .ir-breadcrumb {
          font-size: 12px; color: #718096;
          margin-bottom: 16px;
        }
        .ir-header {
          display: flex; justify-content: space-between;
          align-items: center; gap: 18px; flex-wrap: wrap;
          padding: 25px 28px; border-radius: 16px;
          color: white;
          background: linear-gradient(115deg,#142b49,#087f86);
          box-shadow: 0 8px 22px rgba(20,43,73,.15);
          margin-bottom: 22px;
        }
        .ir-eyebrow {
          color: #a9e6e3; font-size: 11px;
          font-weight: 800; letter-spacing: 1.6px;
          text-transform: uppercase; margin-bottom: 8px;
        }
        .ir-header h1 { margin: 0; font-size: 26px; font-weight: 800; }
        .ir-header p { margin: 8px 0 0; color: #d5e8ed; font-size: 13px; }
        .ir-btn {
          border: 0; border-radius: 8px; padding: 11px 16px;
          font-size: 13px; font-weight: 700; cursor: pointer;
          transition: .2s;
        }
        .ir-primary { background: #087f86; color: white; }
        .ir-primary:hover { background: #066a70; }
        .ir-white { background: white; color: #126c70; }
        .ir-white:hover { background: #e8f5f3; }
        .ir-outline {
          color: #087f86; background: white;
          border: 1px solid #c8e1df;
        }
        .ir-danger { background: #fff0f0; color: #b42318; }
        .ir-card {
          background: white; border: 1px solid #e1e7ef;
          border-radius: 13px; padding: 20px;
          box-shadow: 0 3px 12px rgba(20,43,73,.04);
        }
        .ir-card-title {
          font-size: 17px; font-weight: 800; margin: 0;
          color: #23364c;
        }
        .ir-subtitle { color: #7b8796; font-size: 12px; margin-top: 6px; }
        .ir-filters {
          display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 12px; margin: 20px 0;
        }
        .ir-filters input, .ir-filters select,
        .ir-field input, .ir-field select, .ir-field textarea {
          width: 100%; box-sizing: border-box;
          border: 1px solid #dce3eb; border-radius: 8px;
          padding: 11px 12px; background: white;
          color: #26384d; font: inherit; font-size: 13px;
          outline: none;
        }
        .ir-filters input:focus, .ir-filters select:focus,
        .ir-field input:focus, .ir-field select:focus,
        .ir-field textarea:focus {
          border-color: #0b8987;
          box-shadow: 0 0 0 3px rgba(8,127,134,.09);
        }
        .ir-table-wrap { overflow-x: auto; margin-top: 18px; }
        .ir-table { width: 100%; min-width: 850px; border-collapse: collapse; }
        .ir-table th {
          background: #f5f8fb; color: #738195;
          text-transform: uppercase; letter-spacing: .6px;
          font-size: 10px; text-align: left;
          padding: 14px 13px; border-top: 1px solid #e9edf2;
          border-bottom: 1px solid #e9edf2;
        }
        .ir-table td {
          padding: 15px 13px; border-bottom: 1px solid #edf0f4;
          font-size: 12px; vertical-align: middle;
        }
        .ir-table tr:hover td { background: #fafcfd; }
        .ir-record-title { font-weight: 750; color: #263a50; }
        .ir-record-id { display: block; margin-top: 5px; color: #8290a1; font-size: 11px; }
        .ir-pill {
          display: inline-block; border-radius: 30px;
          padding: 6px 10px; font-size: 10px; font-weight: 750;
          white-space: nowrap;
        }
        .ir-legal { background: #eef5ff; color: #38699c; }
        .ir-status { background: #fff4df; color: #96620a; }
        .ir-draft { background: #f0f2f5; color: #667085; }
        .ir-verified { background: #e7f7ef; color: #167448; }
        .ir-reviewed { background: #e8f4ff; color: #2165a0; }
        .ir-approved { background: #e5f6ed; color: #126a43; }
        .ir-actions { display: flex; gap: 7px; flex-wrap: wrap; }
        .ir-small {
          padding: 7px 10px; border: 1px solid #dce6e8;
          color: #087f86; background: white; border-radius: 7px;
          font-size: 11px; font-weight: 700; cursor: pointer;
        }
        .ir-empty { padding: 40px 15px; text-align: center; color: #8290a1; font-size: 13px; }
        .ir-modal-backdrop {
          position: fixed; inset: 0; z-index: 1000;
          background: rgba(12,27,44,.62); display: flex;
          align-items: center; justify-content: center;
          padding: 18px; overflow-y: auto;
        }
        .ir-modal {
          background: white; width: 100%; max-width: 850px;
          max-height: 92vh; overflow-y: auto; border-radius: 16px;
          box-shadow: 0 20px 70px rgba(0,0,0,.22);
        }
        .ir-modal-head {
          display: flex; justify-content: space-between;
          align-items: flex-start; gap: 15px;
          padding: 22px 25px; color: white;
          background: linear-gradient(110deg,#142b49,#087f86);
          position: sticky; top: 0; z-index: 2;
        }
        .ir-modal-head h2 { margin: 0; font-size: 19px; }
        .ir-modal-head p { margin: 6px 0 0; color: #d5e8ed; font-size: 12px; }
        .ir-close {
          border: 0; color: white; background: rgba(255,255,255,.15);
          border-radius: 8px; padding: 5px 11px; font-size: 20px; cursor: pointer;
        }
        .ir-modal-body { padding: 24px; }
        .ir-form-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 17px;
        }
        .ir-field label {
          display: block; margin-bottom: 7px; font-size: 12px;
          font-weight: 750; color: #42546a;
        }
        .ir-field label span { color: #d04444; }
        .ir-field textarea { resize: vertical; min-height: 82px; }
        .ir-wide { grid-column: 1 / -1; }
        .ir-error {
          margin: 15px 0; background: #fff0f0; color: #b42318;
          border: 1px solid #f4caca; padding: 11px 13px;
          border-radius: 8px; font-size: 12px;
        }
        .ir-modal-footer {
          display: flex; justify-content: flex-end; gap: 10px;
          padding: 17px 24px; border-top: 1px solid #edf0f4;
          position: sticky; bottom: 0; background: white;
        }
        .ir-detail-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
        }
        .ir-detail {
          background: #f7f9fb; border: 1px solid #edf0f4;
          border-radius: 9px; padding: 13px;
        }
        .ir-detail small {
          display: block; color: #8491a1; font-size: 10px;
          text-transform: uppercase; font-weight: 750;
          letter-spacing: .5px; margin-bottom: 7px;
        }
        .ir-detail p { margin: 0; font-size: 13px; line-height: 1.6; white-space: pre-wrap; }
        @media(max-width:800px) {
          .ir-filters { grid-template-columns: 1fr 1fr; }
        }
        @media(max-width:560px) {
          .ir-page { padding: 13px; }
          .ir-filters, .ir-form-grid, .ir-detail-grid { grid-template-columns: 1fr; }
          .ir-wide { grid-column: auto; }
          .ir-header { padding: 20px; }
          .ir-header h1 { font-size: 21px; }
        }
      `}</style>

      <div className="ir-wrap">
        <div className="ir-breadcrumb">
          Workspace / Indian Regulatory Intelligence
        </div>

        <header className="ir-header">
          <div>
            <div className="ir-eyebrow">Regulatory Intelligence / India</div>
            <h1>Indian Regulatory Intelligence</h1>
            <p>Track regulatory recommendations and legal status.</p>
          </div>

          <button className="ir-btn ir-white" onClick={openNewForm}>
            + New indian regulatory record
          </button>
        </header>

        <section className="ir-card">
          <h2 className="ir-card-title">Intelligence table</h2>
          <p className="ir-subtitle">
            Track Indian regulatory recommendations, decisions and their legal status.
          </p>

          <div className="ir-filters">
            <input
              placeholder="Search records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={issueFilter}
              onChange={(e) => setIssueFilter(e.target.value)}
            >
              <option>All issues</option>
              {issues.map((issue) => (
                <option key={issue}>{issue}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All statuses</option>
              {recordStatuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>

            <select
              value={legalFilter}
              onChange={(e) => setLegalFilter(e.target.value)}
            >
              <option>All legal statuses</option>
              {legalStatuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          <div className="ir-table-wrap">
            <table className="ir-table">
              <thead>
                <tr>
                  <th>Indian regulatory record</th>
                  <th>Legal status</th>
                  <th>Date / Updated</th>
                  <th>Bulletin</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="ir-record-title">{item.title}</span>
                      <span className="ir-record-id">{item.id}</span>
                    </td>

                    <td>
                      <span className="ir-pill ir-legal">{item.legal}</span>
                    </td>

                    <td>{formatDate(item.date)}</td>

                    <td>{item.issue?.split(" · ")[0] || "—"}</td>

                    <td>
                      <span
                        className={`ir-pill ${
                          item.status === "Approved"
                            ? "ir-approved"
                            : item.status === "Verified"
                            ? "ir-verified"
                            : item.status === "Reviewed"
                            ? "ir-reviewed"
                            : item.status === "Draft"
                            ? "ir-draft"
                            : "ir-status"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="ir-small"
                        onClick={() => setSelected(item)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      <div className="ir-empty">
                        No Indian regulatory records found.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {showForm && (
        <div className="ir-modal-backdrop" onMouseDown={closeForm}>
          <div className="ir-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="ir-modal-head">
              <div>
                <h2>
                  {editingId ? "Edit Indian regulatory record" : "New Indian regulatory record"}
                </h2>
                <p>Enter the regulatory decision and supporting source information.</p>
              </div>
              <button className="ir-close" onClick={closeForm}>×</button>
            </div>

            <form onSubmit={saveRecord}>
              <div className="ir-modal-body">
                <div className="ir-form-grid">
                  {selectField("Linked bulletin", "issue", issues, true)}
                  {field("Item title", "title", "text", true)}
                  {selectField("Authority", "authority", authorities, true)}
                  {field("Meeting or notification date", "date", "date", true)}
                  {selectField("Current legal status", "legal", legalStatuses, true)}

                  <div className="ir-field ir-wide">
                    <label>Decision or recommendation <span>*</span></label>
                    <textarea
                      name="decision"
                      value={form.decision}
                      onChange={handleChange}
                      required
                      rows={4}
                    />
                  </div>

                  {field("Impact on industry", "impact", "textarea")}
                  {field("Expected action", "expected", "textarea")}
                  {field("Proactive recommendation", "proactive", "textarea")}
                  {field("Source reference", "source", "textarea")}
                  {field("Source document URL", "url", "url")}
                  {field("Previous issue reference", "previous")}
                </div>

                {error && <div className="ir-error">{error}</div>}
              </div>

              <div className="ir-modal-footer">
                <button type="button" className="ir-btn ir-outline" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="ir-btn ir-primary">
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="ir-modal-backdrop" onMouseDown={() => setSelected(null)}>
          <div className="ir-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="ir-modal-head">
              <div>
                <h2>{selected.title}</h2>
                <p>{selected.id} · {selected.authority}</p>
              </div>
              <button className="ir-close" onClick={() => setSelected(null)}>×</button>
            </div>

            <div className="ir-modal-body">
              <div className="ir-actions" style={{ marginBottom: 18 }}>
                <span className="ir-pill ir-legal">{selected.legal}</span>
                <span className="ir-pill ir-status">{selected.status}</span>
              </div>

              <div className="ir-detail-grid">
                {[
                  ["Authority", selected.authority],
                  ["Meeting or notification date", formatDate(selected.date)],
                  ["Linked bulletin", selected.issue],
                  ["Legal status", selected.legal],
                  ["Decision or recommendation", selected.decision],
                  ["Impact on industry", selected.impact],
                  ["Expected action", selected.expected],
                  ["Proactive recommendation", selected.proactive],
                  ["Source reference", selected.source],
                  ["Previous issue reference", selected.previous],
                  ["Source document URL", selected.url],
                ].map(([label, value]) => (
                  <div className="ir-detail" key={label}>
                    <small>{label}</small>
                    <p>{value || "—"}</p>
                  </div>
                ))}
              </div>

              {selected.url && (
                <p style={{ marginTop: 15 }}>
                  <a href={selected.url} target="_blank" rel="noreferrer">
                    Open source document ↗
                  </a>
                </p>
              )}
            </div>

            <div className="ir-modal-footer" style={{ flexWrap: "wrap" }}>
              <button
                className="ir-btn ir-outline"
                onClick={() => openEditForm(selected)}
              >
                Edit record
              </button>

              {selected.status !== "Verified" &&
                selected.status !== "Reviewed" &&
                selected.status !== "Approved" && (
                  <button
                    className="ir-btn ir-primary"
                    onClick={() => updateStatus(selected.id, "Verified")}
                  >
                    Verify source
                  </button>
                )}

              {selected.status === "Verified" && (
                <button
                  className="ir-btn ir-primary"
                  onClick={() => updateStatus(selected.id, "Reviewed")}
                >
                  Mark reviewed
                </button>
              )}

              <button
                className="ir-btn ir-danger"
                onClick={() => deleteRecord(selected.id)}
              >
                Delete record
              </button>

              <button
                className="ir-btn ir-outline"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
