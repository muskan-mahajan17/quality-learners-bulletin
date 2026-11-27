
import { useState } from "react";

export default function PublishedEditions() {
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("All years");
  const [theme, setTheme] = useState("All themes");
  const [showEdition, setShowEdition] = useState(false);

  const edition = {
    id: "BLQ-004",
    version: "Version 1",
    title: "From Capability to Culture",
    subtitle: "Quality Learners™ Bulletin — Issue 4",
    date: "05 Nov 2026",
    articles: 5,
    sessions: 4,
    year: "2026",
    theme: "From Capability to Culture",
  };

  const matchesYear =
    year === "All years" || year === edition.year;

  const matchesTheme =
    theme === "All themes" || theme === edition.theme;

  const matchesSearch =
  `${edition.id} ${edition.title} ${edition.subtitle} ${edition.date}`
    .toLowerCase()
    .includes(search.toLowerCase());

const visible = matchesYear && matchesTheme && matchesSearch;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] p-4 md:p-7">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-[#10283f] via-[#16465b] to-[#167b78] p-7 text-white shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[3px] text-[#aee5d5]">
            Workspace / Archive
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            Published Editions
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-200">
            Read and print editions from the digital archive.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">

          <div className="w-full sm:max-w-xs">
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    Search
  </label>

  <input
    type="text"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search editions..."
    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
  />
</div>

          <div className="w-full sm:max-w-xs">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Publication year
            </label>

            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            >
              <option>All years</option>
              <option value="2026">2026</option>
            </select>
          </div>

          <div className="w-full sm:max-w-xs">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Theme
            </label>

            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            >
              <option>All themes</option>
              <option value="From Capability to Culture">
                From Capability to Culture
              </option>
            </select>
          </div>
        </div>

        {/* Edition Card */}
        {visible ? (
          <div className="max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">

            <div className="relative overflow-hidden bg-gradient-to-br from-[#10283f] via-[#17445a] to-[#167d79] p-7 text-white md:p-9">
              <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[30px] border-white/10" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
                  {edition.id} · {edition.version}
                </span>

                <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-teal-100">
                  Reference edition
                </span>
              </div>

              <p className="relative z-10 mt-10 text-xs font-semibold uppercase tracking-[3px] text-teal-100">
                Quality Learners™ Bulletin
              </p>

              <h2 className="relative z-10 mt-3 text-2xl font-bold leading-snug md:text-3xl">
                {edition.title}
              </h2>

              <p className="relative z-10 mt-3 text-sm text-slate-200">
                {edition.subtitle}
              </p>

              <div className="relative z-10 mt-7 flex items-center gap-2 text-sm text-slate-200">
                <span>📅</span>
                {edition.date}
              </div>
            </div>

            <div className="space-y-5 p-6 md:p-7">

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Articles
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#173c50]">
                    {edition.articles}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Sessions in snapshot
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#173c50]">
                    {edition.sessions}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  onClick={() => setShowEdition(true)}
                  className="flex-1 rounded-xl bg-[#102f46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#16465b]"
                >
                  Read edition
                </button>

                <button
                  onClick={handlePrint}
                  className="flex-1 rounded-xl border border-[#c8e5df] bg-[#eff9f5] px-5 py-3 text-sm font-semibold text-[#267d73] transition hover:bg-[#dff1eb]"
                >
                  Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="text-4xl">📚</div>
            <h3 className="mt-3 font-bold text-slate-700">
              No published editions found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try changing the selected year or theme.
            </p>
          </div>
        )}
      </div>

      {/* Read Edition Modal */}
      {showEdition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#398b82]">
                  {edition.id} · {edition.version}
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#173c50]">
                  {edition.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {edition.subtitle}
                </p>
              </div>

              <button
                onClick={() => setShowEdition(false)}
                className="rounded-lg px-3 py-1 text-xl text-slate-400 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-[#f4f8f7] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#398b82]">
                Reference edition
              </p>

              <p className="mt-3 text-sm text-slate-600">
                Publication date: {edition.date}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                {edition.articles} articles · {edition.sessions} sessions in snapshot
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                onClick={handlePrint}
                className="rounded-lg bg-[#267d73] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e675f]"
              >
                Print / Save PDF
              </button>

              <button
                onClick={() => setShowEdition(false)}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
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
