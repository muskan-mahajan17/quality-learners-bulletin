
import { useState } from "react";

const bulletins = [
  "BLQ-006 · Quality in Everyday Practice",
  "kjhafks · nknkj112 · Quality Management",
  "BLQ-004 · From Capability to Culture",
  "BLQ-005 · Quality in everyday practice",
];

const sections = [
  "Cover Page",
  "About This Issue",
  "Table of Contents",
  "Editor's Note",
  "Featured Articles",
  "QL Sunday Learning Journey",
  "Global Regulatory Intelligence",
  "Indian Regulatory Intelligence",
  "Back Cover",
];

export default function FinalBulletinApproval() {
  const [bulletin, setBulletin] = useState(bulletins[0]);
  const [designReviewed, setDesignReviewed] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [modal, setModal] = useState("");

  const blockers = 2;
  const warnings = 5;

  const confirmDesignReview = () => {
    setDesignReviewed(true);
    setModal("Design review confirmed.");
  };

  const markDraftReady = () => {
    if (blockers > 0) {
      setModal(
        "Draft cannot be marked ready. Please resolve the 2 publication blockers first."
      );
      return;
    }
    setDraftReady(true);
    setModal("Draft marked ready.");
  };

  const submitForReview = () => {
    if (!draftReady) {
      setModal("Please mark the draft ready before submitting it for review.");
      return;
    }
    setSubmitted(true);
    setModal("Bulletin submitted for review.");
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] p-4 md:p-7">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* Page heading */}
        <div className="rounded-2xl bg-gradient-to-r from-[#10283f] via-[#16465b] to-[#167b78] p-7 text-white shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[3px] text-[#aee5d5]">
            Workspace / Publishing
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            Final Bulletin Approval
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">
            Review, approve and publish a versioned issue proof.
          </p>
        </div>

        {/* Bulletin selection */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="w-full max-w-xl">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Bulletin
              </label>

              <select
                value={bulletin}
                onChange={(e) => {
                  setBulletin(e.target.value);
                  setDesignReviewed(false);
                  setDraftReady(false);
                  setSubmitted(false);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              >
                {bulletins.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setModal("Complete proof")}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Open complete proof
              </button>

              <button
                onClick={() => setModal("Quality checks")}
                className="rounded-lg bg-[#e8f5f2] px-4 py-2.5 text-sm font-semibold text-[#267d73] transition hover:bg-[#d9eee8]"
              >
                Review quality checks
              </button>
            </div>
          </div>
        </div>

        {/* Selected bulletin */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#398b82]">
                  Selected bulletin
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#173c50]">
                  {bulletin}
                </h2>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      designReviewed
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {designReviewed ? "Design reviewed" : "Design pending"}
                  </span>

                  {draftReady && (
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      Draft ready
                    </span>
                  )}

                  {submitted && (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Submitted for review
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm text-slate-500">
                  Proof version — · {blockers} blockers · {warnings} unacknowledged warnings
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={confirmDesignReview}
                  disabled={designReviewed}
                  className="rounded-lg border border-[#c8e5df] px-4 py-2.5 text-sm font-semibold text-[#267d73] transition hover:bg-[#eff9f5] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {designReviewed ? "Design review confirmed" : "Confirm design review"}
                </button>

                <button
                  onClick={markDraftReady}
                  disabled={draftReady}
                  className="rounded-lg bg-[#16465b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#10374a] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {draftReady ? "Draft ready" : "Mark draft ready"}
                </button>

                <button
                  onClick={submitForReview}
                  disabled={submitted}
                  className="rounded-lg bg-[#267d73] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e675f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitted ? "Submitted" : "Submit for review"}
                </button>
              </div>
            </div>
          </div>

          {/* Section inventory */}
          <div className="p-6">
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-[#173c50]">
                  Section inventory
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Review the sections included in this bulletin proof.
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {sections.length} sections
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sections.map((section, index) => (
                <div
                  key={section}
                  className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#9bcfc2] hover:bg-[#f7fbfa]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#edf6f4] text-sm font-bold text-[#398b82]">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <p className="text-sm font-semibold text-slate-700">
                      {section}
                    </p>
                  </div>

                  <span className="ml-3 flex h-8 min-w-8 items-center justify-center rounded-lg bg-slate-100 px-2 text-sm font-bold text-slate-600">
                    0
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Information note */}
        <div className="flex gap-3 rounded-xl border border-[#d7e9e5] bg-[#eff8f6] p-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#398b82]">
            <span className="font-bold">i</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#173c50]">
              Publication readiness
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Resolve publication blockers and review outstanding warnings before the final bulletin is submitted.
            </p>
          </div>
        </div>
      </div>

      {/* Action modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setModal("")}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#398b82]">
                  Final Bulletin Approval
                </p>
                <h3 className="mt-2 text-xl font-bold text-[#173c50]">
                  {modal === "Complete proof"
                    ? "Complete proof"
                    : modal === "Quality checks"
                    ? "Review quality checks"
                    : "Action update"}
                </h3>
              </div>

              <button
                onClick={() => setModal("")}
                className="rounded-lg px-3 py-1 text-xl text-slate-400 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            {modal === "Complete proof" ? (
              <div className="mt-5 space-y-3">
                <p className="text-sm text-slate-600">
                  Selected bulletin: <strong>{bulletin}</strong>
                </p>
                <p className="text-sm text-slate-600">
                  Proof version: —
                </p>
                <p className="text-sm text-slate-600">
                  Section inventory: {sections.length} sections, 0 linked records in each section.
                </p>
                <p className="text-sm text-amber-700">
                  Complete proof preview is not connected yet.
                </p>
              </div>
            ) : modal === "Quality checks" ? (
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-rose-100 bg-rose-50 p-3">
                  <span className="text-sm font-medium text-slate-700">
                    Blocking errors
                  </span>
                  <strong className="text-rose-700">{blockers}</strong>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50 p-3">
                  <span className="text-sm font-medium text-slate-700">
                    Unacknowledged warnings
                  </span>
                  <strong className="text-amber-700">{warnings}</strong>
                </div>

                <p className="text-sm text-slate-500">
                  Open the Proofreading & Quality Check module to review and resolve these items.
                </p>
              </div>
            ) : (
              <p className="mt-5 text-sm leading-6 text-slate-600">
                {modal}
              </p>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setModal("")}
                className="rounded-lg bg-[#16465b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#10374a]"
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
