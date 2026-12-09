import { useState } from "react";

const workflowSteps = [
  ["1. User Setup", "System Administrator", "Create user accounts, assign roles, activate/deactivate, reset passwords."],
  ["2. Bulletin Setup", "Editorial Coordinator", "Create new bulletin issue, set theme and chronological deadlines, open submissions."],
  ["3. Call for Articles", "Editorial Coordinator", "Prepare invitation, choose categories and target contributors, send invitations."],
  ["4. Manuscript Submission", "Contributor / Author", "Draft article, add abstract/references/COI/declarations, upload files, E-Sign & submit."],
  ["5. Editorial Screening", "Section Editor / Coordinator", "Start screening, check formatting & COI checklist, add comments, E-Sign & forward."],
  ["6. Technical Review", "Technical Reviewer", "Inspect technical accuracy & attachments, record check, E-Sign & forward to Fact Checker."],
  ["7. Fact Checking", "Fact Checker", "Verify references, citations, and regulatory sources, record checks, E-Sign & forward to EIC."],
  ["8. Editor-in-Chief Decision", "Editor-in-Chief (Uday Sir)", "Resolve comments, inspect checks, E-Sign Accept / Reject / Defer / Request Revision."],
  ["9. Bulletin Studio", "Graphics & Design Editor", "Insert accepted articles & reviewed content, arrange A4 layout, confirm design & submit proof."],
  ["10. Final Approval & Publish", "Final Publication Approver", "Run quality checks, inspect complete proof, E-Sign Approve & Publish Edition."],
  ["11. Edition Archive", "Reader & All Roles", "Browse Published Editions, search by year/theme, read edition, print or save A4 PDF."],
];

const roleResponsibilities = [
  ["System Administrator", "Creates users, assigns roles, resets passwords, manages system settings, audit logs & backups."],
  ["Editorial Coordinator", "Creates bulletins, sets deadlines, sends Call for Articles, coordinates screening & assembly."],
  ["Contributor / Author", "Writes drafts, uploads documents, completes declarations, submits & revises articles."],
  ["Section Editor", "Performs initial screening, formatting/COI checks, reviews sessions & approves regulatory content."],
  ["Technical Reviewer", "Verifies technical accuracy of articles and supporting evidence."],
  ["Fact Checker", "Verifies references, citations, FDA cases, and Indian regulatory sources."],
  ["Editor-in-Chief", "Makes final editorial decision (Accept, Reject, Defer, Request Revision) with E-Signature."],
  ["Graphics & Design Editor", "Designs cover & layout in Bulletin Studio, arranges accepted content, submits A4 proof."],
  ["Final Publication Approver", "Verifies quality checks, inspects complete proof, approves & publishes final edition."],
  ["Reader", "Views and downloads published bulletins, articles, and contributor credits (read-only)."],
];

export default function ApplicationGuideModal({ isOpen, onClose }) {
  const [tab, setTab] = useState("workflow");

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[190] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-[#10283f] to-[#145b65] px-6 py-4 text-white">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aee5d5]">
              Quality Learners™ Studio
            </p>
            <h2 className="text-lg font-bold">Application Guide & Workflow Manual</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/25 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
          >
            Close ✕
          </button>
        </div>

        <div className="flex gap-2 border-b border-slate-200 px-6 py-3">
          {[
            ["workflow", "End-to-End Workflow"],
            ["roles", "10 Role Responsibilities"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === key
                  ? "bg-[#087f83] text-white"
                  : "border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === "workflow" ? (
            <div className="space-y-3">
              {workflowSteps.map(([step, owner, desc]) => (
                <div
                  key={step}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#10283f]">{step}</h3>
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                      {owner}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">{desc}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {roleResponsibilities.map(([r, desc]) => (
                <div key={r} className="rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-bold text-[#087f83]">{r}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">{desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
