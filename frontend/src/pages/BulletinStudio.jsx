
import { useMemo, useState } from "react";

const bulletins = [
  "BLQ-006 · Quality in Everyday Practice",
  "kjhafks · nknkj112 · Quality Management",
  "BLQ-004 · From Capability to Culture",
  "BLQ-005 · Quality in everyday practice",
];

const initialSections = [
  { id: "cover", title: "Cover Page", template: "Executive Cover", linked: [], content: "Quality Learners Bulletin – December 2026\n\nAdvancing Pharmaceutical Excellence Through Shared Learning\n\nNovember 2026", intro: "", heading: "Standard heading", table: "Standard", newPage: true, toc: "" },
  { id: "about", title: "About This Issue", template: "Editorial Introduction", linked: [], content: "The December 2026 issue brings together technical articles, industry insights, regulatory updates and professional learning contributions to promote quality excellence.\n\nEditor-in-Chief: Udaykumar K Rakibe\n\nEditorial team: Editorial Coordinator, Section Editors, Technical Reviewers, Fact Checkers, Design Editor", intro: "", heading: "Standard heading", table: "Standard", newPage: true, toc: "" },
  { id: "toc", title: "Table of Contents", template: "Table of Contents", linked: [], content: "1. About This Issue\n2. Editor's Note\n3. Featured Articles\n4. QL Sunday Learning Journey\n5. Global Regulatory Intelligence\n6. Indian Regulatory Intelligence", intro: "", heading: "Standard heading", table: "Standard", newPage: true, toc: "" },
  { id: "editors-note", title: "Editor's Note", template: "Editorial Introduction", linked: [], content: "—", intro: "", heading: "Standard heading", table: "Standard", newPage: true, toc: "" },
  { id: "featured", title: "Featured Articles", template: "Long-Form Technical Article", linked: [], content: "—", intro: "", heading: "Standard heading", table: "Standard", newPage: true, toc: "" },
  { id: "sunday", title: "QL Sunday Learning Journey", template: "Session Summary", linked: [], content: "—", intro: "", heading: "Standard heading", table: "Standard", newPage: true, toc: "" },
  { id: "global", title: "Global Regulatory Intelligence", template: "Regulatory Intelligence Table", linked: [], content: "—", intro: "", heading: "Standard heading", table: "Banded", newPage: true, toc: "" },
  { id: "indian", title: "Indian Regulatory Intelligence", template: "Regulatory Intelligence Table", linked: [], content: "—", intro: "", heading: "Standard heading", table: "Banded", newPage: true, toc: "" },
  { id: "back", title: "Back Cover", template: "Back Cover", linked: [], content: "Quality Learners™\n\nLearn · Un-Learn · Re-Learn™\n\nAdvancing Pharmaceutical Excellence Through Shared Learning\n\nसत्यम् • ज्ञानम् • गुणवत्ता", intro: "", heading: "Standard heading", table: "Standard", newPage: true, toc: "" },
];

const libraryRecords = [
  { id: "ART-005", title: "Building a reusable learning template", type: "Article", status: "Accepted" },
];

const templates = [
  "Editorial Introduction",
  "Executive Cover",
  "Long-Form Technical Article",
  "Two-Column Editorial Article",
  "Regulatory Intelligence Table",
  "Case Study",
  "Session Summary",
  "Quote & Reflection",
  "References Page",
  "Editorial Team Page",
  "Back Cover",
];

const headingStyles = [
  "Ruled heading",
  "Standard heading",
];

const tableStyles = [
  "Banded",
  "Compact",
  "Standard",
];

export default function BulletinStudio() {
  const [bulletin, setBulletin] = useState(bulletins[0]);
  const [sections, setSections] = useState(initialSections);
  const [activeId, setActiveId] = useState("cover");
  const [activeTab, setActiveTab] = useState("Under Assembly");
  const [search, setSearch] = useState("");
  const [insertRecord, setInsertRecord] = useState(libraryRecords[0].id);
  const [message, setMessage] = useState("");
  const [showChecks, setShowChecks] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const activeSection = sections.find((s) => s.id === activeId);

  const filteredLibrary = useMemo(() => {
    return libraryRecords.filter((item) =>
      `${item.title} ${item.id}`.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const blockers = sections.filter(
    (s) =>
      ["editors-note", "featured"].includes(s.id) &&
      s.linked.length === 0 &&
      (!s.content.trim() || s.content.trim() === "—")
  );

  const updateSection = (key, value) => {
    setSections((prev) =>
      prev.map((s) =>
        s.id === activeId ? { ...s, [key]: value } : s
      )
    );
    setMessage("");
  };

  const addSection = () => {
    const id = `custom-${Date.now()}`;
    const newSection = {
      id,
      title: "New section",
      template: "Editorial Introduction",
      linked: [],
      content: "",
      intro: "",
      heading: "Standard heading",
      table: "Standard",
      newPage: true,
      toc: "",
    };

    setSections((prev) => [...prev, newSection]);
    setActiveId(id);
    setMessage("New section added. Update its properties.");
  };

  const insertLibraryRecord = () => {
    const record = libraryRecords.find((r) => r.id === insertRecord);
    if (!record || !activeSection) return;

    setSections((prev) =>
      prev.map((s) =>
        s.id === activeId
          ? {
              ...s,
              linked: s.linked.includes(record.id)
                ? s.linked
                : [...s.linked, record.id],
              content:
                s.content === "—" || !s.content.trim()
                  ? record.title
                  : s.content + "\n\n" + record.title,
            }
          : s
      )
    );

    setMessage(`${record.id} inserted into ${activeSection.title}.`);
  };

  const removeSection = () => {
    if (sections.length === 1) return;

    const remaining = sections.filter((s) => s.id !== activeId);
    setSections(remaining);
    setActiveId(remaining[0].id);
    setMessage("Section removed from this assembly.");
  };

  const saveProperties = () => {
    if (!activeSection?.title.trim()) {
      setMessage("Section title is required.");
      return;
    }

    setMessage("Section properties saved in this session.");
  };

  const validateBulletin = () => {
    setShowChecks(true);
    setActiveTab("Validate");
    setMessage(
      blockers.length
        ? `${blockers.length} publication blockers found. Review the quality checks.`
        : "No publication blockers found in the current checks."
    );
  };

  const saveDraft = () => {
    setSubmitted(false);
    setMessage("Bulletin draft saved in this session.");
  };

  const submitForReview = () => {
    if (blockers.length > 0) {
      setShowChecks(true);
      setMessage("Resolve publication blockers before submitting for review.");
      return;
    }

    setSubmitted(true);
    setMessage("Bulletin submitted for review in this session.");
  };

  const printProof = () => {
    window.print();
  };

  const proofContent = (section) => {
    if (section.id === "cover") {
      return (
        <div className="bs-cover-content">
          <div className="bs-proof-brand">Quality Learners™ Bulletin</div>
          <div className="bs-proof-issue">{bulletin.split(" · ")[0]}</div>
          <h1>Quality in Everyday Practice</h1>
          <p>Quality Learners Bulletin – December 2026</p>
          <div className="bs-cover-line" />
          <h3>Advancing Pharmaceutical Excellence Through Shared Learning</h3>
          <p>November 2026</p>
        </div>
      );
    }

    if (section.id === "back") {
      return (
        <div className="bs-back-cover">
          <h2>Quality Learners™</h2>
          <h1>Learn · Un-Learn · Re-Learn™</h1>
          <p>Advancing Pharmaceutical Excellence Through Shared Learning</p>
          <p>सत्यम् • ज्ञानम् • गुणवत्ता</p>
        </div>
      );
    }

    return (
      <>
        {section.id === "about" && (
          <>
            <p>
              The December 2026 issue brings together technical articles,
              industry insights, regulatory updates and professional learning
              contributions to promote quality excellence.
            </p>
            <p><strong>Editor-in-Chief</strong> Udaykumar K Rakibe</p>
            <p>
              <strong>Editorial team</strong> Editorial Coordinator, Section
              Editors, Technical Reviewers, Fact Checkers, Design Editor
            </p>
          </>
        )}

        {section.id === "toc" && (
          <ol>
            {sections
              .filter((s) => !["cover", "back", "toc"].includes(s.id))
              .map((s) => <li key={s.id}>{s.title}</li>)}
          </ol>
        )}

        <p className="bs-proof-text">{section.content || "—"}</p>

        {section.linked.map((id) => {
          const record = libraryRecords.find((r) => r.id === id);
          return record ? (
            <div className="bs-proof-linked" key={id}>
              <strong>{record.title}</strong>
              <small>{record.id}</small>
            </div>
          ) : null;
        })}
      </>
    );
  };

  return (
    <div className="bs-page">
      <style>{`
        .bs-page {
          min-height:100vh;background:#f3f6fa;color:#26394d;
          padding:22px;font-family:inherit;
        }
        .bs-wrap {max-width:1600px;margin:auto}
        .bs-breadcrumb {font-size:12px;color:#77869a;margin-bottom:14px}
        .bs-header {
          display:flex;align-items:center;justify-content:space-between;
          gap:18px;flex-wrap:wrap;padding:23px 27px;
          border-radius:15px;color:white;
          background:linear-gradient(115deg,#142b49,#087f86);
          box-shadow:0 8px 22px rgba(20,43,73,.15);
          margin-bottom:18px;
        }
        .bs-eyebrow {
          color:#a9e6e3;font-size:10px;font-weight:800;
          letter-spacing:1.6px;text-transform:uppercase;margin-bottom:7px;
        }
        .bs-header h1 {font-size:26px;font-weight:800;margin:0}
        .bs-header p {font-size:13px;color:#d5e8ed;margin:7px 0 0}
        .bs-actions {display:flex;gap:8px;flex-wrap:wrap}
        .bs-btn {
          border:1px solid transparent;border-radius:8px;
          padding:10px 14px;font-size:12px;font-weight:750;
          cursor:pointer;transition:.2s;
        }
        .bs-btn-primary {background:#087f86;color:white}
        .bs-btn-primary:hover {background:#066a70}
        .bs-btn-light {background:white;color:#126c70}
        .bs-btn-outline {background:white;border-color:#d4e2e6;color:#246b70}
        .bs-btn-muted {background:#edf2f6;color:#526276}
        .bs-btn-danger {background:#fff0f0;color:#b42318}
        .bs-toolbar {
          display:flex;align-items:center;justify-content:space-between;
          flex-wrap:wrap;gap:13px;background:white;border:1px solid #e1e7ef;
          border-radius:12px;padding:15px 17px;margin-bottom:17px;
        }
        .bs-toolbar select,.bs-input,.bs-field input,.bs-field select,
        .bs-field textarea {
          border:1px solid #dce3eb;border-radius:8px;padding:10px 12px;
          font:inherit;font-size:12px;color:#26384d;background:white;
          width:100%;box-sizing:border-box;outline:none;
        }
        .bs-toolbar select {width:auto;min-width:250px}
        .bs-toolbar select:focus,.bs-input:focus,.bs-field input:focus,
        .bs-field select:focus,.bs-field textarea:focus {
          border-color:#087f86;box-shadow:0 0 0 3px #087f8615;
        }
        .bs-tabs {display:flex;gap:6px;flex-wrap:wrap}
        .bs-tab {
          border:0;background:#f0f4f7;color:#617186;
          padding:9px 13px;border-radius:8px;font-size:11px;
          font-weight:750;cursor:pointer;
        }
        .bs-tab.active {background:#e3f4f1;color:#087f86}
        .bs-blocker {
          display:flex;justify-content:space-between;align-items:center;
          flex-wrap:wrap;gap:10px;background:#fff8e9;
          border:1px solid #f1dcae;border-radius:10px;
          padding:12px 15px;margin-bottom:17px;color:#8b5b0c;font-size:12px;
        }
        .bs-layout {
          display:grid;grid-template-columns:220px minmax(260px,1fr) minmax(380px,1.35fr);
          gap:15px;align-items:start;
        }
        .bs-panel {
          background:white;border:1px solid #e1e7ef;
          border-radius:12px;padding:15px;min-width:0;
          box-shadow:0 3px 12px #142b4908;
        }
        .bs-panel-title {
          font-size:14px;font-weight:800;margin:0;color:#26394d;
        }
        .bs-panel-subtitle {font-size:11px;color:#8995a5;margin:5px 0 14px}
        .bs-section-list {display:flex;flex-direction:column;gap:6px}
        .bs-section {
          width:100%;text-align:left;border:1px solid transparent;
          background:#f8fafc;border-radius:8px;padding:10px;
          cursor:pointer;color:#526276;
        }
        .bs-section.active {background:#eaf7f4;border-color:#a8d9d0;color:#087f86}
        .bs-section-name {display:block;font-size:11px;font-weight:750}
        .bs-section-meta {display:flex;justify-content:space-between;gap:5px;margin-top:6px;font-size:10px;color:#8a97a6}
        .bs-selected {font-size:9px;font-weight:800;color:#087f86}
        .bs-library-item {
          border:1px solid #e5ebf0;border-radius:9px;padding:12px;
          margin-top:10px;background:#fff;
        }
        .bs-library-item strong {font-size:12px;line-height:1.5;display:block}
        .bs-library-item small {font-size:10px;color:#8290a0}
        .bs-insert {margin-top:10px;width:100%}
        .bs-proof-panel {background:#e9eef3;padding:14px}
        .bs-proof-head {
          display:flex;justify-content:space-between;align-items:center;
          gap:10px;flex-wrap:wrap;margin-bottom:13px;
        }
        .bs-proof-scroll {max-height:1050px;overflow:auto;padding:3px}
        .bs-a4 {
          width:100%;max-width:570px;min-height:805px;
          margin:0 auto 17px;background:white;
          box-shadow:0 3px 14px #182b401c;
          padding:48px 46px;box-sizing:border-box;
          position:relative;color:#28384b;
        }
        .bs-a4-brand {
          display:flex;justify-content:space-between;gap:8px;
          border-bottom:1px solid #dce5eb;padding-bottom:9px;
          font-size:9px;font-weight:800;color:#087f86;
          letter-spacing:.4px;
        }
        .bs-a4 h2 {font-size:20px;margin:26px 0 16px;color:#173b50}
        .bs-a4 p,.bs-a4 li {
          font-size:11px;line-height:1.85;color:#526276;
          white-space:pre-wrap;
        }
        .bs-proof-content {margin-top:28px}
        .bs-proof-text {white-space:pre-wrap}
        .bs-proof-linked {
          padding:10px;margin-top:12px;border:1px solid #dce7eb;
          border-radius:6px;font-size:11px;
        }
        .bs-proof-linked small {display:block;color:#8290a0;margin-top:4px}
        .bs-cover-content {
          min-height:660px;display:flex;flex-direction:column;
          align-items:center;justify-content:center;text-align:center;
        }
        .bs-proof-brand {font-size:14px;font-weight:800;color:#087f86}
        .bs-proof-issue {font-size:11px;color:#718196;margin-top:16px}
        .bs-cover-content h1 {
          font-size:33px;line-height:1.2;color:#173b50;margin:55px 0 15px;
        }
        .bs-cover-content h3 {font-size:14px;color:#087f86;margin-top:40px}
        .bs-cover-line {width:75px;height:3px;background:#087f86;margin:30px auto}
        .bs-back-cover {
          min-height:650px;display:flex;flex-direction:column;
          align-items:center;justify-content:center;text-align:center;
        }
        .bs-back-cover h2 {font-size:24px;color:#087f86}
        .bs-back-cover h1 {font-size:27px;color:#173b50}
        .bs-back-cover p {margin-top:20px}
        .bs-page-number {
          position:absolute;bottom:22px;left:0;right:0;
          text-align:center;font-size:9px;color:#99a4b1;
        }
        .bs-editor {margin-top:17px;border-top:1px solid #edf0f4;padding-top:15px}
        .bs-editor h3 {font-size:12px;margin:0 0 12px}
        .bs-field {margin-bottom:13px}
        .bs-field label {
          display:block;font-size:11px;font-weight:750;
          color:#526276;margin-bottom:6px;
        }
        .bs-field label span {color:#c33}
        .bs-field textarea {resize:vertical;min-height:76px}
        .bs-check {
          display:flex;align-items:center;gap:9px;
          font-size:11px;color:#536579;margin:13px 0;
        }
        .bs-message {
          margin-top:13px;background:#eaf7f3;color:#176d64;
          border:1px solid #cce9e1;border-radius:8px;
          padding:10px 12px;font-size:11px;
        }
        .bs-checks {margin-top:14px;border-top:1px solid #e9edf2;padding-top:13px}
        .bs-check-row {
          display:flex;justify-content:space-between;gap:10px;
          padding:10px 0;border-bottom:1px solid #edf0f4;
          font-size:11px;
        }
        .bs-check-row span:last-child {font-weight:750;color:#b7791f}
        @media(max-width:1150px) {
          .bs-layout {grid-template-columns:200px 1fr}
          .bs-proof-panel {grid-column:1/-1}
        }
        @media(max-width:650px) {
          .bs-page {padding:12px}
          .bs-layout {grid-template-columns:1fr}
          .bs-proof-panel {grid-column:auto}
          .bs-a4 {padding:30px 24px;min-height:700px}
          .bs-toolbar select {width:100%}
          .bs-cover-content h1 {font-size:25px}
        }
        @media print {
          body {background:white!important}
          .bs-page {padding:0;background:white}
          .bs-breadcrumb,.bs-header,.bs-toolbar,.bs-blocker,
          .bs-layout > :not(.bs-proof-panel),.bs-proof-head {display:none!important}
          .bs-layout {display:block}
          .bs-proof-panel {border:0;padding:0;box-shadow:none;background:white}
          .bs-proof-scroll {overflow:visible;max-height:none}
          .bs-a4 {
            width:210mm;min-height:297mm;max-width:none;
            margin:0;padding:20mm;box-shadow:none;
            page-break-after:always;break-after:page;
          }
        }
      `}</style>

      <div className="bs-wrap">
        <div className="bs-breadcrumb">Workspace / Bulletin Studio</div>

        <header className="bs-header">
          <div>
            <div className="bs-eyebrow">Publishing Workspace</div>
            <h1>Bulletin Studio</h1>
            <p>Assemble an issue and inspect its A4 proof.</p>
          </div>
          <div className="bs-actions">
            <button className="bs-btn bs-btn-light" onClick={() => setActiveTab("Under Assembly")}>Under Assembly</button>
            <button className="bs-btn bs-btn-light" onClick={() => setShowPreview(true)}>Preview</button>
            <button className="bs-btn bs-btn-light" onClick={validateBulletin}>Validate</button>
            <button className="bs-btn bs-btn-light" onClick={printProof}>Print / Save as PDF</button>
          </div>
        </header>

        <div className="bs-toolbar">
          <div>
            <div className="bs-eyebrow" style={{ color: "#087f86" }}>Bulletin</div>
            <select value={bulletin} onChange={(e) => setBulletin(e.target.value)}>
              {bulletins.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div className="bs-actions">
            <button className="bs-btn bs-btn-muted" onClick={saveDraft}>Save draft</button>
            <button className="bs-btn bs-btn-primary" onClick={submitForReview}>Submit for review</button>
          </div>
        </div>

        <div className="bs-blocker">
          <strong>{blockers.length} publication blockers.</strong>
          <button className="bs-btn bs-btn-outline" onClick={() => setShowChecks(!showChecks)}>
            Open quality checks
          </button>
        </div>

        {showChecks && (
          <div className="bs-panel" style={{ marginBottom: 16 }}>
            <h3 className="bs-panel-title">Publication quality checks</h3>
            <div className="bs-checks">
              <div className="bs-check-row">
                <span>Editor's Note content</span>
                <span>{sections.find(s => s.id === "editors-note")?.content.trim() && sections.find(s => s.id === "editors-note")?.content !== "—" ? "Ready" : "Blocker"}</span>
              </div>
              <div className="bs-check-row">
                <span>Featured Articles content</span>
                <span>{sections.find(s => s.id === "featured")?.content.trim() && sections.find(s => s.id === "featured")?.content !== "—" ? "Ready" : "Blocker"}</span>
              </div>
              <div className="bs-check-row">
                <span>Section titles</span>
                <span>{sections.every(s => s.title.trim()) ? "Ready" : "Blocker"}</span>
              </div>
              <div className="bs-check-row">
                <span>Bulletin selection</span>
                <span>{bulletin ? "Ready" : "Blocker"}</span>
              </div>
            </div>
          </div>
        )}

        <div className="bs-layout">
          <aside className="bs-panel">
            <div className="bs-proof-head">
              <h2 className="bs-panel-title">Sections</h2>
              <button className="bs-btn bs-btn-outline" onClick={addSection}>+ Add</button>
            </div>

            <div className="bs-section-list">
              {sections.map((section) => (
                <button
                  key={section.id}
                  className={`bs-section ${activeId === section.id ? "active" : ""}`}
                  onClick={() => setActiveId(section.id)}
                >
                  <span className="bs-section-name">{section.title}</span>
                  <span className="bs-section-meta">
                    <span>{section.linked.length} linked</span>
                    {activeId === section.id && <span className="bs-selected">Selected</span>}
                  </span>
                </button>
              ))}
            </div>
          </aside>

          <main className="bs-panel">
            <h2 className="bs-panel-title">Content library</h2>
            <p className="bs-panel-subtitle">Insert an approved library record into the selected section.</p>

            <input
              className="bs-input"
              placeholder="Search content library..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {filteredLibrary.map((record) => (
              <div className="bs-library-item" key={record.id}>
                <strong>{record.title}</strong>
                <small>{record.id} · {record.status}</small>
                <button
                  className="bs-btn bs-btn-outline bs-insert"
                  onClick={() => {
                    setInsertRecord(record.id);
                    insertLibraryRecord();
                  }}
                >
                  Insert
                </button>
              </div>
            ))}

            {filteredLibrary.length === 0 && (
              <p className="bs-panel-subtitle">No library records found.</p>
            )}

            <div className="bs-editor">
              <h3>Section properties</h3>

              {activeSection && (
                <>
                  <div className="bs-field">
                    <label>Section title <span>*</span></label>
                    <input
                      value={activeSection.title}
                      onChange={(e) => updateSection("title", e.target.value)}
                    />
                  </div>

                  <div className="bs-field">
                    <label>Page template</label>
                    <select
                      value={activeSection.template}
                      onChange={(e) => updateSection("template", e.target.value)}
                    >
                      {templates.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="bs-field">
                    <label>Heading style</label>
                    <select
                      value={activeSection.heading}
                      onChange={(e) => updateSection("heading", e.target.value)}
                    >
                      {headingStyles.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="bs-field">
                    <label>Table style</label>
                    <select
                      value={activeSection.table}
                      onChange={(e) => updateSection("table", e.target.value)}
                    >
                      {tableStyles.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="bs-field">
                    <label>Section introduction</label>
                    <textarea
                      value={activeSection.intro}
                      onChange={(e) => updateSection("intro", e.target.value)}
                    />
                  </div>

                  <div className="bs-field">
                    <label>Static content</label>
                    <textarea
                      value={activeSection.content}
                      onChange={(e) => updateSection("content", e.target.value)}
                      rows={5}
                    />
                  </div>

                  <div className="bs-field">
                    <label>Table of contents page reference</label>
                    <input
                      value={activeSection.toc}
                      onChange={(e) => updateSection("toc", e.target.value)}
                    />
                  </div>

                  <label className="bs-check">
                    <input
                      type="checkbox"
                      checked={activeSection.newPage}
                      onChange={(e) => updateSection("newPage", e.target.checked)}
                    />
                    Start section on a new page
                  </label>

                  <button className="bs-btn bs-btn-primary" onClick={saveProperties}>
                    Save section properties
                  </button>

                  <button
                    className="bs-btn bs-btn-danger"
                    style={{ marginLeft: 7 }}
                    onClick={removeSection}
                    disabled={sections.length === 1}
                  >
                    Remove section
                  </button>
                </>
              )}
            </div>

            {message && <div className="bs-message">{message}</div>}
            {submitted && <div className="bs-message">Review submission is recorded in this session.</div>}
          </main>

          <section className="bs-panel bs-proof-panel">
            <div className="bs-proof-head">
              <div>
                <h2 className="bs-panel-title">Live A4 proof</h2>
                <p className="bs-panel-subtitle">Section previews</p>
              </div>
              <button className="bs-btn bs-btn-outline" onClick={() => setShowPreview(!showPreview)}>
                {showPreview ? "Close preview" : "Preview"}
              </button>
            </div>

            <div className="bs-proof-scroll">
              {sections.map((section, index) => (
                <article className="bs-a4" key={section.id}>
                  <div className="bs-a4-brand">
                    <span>Quality Learners™ Bulletin</span>
                    <span>{bulletin.split(" · ")[0]}</span>
                  </div>

                  <div className="bs-proof-content">
                    {section.id !== "cover" && section.id !== "back" && (
                      <h2>{section.title}</h2>
                    )}
                    {section.intro && <p>{section.intro}</p>}
                    {proofContent(section)}
                  </div>

                  <div className="bs-page-number">{index + 1}</div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
