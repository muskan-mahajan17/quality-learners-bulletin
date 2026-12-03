import { useEffect, useMemo, useState } from "react";
import { getPublishedEditions } from "../services/api";
import SafeHtml from "../components/SafeHtml";
import LinkText from "../components/LinkText";
import Select from "../components/Select";

export default function PublishedEditions() {
  const [editions, setEditions] = useState([]);
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("All years");
  const [theme, setTheme] = useState("All themes");
  const [selected, setSelected] = useState(null);
  const [viewTab, setViewTab] = useState("read");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedEditions()
      .then((res) => setEditions(res.editions || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const years = useMemo(
    () => ["All years", ...new Set(editions.map((e) => String(e.pub_year || new Date(e.publication_date).getFullYear())).filter(Boolean))],
    [editions]
  );

  const themes = useMemo(
    () => ["All themes", ...new Set(editions.map((e) => e.theme).filter(Boolean))],
    [editions]
  );

  const visible = editions.filter((e) => {
    const eYear = String(e.pub_year || new Date(e.publication_date).getFullYear());
    const mYear = year === "All years" || eYear === year;
    const mTheme = theme === "All themes" || e.theme === theme;
    const mSearch = `${e.ref_code || ""} ${e.bulletin_title || ""} ${e.theme || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return mYear && mTheme && mSearch;
  });

  const getArticleItems = (ed) => {
    const secs = ed?.snapshot?.sections || [];
    return secs.flatMap((s) =>
      (s.resolvedItems || s.items || [])
        .filter((x) => x.kind === "articles" || x.author)
        .map((x) => x.record || x)
    );
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
          Immutable Digital Archive
        </p>
        <h1 className="text-3xl font-bold text-[#10283f]">Published Editions</h1>
        <p className="mt-1 text-sm text-slate-500">
          Read published bulletin editions, search articles & contributors, and print/save A4 PDFs.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <input
          type="search"
          placeholder="Search edition, reference or theme..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[220px] rounded-xl border border-slate-300 px-4 py-2 text-sm outline-none"
        />
        <Select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
        <Select value={theme} onChange={(e) => setTheme(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
          {themes.map((t) => <option key={t} value={t}>{t}</option>)}
        </Select>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-400">Loading published editions...</p>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          No published editions match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((ed) => (
            <article key={ed.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="bg-gradient-to-br from-[#10283f] to-[#145b65] p-5 text-white">
                <p className="text-xs font-bold text-[#aee5d5]">
                  {ed.ref_code || `BLQ-${ed.bulletin_id}`} · Version {ed.edition_number}
                </p>
                <h2 className="mt-2 font-serif text-xl font-bold">{ed.theme || ed.bulletin_title}</h2>
              </div>

              <div className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#10283f]">{ed.bulletin_title}</p>
                    <p className="text-xs text-slate-400">
                      {ed.publication_date ? new Date(ed.publication_date).toLocaleDateString() : "—"} · By {ed.published_by_name || "Editorial Office"}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    Published
                  </span>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(ed);
                      setViewTab("read");
                    }}
                    className="flex-1 rounded-xl bg-[#087f83] px-3 py-2 text-xs font-bold text-white"
                  >
                    Read Edition
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(ed);
                      setViewTab("read");
                      setTimeout(() => window.print(), 250);
                    }}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
                  >
                    Print / PDF
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-slate-100 p-6 shadow-2xl">
            <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {[
                  ["read", "Read Edition"],
                  ["index", "Article Index"],
                  ["contributors", "Contributors"],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setViewTab(k)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold ${viewTab === k ? "bg-[#087f83] text-white" : "bg-white text-slate-700"}`}
                  >
                    {l}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl bg-[#10283f] px-4 py-2 text-xs font-bold text-white"
                >
                  Print / Save as PDF
                </button>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold shadow">
                Close ✕
              </button>
            </div>

            {viewTab === "read" ? (
              <div className="space-y-4">
                {(selected.snapshot?.sections || []).map((sec, idx) => (
                  <div key={idx} className="a4-paper rounded-xl bg-white p-8 shadow">
                    <div className="mb-3 flex justify-between border-b border-slate-200 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                      <span>Quality Learners™ Bulletin</span>
                      <span>{selected.ref_code || `Edition v${selected.edition_number}`}</span>
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-[#10283f]">{sec.title}</h2>
                    {sec.content && <p className="mt-3 whitespace-pre-wrap text-sm"><LinkText text={sec.content} /></p>}
                    {sec.text && <p className="mt-3 whitespace-pre-wrap text-sm"><LinkText text={sec.text} /></p>}
                    {(sec.resolvedItems || sec.items || []).map((entry, i) => {
                      const r = entry.record || entry;
                      return (
                        <div key={i} className="mt-4 rounded-xl border border-slate-200 p-4">
                          <h3 className="text-lg font-bold text-[#10283f]">{r.title || r.title_or_company}</h3>
                          {(r.author_name || r.author || r.speaker_name) && (
                            <p className="text-xs font-semibold text-[#087f83]">
                              {r.author_name || r.author || r.speaker_name}
                            </p>
                          )}
                          {r.abstract && <p className="mt-2 italic text-xs text-slate-600">{r.abstract}</p>}
                          {(r.content || r.summary || r.summary_observations || r.body) && (
                            <div className="mt-2 text-sm text-slate-700">
                              <SafeHtml html={r.content || r.summary || r.summary_observations || r.body} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : viewTab === "index" ? (
              <div className="rounded-xl bg-white p-6 shadow space-y-3">
                <h3 className="text-lg font-bold text-[#10283f]">Article Index</h3>
                {getArticleItems(selected).map((a, i) => (
                  <div key={i} className="flex justify-between border-b border-slate-100 pb-2 text-sm">
                    <div>
                      <p className="font-bold text-[#10283f]">{a.title}</p>
                      <p className="text-xs text-slate-500">{a.author_name || a.author || "Contributor"}</p>
                    </div>
                    <span className="font-mono text-xs text-[#087f83]">{a.ref_code || ""}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-white p-6 shadow space-y-2">
                <h3 className="text-lg font-bold text-[#10283f]">Contributors & Editorial Credits</h3>
                <p className="text-sm font-semibold text-[#087f83]">
                  Editor-in-Chief: {selected.snapshot?.issue?.chief_name || "Udaykumar K Rakibe"}
                </p>
                {getArticleItems(selected).map((a, i) => (
                  <div key={i} className="border-b border-slate-100 py-2 text-sm">
                    {a.author_name || a.author || "Contributor"}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
