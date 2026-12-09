import { useEffect, useState } from "react";
import { getAnalytics, getBulletins } from "../services/api";
import Select from "../components/Select";

function BarCard({ title, data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-bold text-[#10283f]">{title}</h2>
      {data.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-400">No records for this filter.</p>
      ) : (
        <div className="space-y-3">
          {data.slice(0, 10).map((d) => (
            <div key={d.name} className="grid grid-cols-[150px_1fr_32px] items-center gap-3 text-xs">
              <span className="truncate font-medium text-slate-600">{d.name}</span>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-[#087f83]" style={{ width: `${Math.round((d.value / max) * 100)}%` }} />
              </div>
              <span className="text-right font-bold text-[#10283f]">{d.value}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AnalyticsReports() {
  const [bulletins, setBulletins] = useState([]);
  const [selectedBulletin, setSelectedBulletin] = useState("");
  const [analytics, setAnalytics] = useState(null);

  const loadData = async (bid = selectedBulletin) => {
    try {
      const res = await getAnalytics(bid);
      setAnalytics(res.analytics);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    getBulletins().then((res) => setBulletins(res.bulletins || [])).catch(() => {});
    loadData("");
  }, []);

  const exportCsv = () => {
    if (!analytics) return;
    const rows = [
      ["Metric", "Value"],
      ["Submitted", analytics.totals.submitted],
      ["Accepted", analytics.totals.accepted],
      ["Open Reviews", analytics.totals.openReviews],
      ["Published Issues", analytics.totals.publishedIssues],
      ...analytics.byCategory.map((c) => [`Category: ${c.name}`, c.value]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "quality-learners-analytics.csv";
    a.click();
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Editorial Performance Metrics
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Analytics & Reports</h1>
        </div>
        <div className="flex gap-2">
          <Select
            value={selectedBulletin}
            onChange={(e) => {
              setSelectedBulletin(e.target.value);
              loadData(e.target.value);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          >
            <option value="">All issues</option>
            {bulletins.map((b) => (
              <option key={b.id} value={b.id}>{b.ref_code} · {b.theme}</option>
            ))}
          </Select>
          <button type="button" onClick={exportCsv} className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-bold text-white">
            Export CSV Report
          </button>
        </div>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["Submitted", analytics.totals.submitted],
              ["Accepted", analytics.totals.accepted],
              ["Open reviews", analytics.totals.openReviews],
              ["Published issues", analytics.totals.publishedIssues],
            ].map(([label, val]) => (
              <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 text-3xl font-extrabold text-[#10283f]">{val}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <BarCard title="Submissions by Month" data={analytics.byMonth} />
            <BarCard title="Editorial Decisions" data={analytics.decisions} />
            <BarCard title="Contributions by Category" data={analytics.byCategory} />
            <BarCard title="Contributions by Author" data={analytics.byAuthor} />
            <BarCard title="Publication Progress" data={analytics.publicationProgress} />
            <BarCard title="Regulatory Cases by Theme" data={analytics.regulatoryByTheme} />
          </div>
        </>
      )}
    </div>
  );
}
