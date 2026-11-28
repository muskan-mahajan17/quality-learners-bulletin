
import { useEffect, useState } from "react";

export default function PublishedEditions() {
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("All years");
  const [theme, setTheme] = useState("All themes");
  const [showEdition, setShowEdition] = useState(false);
  const [selectedEdition, setSelectedEdition] = useState(null);
// Backend published editions
const [editions, setEditions] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [retryCount, setRetryCount] = useState(0);

useEffect(() => {
  const fetchEditions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/publishing"
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to fetch published editions."
        );
      }

      const records =
        result.publishing ||
        result.editions ||
        result.data ||
        result.records ||
        [];

      setEditions(Array.isArray(records) ? records : []);
    } catch (err) {
      console.error("Published editions fetch error:", err);
      setError(err.message || "Unable to load published editions.");
    } finally {
      setLoading(false);
    }
  };

  fetchEditions();
}, [retryCount]);

  const publishedEditions = editions
  .filter((item) => item.status === "Published")
  .map((item) => {
    const publishedDate = new Date(item.created_at);

    return {
      id: item.id,
      title: item.bulletin_title,
      subtitle: item.edition_name,
      publishedBy: item.published_by,
      status: item.status,
      date: publishedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      year: String(publishedDate.getFullYear()),
      theme: item.edition_name,
    };
  });

  const visibleEditions = publishedEditions.filter((item) => {
  const matchesYear =
    year === "All years" || year === item.year;

  const matchesTheme =
    theme === "All themes" || theme === item.theme;

  const matchesSearch =
    `${item.id} ${item.title} ${item.subtitle} ${item.date} ${item.publishedBy}`
      .toLowerCase()
      .includes(search.toLowerCase());

  return matchesYear && matchesTheme && matchesSearch;
});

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
              {loading
                ? "Loading editions..."
                : error
                ? "Unable to load editions."
                : `${publishedEditions.length} published ${
                    publishedEditions.length === 1 ? "edition" : "editions"
                  } available in the digital archive.`}
            </p>
        </div>

        {/* Loading State */}
{loading && (
  <div className="rounded-xl border border-teal-100 bg-white p-5 text-center text-sm font-medium text-teal-700 shadow-sm">
    Loading published editions...
  </div>
)}

{/* Error State */}
{!loading && error && (
  <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
    <p>{error}</p>

    <button
      onClick={() => setRetryCount((count) => count + 1)}
      className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
    >
      Try Again
    </button>
  </div>
)}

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
              {[...new Set(publishedEditions.map((item) => item.year))].map(
  (itemYear) => (
    <option key={itemYear} value={itemYear}>
      {itemYear}
    </option>
  )
)}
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
              {[...new Set(publishedEditions.map((item) => item.theme))].map(
  (itemTheme) => (
    <option key={itemTheme} value={itemTheme}>
      {itemTheme}
    </option>
  )
)}
            </select>
          </div>
        </div>

        {/* Edition Card */}
        {visibleEditions.length > 0 ? (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
    {visibleEditions.map((edition) => (
          <div
  key={edition.id}
  className="max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
>

            <div className="relative overflow-hidden bg-gradient-to-br from-[#10283f] via-[#17445a] to-[#167d79] p-7 text-white md:p-9">
              <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[30px] border-white/10" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
                  {edition.id} · Published Edition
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
                      Published By
                    </p>
                    <p className="mt-2 text-lg font-bold text-[#173c50]">
                      {edition.publishedBy || "—"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Publication Status
                    </p>
                    <p className="mt-2 text-lg font-bold text-[#173c50]">
                      {edition.status}
                    </p>
                  </div>
                </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  onClick={() => {
                    setSelectedEdition(edition);
                    setShowEdition(true);
                  }}                   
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
        ))}
      </div>
    ) : !loading && !error ? (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="text-4xl">📚</div>
            <h3 className="mt-3 font-bold text-slate-700">
              No published editions found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try changing the selected year or theme.
            </p>
          </div>
        ) : null}
      </div>

      {/* Read Edition Modal */}
      {showEdition && selectedEdition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#398b82]">
                  {selectedEdition.id} · Published Edition
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#173c50]">
                  {selectedEdition.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {selectedEdition.subtitle}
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
                Publication date: {selectedEdition.date}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                   Published by: {selectedEdition.publishedBy || "—"}
                 </p>

                 <p className="mt-2 text-sm text-slate-600">
                   Status: {selectedEdition.status}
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
