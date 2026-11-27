
import React, { useMemo, useState } from "react";

const initialCases = [
  {
    id: "BLQ004-FDA-733215",
    company: "Rohto Pharmaceutical Co., Ltd.",
    agency: "U.S. Food and Drug Administration",
    date: "2026-10-14",
    marcs: "733215",
    fei: "",
    inspection: "",
    country: "",
    product: "",
    regulation: "Aseptic practices",
    observations:
      "Issue 4 reports concerns involving monitoring and cleaning record integrity, aseptic operations, inspection and product claims.",
    action: "",
    impact: "",
    learning: "",
    learn: "",
    unlearn: "",
    relearn: "",
    url: "",
    source: "",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-729208",
    company: "Olympus Medical Systems Corporation",
    agency: "U.S. Food and Drug Administration",
    date: "2026-10-07",
    marcs: "729208",
    regulation: "Medical devices",
    observations:
      "Issue 4 covers device design controls, process validation, corrective actions and medical device reporting.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-725136",
    company: "Lovelace Biomedical Research Institute",
    agency: "U.S. Food and Drug Administration",
    date: "2026-10-06",
    marcs: "725136",
    regulation: "Good Laboratory Practice",
    observations:
      "Issue 4 describes a concern about Quality Assurance review of a final study report against the underlying raw data.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-736056",
    company: "Eurofins SF Analytical Laboratories, Inc.",
    agency: "U.S. Food and Drug Administration",
    date: "2026-10-06",
    marcs: "736056",
    regulation: "Laboratory records",
    observations:
      "Issue 4 discusses the completeness and suitability of microbiological records and Quality Unit oversight.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-734538",
    company: "Silgan Dispensing Systems",
    agency: "U.S. Food and Drug Administration",
    date: "2026-10-05",
    marcs: "734538",
    regulation: "Laboratory investigations",
    observations:
      "Issue 4 lists microbiological investigations, contamination controls, stability reporting and product claims among the topics covered.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-734782",
    company: "Hanlim Pharm Co., Ltd.",
    agency: "U.S. Food and Drug Administration",
    date: "2026-10-02",
    marcs: "734782",
    regulation: "Aseptic practices",
    observations:
      "Issue 4 summarizes concerns involving aseptic practices, equipment controls, monitoring and inspection.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-732511",
    company: "Zhejiang Gaorong Cosmetic Co., Ltd.",
    agency: "U.S. Food and Drug Administration",
    date: "2026-10-01",
    marcs: "732511",
    regulation: "Supplier controls",
    observations:
      "Issue 4 discusses component identity testing, certificate-of-analysis reliability and Quality Unit oversight.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-737964",
    company: "Signature Formulations LLC",
    agency: "U.S. Food and Drug Administration",
    date: "2026-10-01",
    marcs: "737964",
    regulation: "Contamination control",
    observations:
      "Issue 4 reports contamination and sanitation concerns involving contract-manufactured lots and shared equipment.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-733231",
    company: "Baxter International Inc.",
    agency: "U.S. Food and Drug Administration",
    date: "2026-09-29",
    marcs: "733231",
    regulation: "Contamination control",
    observations:
      "Issue 4 highlights cross-contamination, inspection and environmental monitoring concerns, including repeat findings.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
  {
    id: "BLQ004-FDA-735284",
    company: "SnugZ USA, Inc.",
    agency: "U.S. Food and Drug Administration",
    date: "2026-09-28",
    marcs: "735284",
    regulation: "Laboratory investigations",
    observations:
      "Issue 4 reports concerns with retesting, complaint investigations and oversight by the Quality Unit.",
    issue: "BLQ-004 · From Capability to Culture",
    status: "Unverified",
    files: [],
  },
];

const issues = [
  "BLQ-006 · Quality in Everyday Practice",
  "kjhafks · nknkj112 · Quality Management",
  "BLQ-005 · Quality in everyday practice",
  "BLQ-004 · From Capability to Culture",
];

const themes = [
  "Laboratory investigations",
  "Contamination control",
  "Supplier controls",
  "Aseptic practices",
  "Good Laboratory Practice",
  "Laboratory records",
  "Medical devices",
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
  issue: "",
  company: "",
  agency: "U.S. Food and Drug Administration",
  date: "",
  marcs: "",
  fei: "",
  inspection: "",
  country: "",
  product: "",
  regulation: "",
  observations: "",
  action: "",
  impact: "",
  learning: "",
  learn: "",
  unlearn: "",
  relearn: "",
  url: "",
  source: "",
};

function formatDate(value) {
  if (!value) return "—";
  return new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function GlobalRegulatoryIntelligence() {
  const [cases, setCases] = useState(initialCases);
  const [issueFilter, setIssueFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [themeFilter, setThemeFilter] = useState("");
  const [search, setSearch] = useState("");

  const [modal, setModal] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [analysisTitle, setAnalysisTitle] = useState("Cross-case analysis");
  const [analysisBody, setAnalysisBody] = useState("");
  const [message, setMessage] = useState("");

  const filteredCases = useMemo(() => {
    return cases.filter((item) => {
      const matchesIssue = !issueFilter || item.issue === issueFilter;
      const matchesStatus = !statusFilter || item.status === statusFilter;
      const matchesTheme = !themeFilter || item.regulation === themeFilter;
      const query = search.toLowerCase();

      const matchesSearch =
        !query ||
        item.company?.toLowerCase().includes(query) ||
        item.marcs?.toLowerCase().includes(query) ||
        item.observations?.toLowerCase().includes(query);

      return matchesIssue && matchesStatus && matchesTheme && matchesSearch;
    });
  }, [cases, issueFilter, statusFilter, themeFilter, search]);

  const comparisonRows = useMemo(() => {
    return [...cases].sort((a, b) =>
      (a.regulation || "").localeCompare(b.regulation || "")
    );
  }, [cases]);

  const updateField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const openNewCase = () => {
    setForm({
      ...emptyForm,
      issue: issues[0],
    });
    setFiles([]);
    setMessage("");
    setModal("new");
  };

  const handleFiles = (event) => {
    const selected = Array.from(event.target.files || []);
    const combined = [...files, ...selected];

    if (combined.some((file) => file.size > 3 * 1024 * 1024)) {
      setMessage("Each supporting document must be up to 3 MB.");
      event.target.value = "";
      return;
    }

    const totalSize = combined.reduce((sum, file) => sum + file.size, 0);

    if (totalSize > 12 * 1024 * 1024) {
      setMessage("Total supporting documents must be up to 12 MB per record.");
      event.target.value = "";
      return;
    }

    setFiles(combined);
    setMessage("");
    event.target.value = "";
  };

  const saveCase = (event) => {
    event.preventDefault();

    const requiredFields = [
      ["company", "Company name"],
      ["agency", "Regulatory agency"],
      ["date", "Warning letter date"],
      ["marcs", "MARCS-CMS number"],
      ["regulation", "Regulation or theme"],
      ["observations", "Key observations from source"],
    ];

    const missing = requiredFields.find(([key]) => !form[key]?.trim());

    if (missing) {
      setMessage(`${missing[1]} is required.`);
      return;
    }

    if (form.url && !/^https?:\/\/.+/i.test(form.url)) {
      setMessage("Enter a valid source document URL beginning with http:// or https://.");
      return;
    }

    const newRecord = {
      ...form,
      id: `FDA-${Date.now()}`,
      files,
      status: "Unverified",
    };

    setCases((previous) => [newRecord, ...previous]);
    setModal("");
    setMessage("");
  };

  const openComparison = () => {
    const groups = [...new Set(comparisonRows.map((item) => item.regulation))];

    const draft = groups
      .map((group) => {
        const groupCases = comparisonRows.filter(
          (item) => item.regulation === group
        );

        return (
          group +
          "\n" +
          groupCases
            .map(
              (item) =>
                `• ${item.company} (${item.marcs}) — ${item.observations}`
            )
            .join("\n")
        );
      })
      .join("\n\n");

    setAnalysisBody(draft);
    setAnalysisTitle("Cross-case analysis");
    setMessage("");
    setModal("comparison");
  };

  const createAnalysis = (event) => {
    event.preventDefault();

    if (!analysisTitle.trim() || !analysisBody.trim()) {
      setMessage("Analysis draft title and Draft analysis are required.");
      return;
    }

    setMessage("Analysis draft created successfully.");
  };

  const closeModal = () => {
    setModal("");
    setMessage("");
  };

  return (
    <div className="gri-page">
      <style>{`
        .gri-page {
          color: #20334b;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          padding: 22px;
          background: #f4f7fb;
          min-height: 100vh;
        }
        .gri-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          padding: 25px 28px;
          border-radius: 16px;
          background: linear-gradient(120deg, #142b49, #087f86);
          color: white;
          margin-bottom: 22px;
          box-shadow: 0 8px 24px rgba(20,43,73,.15);
        }
        .gri-breadcrumb {
          color: #b9e6e5;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 10px;
        }
        .gri-header h1 {
          margin: 0;
          color: white;
          font-size: 27px;
          font-weight: 800;
        }
        .gri-header p {
          margin: 8px 0 0;
          color: #d8e9ef;
          font-size: 13px;
        }
        .gri-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .gri-btn {
          border: 0;
          border-radius: 9px;
          padding: 11px 16px;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
          transition: .2s;
        }
        .gri-btn:hover { transform: translateY(-1px); }
        .gri-btn-primary { background: #fff; color: #08777e; }
        .gri-btn-light { background: rgba(255,255,255,.14); color: white; border: 1px solid rgba(255,255,255,.35); }
        .gri-card {
          background: white;
          border: 1px solid #e5ebf2;
          border-radius: 14px;
          padding: 20px;
          box-shadow: 0 4px 15px rgba(22,45,75,.045);
        }
        .gri-filters {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 1.2fr;
          gap: 12px;
          margin-bottom: 17px;
        }
        .gri-page select, .gri-page input, .gri-page textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #dce4ed;
          border-radius: 8px;
          background: #fff;
          padding: 11px 12px;
          color: #25384f;
          font: inherit;
          font-size: 12px;
          outline: none;
        }
        .gri-page select:focus, .gri-page input:focus, .gri-page textarea:focus {
          border-color: #07858a;
          box-shadow: 0 0 0 3px rgba(8,127,134,.10);
        }
        .gri-table-wrap { overflow-x: auto; }
        .gri-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 780px;
        }
        .gri-table th {
          text-align: left;
          background: #f5f8fb;
          color: #65768a;
          font-size: 10px;
          letter-spacing: .55px;
          text-transform: uppercase;
          padding: 14px 12px;
          border-bottom: 1px solid #e7edf3;
          white-space: nowrap;
        }
        .gri-table td {
          padding: 15px 12px;
          border-bottom: 1px solid #edf1f5;
          font-size: 12px;
          color: #506176;
          vertical-align: middle;
        }
        .gri-table tr:last-child td { border-bottom: 0; }
        .gri-company {
          border: 0;
          background: none;
          color: #173e61;
          font-weight: 750;
          cursor: pointer;
          text-align: left;
          padding: 0;
          font-size: 12px;
        }
        .gri-company:hover { color: #07858a; text-decoration: underline; }
        .gri-ref { display: block; color: #8795a5; font-size: 10px; margin-top: 5px; }
        .gri-status {
          display: inline-flex;
          padding: 5px 9px;
          border-radius: 20px;
          background: #fff5df;
          color: #9a6a16;
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
        }
        .gri-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 999;
          background: rgba(13,28,46,.58);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .gri-modal {
          width: min(850px, 100%);
          max-height: 90vh;
          overflow-y: auto;
          background: #fff;
          border-radius: 16px;
          box-shadow: 0 20px 65px rgba(0,0,0,.24);
        }
        .gri-modal-wide { width: min(1150px, 100%); }
        .gri-modal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          background: linear-gradient(110deg, #142b49, #087f86);
          color: white;
          position: sticky;
          top: 0;
          z-index: 2;
        }
        .gri-modal-head h2 { margin: 0; font-size: 18px; color: white; }
        .gri-close {
          border: 0;
          background: rgba(255,255,255,.15);
          color: white;
          border-radius: 8px;
          width: 32px;
          height: 32px;
          cursor: pointer;
          font-size: 19px;
        }
        .gri-form { padding: 23px 24px; }
        .gri-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
        .gri-field { display: flex; flex-direction: column; gap: 7px; }
        .gri-field label {
          color: #40546b;
          font-size: 11px;
          font-weight: 750;
        }
        .gri-required { color: #d34c4c; }
        .gri-field textarea { min-height: 90px; resize: vertical; }
        .gri-wide { grid-column: 1 / -1; }
        .gri-section-title {
          grid-column: 1 / -1;
          color: #087b82;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: .5px;
          padding-top: 8px;
          border-bottom: 1px solid #e8eef3;
          padding-bottom: 9px;
        }
        .gri-file-note { color: #8996a5; font-size: 10px; line-height: 1.6; }
        .gri-file-list { color: #52677d; font-size: 11px; }
        .gri-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          border-top: 1px solid #e9eef3;
          padding: 16px 24px;
          position: sticky;
          bottom: 0;
          background: white;
        }
        .gri-cancel { background: #eef2f6; color: #526277; }
        .gri-save { background: #087f86; color: white; }
        .gri-notice {
          padding: 11px 13px;
          border-radius: 8px;
          background: #eef8f8;
          color: #286d70;
          font-size: 11px;
          margin-bottom: 16px;
          line-height: 1.5;
        }
        .gri-error {
          color: #b43e3e;
          background: #fff0f0;
          border-radius: 8px;
          padding: 10px 12px;
          font-size: 11px;
          margin-top: 12px;
        }
        .gri-analysis {
          min-height: 220px !important;
          line-height: 1.6;
          white-space: pre-wrap;
        }
        .gri-detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
        .gri-detail-item {
          border: 1px solid #e9eef3;
          padding: 12px;
          border-radius: 9px;
        }
        .gri-detail-item small {
          display: block;
          color: #8996a5;
          font-size: 10px;
          margin-bottom: 6px;
        }
        .gri-detail-item p {
          margin: 0;
          font-size: 12px;
          color: #344c65;
          white-space: pre-wrap;
        }
        .gri-empty { text-align: center; padding: 35px; color: #8291a1; font-size: 13px; }
        @media(max-width: 760px) {
          .gri-page { padding: 12px; }
          .gri-filters { grid-template-columns: 1fr 1fr; }
          .gri-form-grid, .gri-detail-grid { grid-template-columns: 1fr; }
          .gri-wide, .gri-section-title { grid-column: auto; }
          .gri-header { padding: 20px; }
          .gri-header h1 { font-size: 22px; }
        }
        @media(max-width: 480px) {
          .gri-filters { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="gri-header">
        <div>
          <div className="gri-breadcrumb">
            Workspace / Global Regulatory Intelligence
          </div>
          <h1>Global Regulatory Intelligence</h1>
          <p>Document FDA cases and verify supporting sources.</p>
        </div>

        <div className="gri-actions">
          <button className="gri-btn gri-btn-primary" onClick={openNewCase}>
            + New FDA Case
          </button>
          <button
            className="gri-btn gri-btn-light"
            onClick={openComparison}
          >
            Cross-case comparison
          </button>
        </div>
      </div>

      <section className="gri-card">
        <div className="gri-filters">
          <select
            value={issueFilter}
            onChange={(e) => setIssueFilter(e.target.value)}
          >
            <option value="">All issues</option>
            {issues.map((issue) => (
              <option key={issue} value={issue}>{issue}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            value={themeFilter}
            onChange={(e) => setThemeFilter(e.target.value)}
          >
            <option value="">All regulation themes</option>
            {themes.map((theme) => (
              <option key={theme} value={theme}>{theme}</option>
            ))}
          </select>

          <input
            placeholder="Search company, MARCS-CMS or observation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="gri-table-wrap">
          <table className="gri-table">
            <thead>
              <tr>
                <th>FDA case</th>
                <th>MARCS-CMS</th>
                <th>Date / Updated</th>
                <th>Bulletin</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.map((item) => (
                <tr key={item.id}>
                  <td>
                    <button
                      className="gri-company"
                      onClick={() => setSelectedCase(item)}
                    >
                      {item.company}
                    </button>
                    <span className="gri-ref">{item.id}</span>
                  </td>
                  <td>{item.marcs || "—"}</td>
                  <td>{formatDate(item.date)}</td>
                  <td>{item.issue?.split(" · ")[0] || "—"}</td>
                  <td><span className="gri-status">{item.status}</span></td>
                </tr>
              ))}
              {filteredCases.length === 0 && (
                <tr>
                  <td colSpan="5" className="gri-empty">
                    No FDA cases match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* NEW FDA CASE */}
      {modal === "new" && (
        <div className="gri-modal-backdrop" onMouseDown={closeModal}>
          <div className="gri-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="gri-modal-head">
              <h2>New FDA Case</h2>
              <button className="gri-close" onClick={closeModal}>×</button>
            </div>

            <form onSubmit={saveCase}>
              <div className="gri-form">
                <div className="gri-form-grid">
                  <div className="gri-field gri-wide">
                    <label>Linked bulletin</label>
                    <select
                      value={form.issue}
                      onChange={(e) => updateField("issue", e.target.value)}
                    >
                      <option value="">Select a bulletin</option>
                      {issues.map((issue) => (
                        <option key={issue} value={issue}>{issue}</option>
                      ))}
                    </select>
                  </div>

                  <div className="gri-section-title">FDA case information</div>

                  {[
                    ["company", "Company name", true],
                    ["agency", "Regulatory agency", true],
                    ["date", "Warning letter date", true, "date"],
                    ["marcs", "MARCS-CMS number", true],
                    ["fei", "FEI number"],
                    ["inspection", "Inspection dates"],
                    ["country", "Country"],
                    ["product", "Product category"],
                  ].map(([key, label, required, type]) => (
                    <div className="gri-field" key={key}>
                      <label>
                        {label} {required && <span className="gri-required">*</span>}
                      </label>
                      <input
                        type={type || "text"}
                        value={form[key]}
                        required={!!required}
                        onChange={(e) => updateField(key, e.target.value)}
                      />
                    </div>
                  ))}

                  <div className="gri-section-title">Regulatory assessment</div>

                  <div className="gri-field gri-wide">
                    <label>Regulation or theme <span className="gri-required">*</span></label>
                    <select
                      required
                      value={form.regulation}
                      onChange={(e) => updateField("regulation", e.target.value)}
                    >
                      <option value="">Select regulation or theme</option>
                      {themes.map((theme) => (
                        <option key={theme} value={theme}>{theme}</option>
                      ))}
                    </select>
                  </div>

                  {[
                    ["observations", "Key observations from source", true],
                    ["action", "FDA action"],
                    ["impact", "Quality system impact"],
                    ["learning", "Key learning"],
                    ["learn", "Learn"],
                    ["unlearn", "Un-Learn"],
                    ["relearn", "Re-Learn"],
                  ].map(([key, label, required]) => (
                    <div className="gri-field gri-wide" key={key}>
                      <label>
                        {label} {required && <span className="gri-required">*</span>}
                      </label>
                      <textarea
                        required={!!required}
                        value={form[key]}
                        onChange={(e) => updateField(key, e.target.value)}
                      />
                    </div>
                  ))}

                  <div className="gri-section-title">Source and evidence</div>

                  <div className="gri-field gri-wide">
                    <label>Source document URL</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={form.url}
                      onChange={(e) => updateField("url", e.target.value)}
                    />
                  </div>

                  <div className="gri-field gri-wide">
                    <label>Source metadata</label>
                    <textarea
                      value={form.source}
                      onChange={(e) => updateField("source", e.target.value)}
                    />
                  </div>

                  <div className="gri-field gri-wide">
                    <label>Supporting documents</label>
                    <input type="file" multiple onChange={handleFiles} />
                    <div className="gri-file-note">
                      Up to 3 MB per file and 12 MB per record.
                    </div>
                    {files.length > 0 && (
                      <div className="gri-file-list">
                        {files.map((file, index) => (
                          <div key={`${file.name}-${index}`}>
                            {file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB
                            <button
                              type="button"
                              onClick={() =>
                                setFiles((previous) =>
                                  previous.filter((_, i) => i !== index)
                                )
                              }
                              style={{
                                marginLeft: 8,
                                border: 0,
                                background: "none",
                                color: "#bd4a4a",
                                cursor: "pointer",
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {message && <div className="gri-error">{message}</div>}
              </div>

              <div className="gri-modal-footer">
                <button
                  type="button"
                  className="gri-btn gri-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="gri-btn gri-save">
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CROSS-CASE COMPARISON */}
      {modal === "comparison" && (
        <div className="gri-modal-backdrop" onMouseDown={closeModal}>
          <div
            className="gri-modal gri-modal-wide"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="gri-modal-head">
              <h2>Regulatory comparison</h2>
              <button className="gri-close" onClick={closeModal}>×</button>
            </div>

            <form onSubmit={createAnalysis}>
              <div className="gri-form">
                <div className="gri-notice">
                  Grouped by recorded regulation or theme. Review source wording
                  before using this draft.
                </div>

                <div className="gri-table-wrap">
                  <table className="gri-table">
                    <thead>
                      <tr>
                        <th>Case / MARCS-CMS</th>
                        <th>Regulation</th>
                        <th>Source observations</th>
                        <th>Verification</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparisonRows.map((item) => (
                        <tr key={item.id}>
                          <td>
                            {item.company}
                            <span className="gri-ref">{item.marcs}</span>
                          </td>
                          <td>{item.regulation || "—"}</td>
                          <td>{item.observations || "—"}</td>
                          <td><span className="gri-status">{item.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="gri-section-title" style={{ marginTop: 25 }}>
                  Analysis draft
                </div>

                <div className="gri-form-grid">
                  <div className="gri-field gri-wide">
                    <label>Linked bulletin</label>
                    <select defaultValue="">
                      <option value="">Select a bulletin</option>
                      {issues.map((issue) => (
                        <option key={issue} value={issue}>{issue}</option>
                      ))}
                    </select>
                  </div>

                  <div className="gri-field gri-wide">
                    <label>Analysis draft title <span className="gri-required">*</span></label>
                    <input
                      required
                      value={analysisTitle}
                      onChange={(e) => setAnalysisTitle(e.target.value)}
                    />
                  </div>

                  <div className="gri-field gri-wide">
                    <label>Draft analysis <span className="gri-required">*</span></label>
                    <textarea
                      required
                      className="gri-analysis"
                      value={analysisBody}
                      onChange={(e) => setAnalysisBody(e.target.value)}
                    />
                  </div>
                </div>

                {message && (
                  <div className={message.includes("successfully") ? "gri-notice" : "gri-error"}>
                    {message}
                  </div>
                )}
              </div>

              <div className="gri-modal-footer">
                <button
                  type="button"
                  className="gri-btn gri-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="gri-btn gri-save">
                  Create analysis draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CASE DETAILS */}
      {selectedCase && (
        <div className="gri-modal-backdrop" onMouseDown={() => setSelectedCase(null)}>
          <div className="gri-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="gri-modal-head">
              <h2>FDA case details</h2>
              <button className="gri-close" onClick={() => setSelectedCase(null)}>×</button>
            </div>
            <div className="gri-form">
              <h3 style={{ marginTop: 0, color: "#173e61" }}>
                {selectedCase.company}
              </h3>
              <div className="gri-detail-grid">
                {[
                  ["MARCS-CMS number", selectedCase.marcs],
                  ["Regulatory agency", selectedCase.agency],
                  ["Warning letter date", formatDate(selectedCase.date)],
                  ["FEI number", selectedCase.fei],
                  ["Inspection dates", selectedCase.inspection],
                  ["Country", selectedCase.country],
                  ["Product category", selectedCase.product],
                  ["Regulation or theme", selectedCase.regulation],
                  ["Key observations from source", selectedCase.observations],
                  ["FDA action", selectedCase.action],
                  ["Quality system impact", selectedCase.impact],
                  ["Key learning", selectedCase.learning],
                  ["Source document URL", selectedCase.url],
                  ["Source metadata", selectedCase.source],
                ].map(([label, value]) => (
                  <div className="gri-detail-item" key={label}>
                    <small>{label}</small>
                    <p>{value || "—"}</p>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 15 }}>
                <span className="gri-status">{selectedCase.status}</span>
              </div>
            </div>
            <div className="gri-modal-footer">
              <button
                className="gri-btn gri-cancel"
                onClick={() => setSelectedCase(null)}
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
