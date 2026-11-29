
import { useState } from "react";

const bulletins = [
  "BLQ-006 · Quality in Everyday Practice",
  "kjhafks · nknkj112 · Quality Management",
  "BLQ-004 · From Capability to Culture",
  "BLQ-005 · Quality in everyday practice",
];

const initialChecks = [
  {
    id: "C1",
    type: "Blocker",
    title: "Add at least one substantive editorial section or linked record.",
    detail:
      "The bulletin needs at least one substantive editorial section or linked content-library record before it can proceed.",
    acknowledged: false,
  },
  {
    id: "W1",
    type: "Warning",
    title: "Editor's Note has no content. Add content or remove the section.",
    detail:
      "Open the Editor's Note section in Bulletin Studio and add its content, or remove the section from the issue.",
    section: "Editor's Note",
    acknowledged: false,
  },
  {
    id: "W2",
    type: "Warning",
    title: "Featured Articles has no content. Add content or remove the section.",
    detail:
      "Open Featured Articles in Bulletin Studio and insert approved article records, or remove the empty section.",
    section: "Featured Articles",
    acknowledged: false,
  },
  {
    id: "W3",
    type: "Warning",
    title: "QL Sunday Learning Journey has no content. Add content or remove the section.",
    detail:
      "Link reviewed Sunday Learning Journey session summaries or remove the empty section.",
    section: "QL Sunday Learning Journey",
    acknowledged: false,
  },
  {
    id: "W4",
    type: "Warning",
    title: "Global Regulatory Intelligence has no content. Add content or remove the section.",
    detail:
      "Insert relevant Global Regulatory Intelligence records or remove the empty section.",
    section: "Global Regulatory Intelligence",
    acknowledged: false,
  },
  {
    id: "W5",
    type: "Warning",
    title: "Indian Regulatory Intelligence has no content. Add content or remove the section.",
    detail:
      "Insert relevant Indian Regulatory Intelligence records or remove the empty section.",
    section: "Indian Regulatory Intelligence",
    acknowledged: false,
  },
  {
    id: "C2",
    type: "Blocker",
    title: "Confirm design review after inspecting the proof.",
    detail:
      "Inspect the live A4 proof in Bulletin Studio and confirm that the design review has been completed.",
    acknowledged: false,
  },
];

export default function ProofreadingQualityCheck() {
  const [bulletin, setBulletin] = useState(bulletins[0]);
  const [checks, setChecks] = useState(initialChecks);
  const [selectedCheck, setSelectedCheck] = useState(null);
  const [message, setMessage] = useState("");
  const [lastChecked, setLastChecked] = useState(false);
  const [acknowledgementReason, setAcknowledgementReason] = useState("");

  const blockers = checks.filter((item) => item.type === "Blocker");
  const warnings = checks.filter((item) => item.type === "Warning");
  const acknowledged = warnings.filter((item) => item.acknowledged).length;

  const acknowledgeWarning = (id, reason) => {
  if (!reason || !reason.trim()) {
    setMessage("Please provide a justification before acknowledging this warning.");
    return;
  }

  setChecks((prev) =>
    prev.map((item) =>
      item.id === id
        ? {
            ...item,
            acknowledged: true,
            acknowledgementReason: reason.trim(),
          }
        : item
    )
  );

  setSelectedCheck(null);
  setAcknowledgementReason("");
  setMessage("Warning acknowledged with justification.");
};

  const openRecord = (item) => {
    setSelectedCheck(item);
    setMessage("");
  };

  const runChecks = () => {
    setLastChecked(true);
    setMessage("Publication checks completed. Review the checklist below.");
  };

  const getIcon = (type) => {
    if (type === "Blocker") return "!";
    if (type === "Warning") return "⚠";
    return "i";
  };

  return (
    <div className="pqc-page">
      <style>{`
        .pqc-page {
          min-height:100vh;
          padding:22px;
          background:#f3f6fa;
          color:#26394d;
          font-family:inherit;
        }
        .pqc-wrap {max-width:1450px;margin:auto}
        .pqc-breadcrumb {
          font-size:12px;color:#8290a1;margin-bottom:14px;
        }
        .pqc-header {
          padding:25px 28px;
          border-radius:15px;
          color:white;
          background:linear-gradient(115deg,#142b49,#087f86);
          box-shadow:0 8px 22px rgba(20,43,73,.15);
          margin-bottom:18px;
        }
        .pqc-eyebrow {
          color:#a9e6e3;
          font-size:10px;
          font-weight:800;
          letter-spacing:1.6px;
          text-transform:uppercase;
          margin-bottom:7px;
        }
        .pqc-header h1 {
          margin:0;font-size:27px;font-weight:800;
        }
        .pqc-header p {
          margin:8px 0 0;font-size:13px;color:#d5e8ed;
        }
        .pqc-toolbar {
          display:flex;justify-content:space-between;
          align-items:end;gap:15px;flex-wrap:wrap;
          padding:17px;background:white;
          border:1px solid #e1e7ef;border-radius:12px;
          margin-bottom:18px;
        }
        .pqc-field label {
          display:block;font-size:11px;font-weight:750;
          color:#64748b;margin-bottom:7px;
        }
        .pqc-field select {
          width:min(550px,75vw);
          padding:11px 13px;border:1px solid #dce3eb;
          border-radius:8px;background:white;
          color:#26394d;font-size:12px;outline:none;
        }
        .pqc-field select:focus {
          border-color:#087f86;
          box-shadow:0 0 0 3px #087f8615;
        }
        .pqc-btn {
          border:0;border-radius:8px;padding:11px 16px;
          font-size:12px;font-weight:750;cursor:pointer;
          transition:.2s;
        }
        .pqc-primary {background:#087f86;color:white}
        .pqc-primary:hover {background:#066a70}
        .pqc-outline {
          color:#087f86;background:white;
          border:1px solid #b9ddd5;
        }
        .pqc-outline:hover {background:#eaf7f3}
        .pqc-muted {background:#edf2f6;color:#536579}
        .pqc-stats {
          display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
          gap:14px;margin-bottom:20px;
        }
        .pqc-stat {
          background:white;border:1px solid #e1e7ef;
          border-radius:12px;padding:18px;
          box-shadow:0 3px 12px #142b4908;
        }
        .pqc-stat-label {
          font-size:12px;color:#758398;font-weight:650;
        }
        .pqc-stat-value {
          margin-top:9px;font-size:29px;
          font-weight:850;color:#173b50;
        }
        .pqc-stat-note {
          margin-top:5px;font-size:10px;color:#96a1af;
        }
        .pqc-progress {
          height:7px;border-radius:20px;
          background:#e9eef2;overflow:hidden;margin-top:12px;
        }
        .pqc-progress-fill {
          width:61%;height:100%;border-radius:20px;
          background:linear-gradient(90deg,#087f86,#53b8a3);
        }
        .pqc-card {
          background:white;border:1px solid #e1e7ef;
          border-radius:12px;padding:20px;
          box-shadow:0 3px 12px #142b4908;
        }
        .pqc-card-heading {
          display:flex;justify-content:space-between;
          align-items:center;gap:10px;flex-wrap:wrap;
          margin-bottom:16px;
        }
        .pqc-card-heading h2 {
          font-size:16px;font-weight:800;margin:0;
        }
        .pqc-card-heading p {
          font-size:11px;color:#8995a5;margin:5px 0 0;
        }
        .pqc-list {display:flex;flex-direction:column;gap:11px}
        .pqc-item {
          display:flex;align-items:flex-start;gap:13px;
          padding:15px;border:1px solid #e7ebf0;
          border-radius:10px;background:#fff;
        }
        .pqc-item.blocker {
          background:#fffafa;border-color:#f0d4d1;
        }
        .pqc-item.warning {
          background:#fffdf8;border-color:#f0e4c8;
        }
        .pqc-item.acknowledged {
          background:#f7fbfa;border-color:#cce5dc;
        }
        .pqc-icon {
          flex-shrink:0;width:29px;height:29px;
          border-radius:8px;display:flex;
          align-items:center;justify-content:center;
          font-size:14px;font-weight:850;
        }
        .pqc-icon.blocker {background:#fde9e7;color:#bd3d32}
        .pqc-icon.warning {background:#fff0cf;color:#a46c12}
        .pqc-icon.information {background:#e8f1fa;color:#356d9b}
        .pqc-item-content {flex:1;min-width:0}
        .pqc-item-top {
          display:flex;align-items:center;gap:9px;
          flex-wrap:wrap;margin-bottom:6px;
        }
        .pqc-type {
          font-size:10px;font-weight:850;
          text-transform:uppercase;letter-spacing:.5px;
        }
        .pqc-type.blocker {color:#b83d32}
        .pqc-type.warning {color:#a46c12}
        .pqc-item-title {
          font-size:13px;font-weight:700;
          color:#35465a;line-height:1.6;
        }
        .pqc-item-actions {
          display:flex;align-items:center;
          gap:8px;flex-wrap:wrap;margin-top:11px;
        }
        .pqc-ack {
          color:#087f86;background:#e8f5f1;
          border:1px solid #c9e6dc;
        }
        .pqc-ack:disabled {
          color:#347b69;background:#e7f4ee;
          cursor:default;opacity:.9;
        }
        .pqc-info {
          display:flex;gap:12px;align-items:flex-start;
          margin-top:15px;padding:14px 16px;
          border:1px solid #dce7f1;border-radius:10px;
          background:#f4f8fc;
        }
        .pqc-info-icon {
          width:25px;height:25px;border-radius:50%;
          display:flex;align-items:center;justify-content:center;
          background:#e0edf8;color:#356d9b;
          font-weight:800;font-size:12px;flex-shrink:0;
        }
        .pqc-info strong {font-size:11px;color:#36546e}
        .pqc-info p {
          margin:4px 0 0;font-size:11px;
          color:#6d8092;line-height:1.6;
        }
        .pqc-message {
          margin-top:14px;padding:11px 14px;
          border-radius:8px;background:#eaf7f3;
          color:#176d64;border:1px solid #cce9e1;
          font-size:11px;
        }
        .pqc-modal-bg {
          position:fixed;inset:0;z-index:100;
          background:#14243b99;display:flex;
          align-items:center;justify-content:center;padding:18px;
        }
        .pqc-modal {
          width:100%;max-width:520px;background:white;
          border-radius:15px;padding:23px;
          box-shadow:0 20px 60px #142b4933;
        }
        .pqc-modal h2 {
          margin:0;font-size:18px;color:#173b50;
        }
        .pqc-modal p {
          color:#65758a;font-size:12px;
          line-height:1.8;margin:13px 0;
        }
        .pqc-modal-footer {
          display:flex;justify-content:flex-end;
          gap:9px;margin-top:20px;flex-wrap:wrap;
        }
        @media(max-width:800px) {
          .pqc-stats {grid-template-columns:repeat(2,minmax(0,1fr))}
        }
        @media(max-width:520px) {
          .pqc-page {padding:12px}
          .pqc-stats {grid-template-columns:1fr 1fr;gap:8px}
          .pqc-stat {padding:13px}
          .pqc-stat-value {font-size:24px}
          .pqc-header {padding:20px}
          .pqc-field select {width:100%}
          .pqc-field {width:100%}
          .pqc-toolbar .pqc-btn {width:100%}
          .pqc-item {padding:12px}
        }
      `}</style>

      <div className="pqc-wrap">
        <div className="pqc-breadcrumb">
          Workspace / Proofreading &amp; Quality Check
        </div>

        <header className="pqc-header">
          <div className="pqc-eyebrow">Publishing Workspace</div>
          <h1>Proofreading &amp; Quality Check</h1>
          <p>Find publication blockers and acknowledge warnings.</p>
        </header>

        <div className="pqc-toolbar">
          <div className="pqc-field">
            <label>Bulletin</label>
            <select
              value={bulletin}
              onChange={(e) => {
                setBulletin(e.target.value);
                setMessage("");
              }}
            >
              {bulletins.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <button className="pqc-btn pqc-primary" onClick={runChecks}>
            <span>↻ </span> Run checks
          </button>
        </div>

        <div className="pqc-stats">
          <div className="pqc-stat">
            <div className="pqc-stat-label">Workflow readiness</div>
            <div className="pqc-stat-value">61%</div>
            <div className="pqc-progress">
              <div className="pqc-progress-fill" />
            </div>
          </div>

          <div className="pqc-stat">
            <div className="pqc-stat-label">Blocking errors</div>
            <div className="pqc-stat-value" style={{ color: "#bd5147" }}>
              {blockers.length}
            </div>
            <div className="pqc-stat-note">Require resolution</div>
          </div>

          <div className="pqc-stat">
            <div className="pqc-stat-label">Warnings</div>
            <div className="pqc-stat-value" style={{ color: "#b27b20" }}>
              {warnings.length}
            </div>
            <div className="pqc-stat-note">Review and acknowledge</div>
          </div>

          <div className="pqc-stat">
            <div className="pqc-stat-label">Acknowledged</div>
            <div className="pqc-stat-value" style={{ color: "#25816d" }}>
              {acknowledged}
            </div>
            <div className="pqc-stat-note">Of {warnings.length} warnings</div>
          </div>
        </div>

        <section className="pqc-card">
          <div className="pqc-card-heading">
            <div>
              <h2>Pre-publication checklist</h2>
              <p>
                Review the issues identified for the selected bulletin.
              </p>
            </div>
            {lastChecked && (
              <span style={{
                fontSize: 10,
                color: "#087f86",
                fontWeight: 750,
                background: "#e8f5f1",
                padding: "7px 10px",
                borderRadius: 20
              }}>
                Checks completed
              </span>
            )}
          </div>

          <div className="pqc-list">
            {checks.map((item) => (
              <div
                className={`pqc-item ${
                  item.type === "Blocker"
                    ? "blocker"
                    : item.acknowledged
                    ? "acknowledged"
                    : "warning"
                }`}
                key={item.id}
              >
                <div className={`pqc-icon ${
                  item.type === "Blocker" ? "blocker" : "warning"
                }`}>
                  {getIcon(item.type)}
                </div>

                <div className="pqc-item-content">
                  <div className="pqc-item-top">
                    <span className={`pqc-type ${
                      item.type === "Blocker" ? "blocker" : "warning"
                    }`}>
                      {item.type}
                    </span>

                    {item.acknowledged && (
                      <span style={{
                        fontSize: 10,
                        color: "#25816d",
                        fontWeight: 800
                      }}>
                        Acknowledged
                      </span>
                    )}
                  </div>

                  <div className="pqc-item-title">{item.title}</div>

                  <div className="pqc-item-actions">
                    <button
                      className="pqc-btn pqc-outline"
                      onClick={() => openRecord(item)}
                    >
                      Open record
                    </button>

                    {item.type === "Warning" && (
                      <button
                        className="pqc-btn pqc-ack"
                        disabled={item.acknowledged}
                        onClick={() => {
                          setAcknowledgementReason("");
                          setSelectedCheck(item);
                        }}                         
                      >
                        {item.acknowledged ? "Acknowledged ✓" : "Acknowledge"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pqc-info">
            <div className="pqc-info-icon">i</div>
            <div>
              <strong>Information</strong>
              <p>
                Readiness measures workflow completeness. Source accuracy
                depends on human review.
              </p>
            </div>
          </div>

          {message && <div className="pqc-message">{message}</div>}
        </section>
      </div>

      {selectedCheck && (
        <div
          className="pqc-modal-bg"
          onClick={() => setSelectedCheck(null)}
        >
          <div className="pqc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pqc-eyebrow" style={{ color: "#087f86" }}>
              {selectedCheck.type} · {bulletin.split(" · ")[0]}
            </div>

            <h2>{selectedCheck.section || "Publication quality check"}</h2>
            <p><strong>{selectedCheck.title}</strong></p>
            <p>{selectedCheck.detail}</p>

            {selectedCheck.type === "Warning" && (
  <div style={{ marginTop: "16px" }}>
    <label
      style={{
        display: "block",
        fontSize: "12px",
        fontWeight: 700,
        marginBottom: "7px",
        color: "#35465a",
      }}
    >
      Justification <span style={{ color: "#bd3d32" }}>*</span>
    </label>

    <textarea
      value={acknowledgementReason}
      onChange={(e) => setAcknowledgementReason(e.target.value)}
      placeholder="Explain why this warning is being acknowledged..."
      rows={4}
      style={{
        width: "100%",
        padding: "11px",
        border: "1px solid #dce3eb",
        borderRadius: "8px",
        fontSize: "12px",
        resize: "vertical",
        boxSizing: "border-box",
      }}
    />
  </div>
)}

            <div className="pqc-modal-footer">
              <button
                className="pqc-btn pqc-muted"
                onClick={() => setSelectedCheck(null)}
              >
                Close
              </button>

              {selectedCheck.type === "Warning" && (
                <button
                  className="pqc-btn pqc-primary"
                  onClick={() =>
                      acknowledgeWarning(selectedCheck.id, acknowledgementReason)
                    }                    
                  disabled={selectedCheck.acknowledged}
                >
                  {selectedCheck.acknowledged ? "Acknowledged" : "Acknowledge"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
