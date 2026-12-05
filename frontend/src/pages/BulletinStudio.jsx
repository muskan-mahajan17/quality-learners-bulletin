import { useEffect, useMemo, useRef, useState } from "react";
import {
  confirmDesignReview,
  getArticles,
  getBulletins,
  getContentLibrary,
  getDirectory,
  getRegulatory,
  getSessions,
  saveBulletinLayout,
  submitBulletinProof,
} from "../services/api";
import BulletinSectionRenderer from "../components/BulletinSectionRenderer";
import ESignModal from "../components/ESignModal";
import RichTextEditor from "../components/RichTextEditor";
import { hasRole } from "../utils/rbac";
import { printBulletinContainerAsPdf } from "../utils/bulletinPdf";
import Select from "../components/Select";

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

const sectionTypes = [
  "About This Issue",
  "Table of Contents",
  "Executive Summary",
  "Purpose and Scope",
  "Key Themes and Findings",
  "Editor's Note",
  "Featured Articles",
  "QL Sunday Learning Journey",
  "Global Regulatory Intelligence",
  "Indian Regulatory Intelligence",
  "Member Contributions",
  "Practical Implications and Recommendations",
  "Upcoming Events",
  "Awards & Recognition",
  "Appendix A — Case Reference Index",
  "Appendix B — Consolidated References",
  "Appendix C — Editorial and Publication Team",
  "References and Appendices",
  "Editorial Team & Contributors",
];

const STANDARD_SECTION_TEMPLATE = [
  { key: "cover", type: "Cover Page", title: "Cover Page", template: "Executive Cover", heading: "lined", table: "standard", breakPage: false },
  { key: "about", type: "About This Issue", title: "About This Issue", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true },
  { key: "toc", type: "Table of Contents", title: "Table of Contents", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true },
  { key: "exec-summary", type: "Executive Summary", title: "1. Executive Summary", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true },
  { key: "purpose-scope", type: "Purpose and Scope", title: "2. Purpose and Scope", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true },
  { key: "key-themes", type: "Key Themes and Findings", title: "3. Key Themes and Findings", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true },
  { key: "editors-note", type: "Editor's Note", title: "4. Editor's Note & Theme of the Month", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true },
  { key: "featured", type: "Featured Articles", title: "5. Featured Technical Articles", template: "Long-Form Technical Article", heading: "lined", table: "banded", breakPage: true },
  { key: "sunday", type: "QL Sunday Learning Journey", title: "6. QL Sunday Learning Journey — Session Summaries", template: "Session Summary", heading: "lined", table: "banded", breakPage: true },
  { key: "global", type: "Global Regulatory Intelligence", title: "7. Global Regulatory Intelligence", template: "Regulatory Intelligence Table", heading: "lined", table: "banded", breakPage: true },
  { key: "indian", type: "Indian Regulatory Intelligence", title: "8. Indian Regulatory Intelligence", template: "Regulatory Intelligence Table", heading: "lined", table: "banded", breakPage: true },
  { key: "member-contrib", type: "Member Contributions", title: "9. Member Contributions", template: "Long-Form Technical Article", heading: "lined", table: "banded", breakPage: true },
  { key: "recommendations", type: "Practical Implications and Recommendations", title: "10. Practical Implications and Recommendations", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true },
  { key: "appendix-a", type: "Appendix A — Case Reference Index", title: "Appendix A — Case Reference Index", template: "References Page", heading: "lined", table: "banded", breakPage: true },
  { key: "appendix-b", type: "Appendix B — Consolidated References", title: "Appendix B — Consolidated References", template: "References Page", heading: "lined", table: "standard", breakPage: true },
  { key: "appendix-c", type: "Appendix C — Editorial and Publication Team", title: "Appendix C — Editorial and Publication Team", template: "Editorial Team Page", heading: "lined", table: "banded", breakPage: true },
  { key: "back", type: "Back Cover", title: "Back Cover", template: "Back Cover", heading: "standard", table: "standard", breakPage: true },
];

export default function BulletinStudio({ role, onNavigate }) {
  const canEdit = hasRole(role, "Editorial Coordinator", "Graphics & Design Editor");
  const [bulletins, setBulletins] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [sections, setSections] = useState([]);
  const [activeKey, setActiveKey] = useState("cover");
  const [libraryItems, setLibraryItems] = useState([]);
  const [recordLookup, setRecordLookup] = useState({});
  const [directoryMembers, setDirectoryMembers] = useState([]);
  const [searchLib, setSearchLib] = useState("");
  const proofContainerRef = useRef(null);
  const [newSectionType, setNewSectionType] = useState(sectionTypes[0]);
  const [showAddSec, setShowAddSec] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [esignModal, setEsignModal] = useState(null);
  const [esignBusy, setEsignBusy] = useState(false);
  const [toast, setToast] = useState("");

  const loadData = async (preserveId = selectedId) => {
    try {
      const [bRes, aRes, cRes, sRes, gRes, iRes, dRes] = await Promise.all([
        getBulletins(),
        getArticles(),
        getContentLibrary(),
        getSessions(),
        getRegulatory("global"),
        getRegulatory("indian"),
        getDirectory().catch(() => ({ members: [] })),
      ]);
      const activeList = (bRes.bulletins || []).filter((b) => !["Published", "Archived"].includes(b.status));
      setBulletins(activeList);

      const target = activeList.find((b) => String(b.id) === String(preserveId)) || activeList[0];
      if (target) {
        setSelectedId(String(target.id));
        setSections(target.sections || []);
        if (!target.sections?.some((s) => s.key === activeKey)) {
          setActiveKey(target.sections?.[0]?.key || "");
        }
      }

      const lookup = {};
      (aRes.articles || []).forEach((a) => {
        lookup[`articles:${a.id}`] = a;
      });
      (cRes.records || []).forEach((r) => {
        lookup[`content:${r.id}`] = r;
      });
      (sRes.sessions || []).forEach((s) => {
        lookup[`sessions:${s.id}`] = s;
      });
      (gRes.records || []).forEach((r) => {
        lookup[`global:${r.id}`] = r;
      });
      (iRes.records || []).forEach((r) => {
        lookup[`indian:${r.id}`] = r;
      });
      setRecordLookup(lookup);
      setDirectoryMembers((dRes.members || []).filter((m) => m.status === "Active"));

      const pool = [
        ...(aRes.articles || [])
          .filter((a) => ["Accepted", "Assigned to Bulletin"].includes(a.status))
          .map((a) => ({ kind: "articles", id: a.id, ref: a.ref_code, title: a.title, sub: a.author_name })),
        ...(cRes.records || [])
          .filter((r) => r.status === "Reviewed")
          .map((r) => ({ kind: "content", id: r.id, ref: r.ref_code, title: r.title, sub: r.content_type })),
        ...(sRes.sessions || [])
          .filter((s) => s.status === "Reviewed")
          .map((s) => ({ kind: "sessions", id: s.id, ref: s.ref_code, title: s.title, sub: s.speaker_name })),
        ...(gRes.records || [])
          .filter((r) => r.status === "Approved")
          .map((r) => ({ kind: "global", id: r.id, ref: r.ref_code, title: r.title_or_company, sub: "Global FDA" })),
        ...(iRes.records || [])
          .filter((r) => r.status === "Approved")
          .map((r) => ({ kind: "indian", id: r.id, ref: r.ref_code, title: r.title_or_company, sub: "Indian Reg" })),
      ];
      setLibraryItems(pool);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const currentBulletin = bulletins.find((b) => String(b.id) === String(selectedId));
  const activeSection = sections.find((s) => s.key === activeKey) || sections[0];

  const placedKeys = useMemo(() => {
    const set = new Set();
    sections.forEach((s) => (s.items || []).forEach((x) => set.add(`${x.kind}:${x.id}`)));
    return set;
  }, [sections]);

  const availableLibrary = libraryItems.filter(
    (x) =>
      !placedKeys.has(`${x.kind}:${x.id}`) &&
      `${x.ref} ${x.title} ${x.sub}`.toLowerCase().includes(searchLib.toLowerCase())
  );

  const persistSections = async (nextSections, msg = "Layout saved") => {
    if (!currentBulletin) return;
    setSections(nextSections);
    try {
      const res = await saveBulletinLayout(currentBulletin.id, nextSections);
      setToast(msg || res.message);
      setBulletins((prev) => prev.map((b) => (b.id === res.bulletin.id ? res.bulletin : b)));
    } catch (err) {
      alert(err.message);
    }
  };

  const moveSection = (idx, dir) => {
    const next = [...sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    persistSections(next, "Section order updated");
  };

  const insertItem = (item) => {
    if (!activeSection) return;
    const next = sections.map((s) =>
      s.key === activeSection.key
        ? { ...s, items: [...(s.items || []), { kind: item.kind, id: item.id, ref: item.ref, title: item.title }] }
        : s
    );
    persistSections(next, `Inserted ${item.ref} into ${activeSection.title}`);
  };

  const removeItem = (idx) => {
    const next = sections.map((s) =>
      s.key === activeSection.key
        ? { ...s, items: (s.items || []).filter((_, i) => i !== idx) }
        : s
    );
    persistSections(next, "Removed placement from section");
  };

  const updateActiveSection = (field, value) => {
    setSections((prev) =>
      prev.map((s) => (s.key === activeSection.key ? { ...s, [field]: value } : s))
    );
  };

  const addNewSection = (e) => {
    e.preventDefault();
    const key = `${newSectionType.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
    const newSec = {
      key,
      type: newSectionType,
      title: newSectionType,
      template: templates[0],
      heading: "lined",
      table: "banded",
      breakPage: true,
      intro: "",
      text: "",
      pageRef: "",
      items: [],
    };
    const next = [...sections];
    const backIdx = next.findIndex((s) => s.type === "Back Cover");
    next.splice(backIdx < 0 ? next.length : backIdx, 0, newSec);
    setActiveKey(key);
    setShowAddSec(false);
    persistSections(next, `Added section "${newSectionType}"`);
  };

  const syncStandardSections = () => {
    const existingByType = new Map(sections.map((s) => [s.type, s]));
    const customSections = sections.filter(
      (s) => !STANDARD_SECTION_TEMPLATE.some((t) => t.type === s.type)
    );
    const merged = STANDARD_SECTION_TEMPLATE.map((tmpl) => {
      const existing = existingByType.get(tmpl.type);
      return existing
        ? existing
        : { ...tmpl, intro: "", text: "", pageRef: "", items: [] };
    });
    const backIdx = merged.findIndex((s) => s.type === "Back Cover");
    merged.splice(backIdx < 0 ? merged.length : backIdx, 0, ...customSections);
    persistSections(merged, "Synced full standard bulletin section structure");
  };

  const handleESignConfirm = async ({ esign_password, signature_meaning }) => {
    setEsignBusy(true);
    try {
      if (esignModal.type === "design") {
        const res = await confirmDesignReview(currentBulletin.id, { esign_password, signature_meaning });
        setToast(res.message);
      } else {
        const res = await submitBulletinProof(currentBulletin.id, { esign_password, signature_meaning });
        setToast(res.message);
      }
      setEsignModal(null);
      await loadData(currentBulletin.id);
    } finally {
      setEsignBusy(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Graphics & Design Assembly
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Bulletin Studio</h1>
          <p className="mt-1 text-sm text-slate-500">
            Arrange sections, insert accepted articles & verified records, inspect live A4 proof, and submit for approval.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            disabled={!currentBulletin}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
          >
            Preview Proof
          </button>
          <button
            type="button"
            disabled={!currentBulletin}
            onClick={() =>
              printBulletinContainerAsPdf(
                proofContainerRef.current,
                `${currentBulletin?.ref_code || "Bulletin"} - ${currentBulletin?.bulletin_title || "Proof"}`
              )
            }
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
          >
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.("Proofreading & Quality Check")}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
          >
            Quality Checks
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{toast}</span>
          <button onClick={() => setToast("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              const b = bulletins.find((x) => String(x.id) === e.target.value);
              if (b) {
                setSections(b.sections || []);
                setActiveKey(b.sections?.[0]?.key || "");
              }
            }}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold"
          >
            {bulletins.map((b) => (
              <option key={b.id} value={b.id}>
                {b.ref_code || `BLQ-${b.id}`} · {b.theme}
              </option>
            ))}
          </Select>

          {currentBulletin && (
            <>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                {currentBulletin.layout_stage || "Under Assembly"}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${currentBulletin.design_confirmed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                {currentBulletin.design_confirmed ? "Design Confirmed ✓" : "Design Pending"}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!canEdit || !currentBulletin}
            onClick={() => persistSections(sections, "Studio layout saved to MySQL")}
            className="rounded-xl border border-[#087f83] px-4 py-2 text-xs font-bold text-[#087f83] disabled:opacity-45"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={!canEdit || !currentBulletin || currentBulletin.design_confirmed}
            onClick={() =>
              setEsignModal({
                type: "design",
                title: "Confirm Design Review (E-Sign)",
                meaning: `Confirmed layout, typography and A4 proof for ${currentBulletin?.ref_code}`,
              })
            }
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-45"
          >
            ✍ Confirm Design Review
          </button>
          <button
            type="button"
            disabled={!canEdit || !currentBulletin}
            onClick={() =>
              setEsignModal({
                type: "submit",
                title: "Submit Proof for Final Review (E-Sign)",
                meaning: `Submitted assembled bulletin proof for ${currentBulletin?.ref_code}`,
              })
            }
            className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-bold text-white disabled:opacity-45"
          >
            ✍ Submit Proof for Review
          </button>
        </div>
      </div>

      {/* 3-Column Studio */}
      {!currentBulletin ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          No active bulletins available for assembly.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[270px_minmax(0,1fr)_290px]">
          {/* Left: Sections & Library */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#10283f]">Sections</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!canEdit}
                  title="Add any missing standard sections (About This Issue, TOC, Executive Summary, Member Contributions, Appendices A–C)"
                  onClick={syncStandardSections}
                  className="rounded-lg border border-teal-200 bg-teal-50 px-2 py-1 text-[11px] font-semibold text-[#087f83] disabled:opacity-45"
                >
                  Sync Full Issue
                </button>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => setShowAddSec(true)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold disabled:opacity-45"
                >
                  + Add
                </button>
              </div>
            </div>
            <div className="max-h-72 space-y-1.5 overflow-y-auto">
              {sections.map((s, idx) => (
                <div
                  key={s.key}
                  className={`flex items-center justify-between rounded-xl border p-2.5 text-xs ${activeSection?.key === s.key ? "border-[#087f83] bg-teal-50/70" : "border-slate-100"
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveKey(s.key)}
                    className="flex-1 text-left font-bold text-[#10283f]"
                  >
                    {s.title}
                    <span className="block text-[10px] font-normal text-slate-400">
                      {(s.items || []).length} linked
                    </span>
                  </button>
                  {canEdit && (
                    <div className="flex gap-1">
                      <button type="button" onClick={() => moveSection(idx, -1)} className="px-1 text-slate-500">↑</button>
                      <button type="button" onClick={() => moveSection(idx, 1)} className="px-1 text-slate-500">↓</button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3">
              <h3 className="mb-2 text-xs font-bold uppercase text-slate-500">Insert Approved Content</h3>
              <input
                type="search"
                placeholder="Search library..."
                value={searchLib}
                onChange={(e) => setSearchLib(e.target.value)}
                className="mb-2 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <div className="max-h-56 space-y-1.5 overflow-y-auto">
                {availableLibrary.length === 0 ? (
                  <p className="py-4 text-center text-[11px] text-slate-400">No unplaced approved items.</p>
                ) : (
                  availableLibrary.map((item) => (
                    <div key={`${item.kind}:${item.id}`} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 p-2 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#10283f]">{item.title}</p>
                        <p className="font-mono text-[10px] text-slate-400">{item.ref}</p>
                      </div>
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => insertItem(item)}
                        className="rounded-lg bg-[#087f83] px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-45"
                      >
                        Insert
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Center: Live A4 Proof */}
          <div className="rounded-2xl border border-slate-200 bg-slate-200/70 p-4 shadow-inner">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-600">
              <strong>Live A4 Proof</strong>
              <span>{sections.length} pages/sections</span>
            </div>
            <div ref={proofContainerRef} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
              {sections.map((s) => (
                <div
                  key={s.key}
                  onClick={() => setActiveKey(s.key)}
                  className={`a4-paper cursor-pointer rounded-lg p-8 shadow-md transition ${s.type === "Cover Page" || s.type === "Back Cover"
                    ? "bg-[#10283f] text-white"
                    : "bg-white text-[#202b3a]"
                    } ${activeSection?.key === s.key ? "ring-2 ring-[#087f83]" : ""}`}
                >
                  <div className="mb-4 flex justify-between border-b border-current/20 pb-2 text-[10px] font-bold uppercase tracking-widest opacity-70">
                    <span>Quality Learners™ Bulletin</span>
                    <span>{currentBulletin.ref_code}</span>
                  </div>

                  <BulletinSectionRenderer
                    section={s}
                    allSections={sections}
                    issue={currentBulletin}
                    recordLookup={recordLookup}
                    directoryMembers={directoryMembers}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right: Section Properties */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            {activeSection ? (
              <>
                <h2 className="text-sm font-bold text-[#10283f]">{activeSection.title} Properties</h2>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-600">Section Title</label>
                    <input
                      disabled={!canEdit}
                      value={activeSection.title}
                      onChange={(e) => updateActiveSection("title", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-600">Page Template</label>
                    <Select
                      disabled={!canEdit}
                      value={activeSection.template}
                      onChange={(e) => updateActiveSection("template", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                      {templates.map((t) => <option key={t} value={t}>{t}</option>)}
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-600">Section Introduction</label>
                    <input
                      disabled={!canEdit}
                      value={activeSection.intro || ""}
                      onChange={(e) => updateActiveSection("intro", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-600">Static Content (Formatted HTML / Tables / Links)</label>
                    {canEdit ? (
                      <RichTextEditor
                        key={activeSection.key}
                        value={activeSection.text || ""}
                        onChange={(nextHtml) => updateActiveSection("text", nextHtml)}
                        placeholder="Optional section narrative, tables, or synthesis notes..."
                        minHeight="140px"
                      />
                    ) : (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs text-slate-600">
                        {activeSection.text || "—"}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => persistSections(sections, "Section properties saved")}
                    className="w-full rounded-xl bg-[#087f83] py-2 text-xs font-bold text-white disabled:opacity-45"
                  >
                    Save Section Properties
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <h3 className="mb-2 text-xs font-bold uppercase text-slate-500">Placed Content</h3>
                  {(activeSection.items || []).length === 0 ? (
                    <p className="text-[11px] text-slate-400">No linked records in this section.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {activeSection.items.map((x, idx) => (
                        <div key={idx} className="flex items-center justify-between rounded-lg border border-slate-100 p-2 text-xs">
                          <span className="truncate">{x.title}</span>
                          {canEdit && (
                            <button type="button" onClick={() => removeItem(idx)} className="text-rose-600 font-bold ml-2">
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-400">Select a section.</p>
            )}
          </div>
        </div>
      )}

      {/* Add Section Modal */}
      {showAddSec && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#10283f]">Add Section</h3>
            <form onSubmit={addNewSection} className="mt-4 space-y-4">
              <Select
                value={newSectionType}
                onChange={(e) => setNewSectionType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {sectionTypes.map((st) => <option key={st} value={st}>{st}</option>)}
              </Select>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddSec(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-semibold text-white">
                  Add Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Proof Preview */}
      {showPreview && currentBulletin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-slate-100 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#10283f]">{currentBulletin.ref_code} · Complete A4 Proof</h3>
              <button onClick={() => setShowPreview(false)} className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold shadow">
                Close ✕
              </button>
            </div>
            <div className="space-y-4">
              {sections.map((s) => (
                <div
                  key={s.key}
                  className={`a4-paper rounded-xl p-8 shadow ${
                    s.type === "Cover Page" || s.type === "Back Cover"
                      ? "bg-[#10283f] text-white"
                      : "bg-white text-[#202b3a]"
                  }`}
                >
                  <BulletinSectionRenderer
                    section={s}
                    allSections={sections}
                    issue={currentBulletin}
                    recordLookup={recordLookup}
                    directoryMembers={directoryMembers}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ESignModal
        isOpen={!!esignModal}
        onClose={() => setEsignModal(null)}
        onConfirm={handleESignConfirm}
        loading={esignBusy}
        actionTitle={esignModal?.title}
        defaultMeaning={esignModal?.meaning}
      />
    </div>
  );
}
