import { useEffect, useState } from "react";
import { getBulletins, getDashboardStats } from "../services/api";
import { hasRole } from "../utils/rbac";

const statusBadge = (s) => {
  if (/accepted|published|approved/i.test(s)) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (/revision|pending|awaiting/i.test(s)) return "bg-amber-50 text-amber-800 border-amber-200";
  if (/reject/i.test(s)) return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-sky-50 text-sky-700 border-sky-200";
};

export function ReaderDashboard({ onNavigate, user }) {
  return (
    <div className="space-y-6 pb-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Quality Learners™ Bulletin Studio
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#10283f]">
            Welcome, {user?.fullName || "Reader"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Your reading space for published learning and quality insights.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("Published Editions")}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#087f83] px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#066b70]"
        >
          Browse Published Editions
        </button>
      </section>

      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#10283f] to-[#145b65] p-8 text-white shadow-lg">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#aee5d5]">
          Quality Learners™ · Reader Access
        </p>
        <h2 className="max-w-[620px] text-3xl font-bold leading-tight sm:text-4xl">
          Explore the bulletin archive
        </h2>
        <p className="mb-6 mt-3 max-w-lg text-sm leading-6 text-[#cee0ea]">
          Advancing Pharmaceutical Excellence Through Shared Learning. Read published bulletins, search articles, inspect contributor credits, and save A4 PDFs.
        </p>
        <button
          type="button"
          onClick={() => onNavigate("Published Editions")}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#aee5d5] px-5 py-2.5 text-sm font-bold text-[#113a42] shadow-lg hover:bg-white"
        >
          Open Published Editions →
        </button>
      </section>
    </div>
  );
}

export default function Dashboard({ onNavigate, role, user }) {
  const [stats, setStats] = useState(null);
  const [activeBulletin, setActiveBulletin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardStats(), getBulletins()])
      .then(([sRes, bRes]) => {
        setStats(sRes.dashboard);
        const list = bRes.bulletins || [];
        const current = list.find((b) => !["Published", "Archived"].includes(b.status)) || list[0];
        setActiveBulletin(current || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const canCreateBulletin = hasRole(role, "Editorial Coordinator");
  const canSubmitArticle = hasRole(role, "Contributor / Author");
  const canOpenStudio = hasRole(role, "Editorial Coordinator", "Graphics & Design Editor");

  const metrics = [
    { title: "Total bulletins", value: stats?.totalBulletins ?? 0, sub: `${stats?.activeBulletins ?? 0} active issues` },
    { title: "Articles submitted", value: stats?.submittedArticles ?? 0, sub: `${stats?.totalArticles ?? 0} total records` },
    { title: "Pending reviews", value: stats?.pendingReviews ?? 0, sub: "In editorial pipeline" },
    { title: "Accepted articles", value: stats?.acceptedArticles ?? 0, sub: `${stats?.publishedEditions ?? 0} published editions` },
  ];

  const pipelineRows = [
    ["Active issues", stats?.pipeline?.activeIssues ?? 0],
    ["In screening", stats?.pipeline?.inScreening ?? 0],
    ["Technical review", stats?.pipeline?.inTechReview ?? 0],
    ["Fact checking", stats?.pipeline?.factChecking ?? 0],
    ["Chief decision", stats?.pipeline?.chiefDecision ?? 0],
    ["Published articles", stats?.pipeline?.publishedArticles ?? 0],
  ];
  const maxPipe = Math.max(1, ...pipelineRows.map(([, v]) => v));

  return (
    <div className="space-y-6 pb-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Signed in as {user?.fullName || user?.username} · {role}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#10283f]">
            Executive Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Advancing Pharmaceutical Excellence Through Shared Learning
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!canSubmitArticle}
            title={canSubmitArticle ? "Draft or submit an article" : "Only Contributor / Author can submit articles"}
            onClick={() => onNavigate("Article Submissions")}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#10283f] shadow-sm hover:border-[#087f83] disabled:cursor-not-allowed disabled:opacity-45"
          >
            + Submit Article
          </button>
          <button
            type="button"
            disabled={!canCreateBulletin}
            title={canCreateBulletin ? "Create or manage bulletins" : "Only Editorial Coordinator can create bulletins"}
            onClick={() => onNavigate("Bulletin Management")}
            className="rounded-xl bg-[#087f83] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#06686b] disabled:cursor-not-allowed disabled:opacity-45"
          >
            + New Bulletin
          </button>
        </div>
      </section>

      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#10283f] via-[#124559] to-[#145b65] p-8 text-white shadow-lg">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#aee5d5]">
          {activeBulletin ? `${activeBulletin.ref_code || "ISSUE"} · ${activeBulletin.status}` : "QUALITY LEARNERS™ STUDIO"}
        </p>
        <h2 className="max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
          {activeBulletin?.theme || "Quality in everyday practice"}
        </h2>
        <p className="mt-3 max-w-xl text-sm text-[#cee0ea]">
          {activeBulletin?.bulletin_title || "Centralized editorial workflow, e-signature approvals, and MySQL-backed publication studio."}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {canOpenStudio && (
            <button
              type="button"
              onClick={() => onNavigate("Bulletin Studio")}
              className="rounded-xl bg-[#aee5d5] px-5 py-2.5 text-sm font-bold text-[#10283f] hover:bg-white"
            >
              Open Bulletin Studio
            </button>
          )}
          {hasRole(role, "Editorial Coordinator", "Section Editor", "Technical Reviewer", "Fact Checker") && (
            <button
              type="button"
              onClick={() => onNavigate("Editorial Review Desk")}
              className="rounded-xl bg-[#aee5d5] px-5 py-2.5 text-sm font-bold text-[#10283f] hover:bg-white"
            >
              Open Review Desk
            </button>
          )}
          {hasRole(role, "Editor-in-Chief") && (
            <button
              type="button"
              onClick={() => onNavigate("Editor-in-Chief Approval")}
              className="rounded-xl bg-[#aee5d5] px-5 py-2.5 text-sm font-bold text-[#10283f] hover:bg-white"
            >
              Open Chief Approval Queue
            </button>
          )}
          {hasRole(role, "Final Publication Approver") && (
            <button
              type="button"
              onClick={() => onNavigate("Final Bulletin Approval")}
              className="rounded-xl bg-[#aee5d5] px-5 py-2.5 text-sm font-bold text-[#10283f] hover:bg-white"
            >
              Open Final Approval
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate("Published Editions")}
            className="rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
          >
            View Published Editions
          </button>
        </div>
      </section>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{m.title}</p>
            <p className="mt-2 text-3xl font-extrabold text-[#10283f]">
              {loading ? "…" : m.value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Activity + Pipeline + Deadlines */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#10283f]">Recent Editorial Activity</h2>
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  hasRole(role, "Contributor / Author")
                    ? "My Articles"
                    : hasRole(role, "Editor-in-Chief")
                    ? "Editor-in-Chief Approval"
                    : "Editorial Review Desk"
                )
              }
              className="text-xs font-bold text-[#087f83] hover:underline"
            >
              View queue →
            </button>
          </div>

          {stats?.recentArticles?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Article</th>
                    <th className="px-4 py-3">Bulletin</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentArticles.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#10283f]">{a.title}</p>
                        <p className="font-mono text-xs text-slate-400">
                          {a.ref_code || `ART-${a.id}`} · {a.author_name || "Author"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-600">
                        {a.bulletin_ref || "Unlinked"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadge(a.status)}`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-400">
              No article activity recorded yet.
            </p>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-[#10283f]">Editorial Pipeline</h2>
            <div className="space-y-3">
              {pipelineRows.map(([label, val]) => (
                <div key={label} className="grid grid-cols-[120px_1fr_28px] items-center gap-3 text-xs">
                  <span className="font-medium text-slate-600">{label}</span>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#087f83]"
                      style={{ width: `${Math.round((val / maxPipe) * 100)}%` }}
                    />
                  </div>
                  <span className="text-right font-bold text-[#10283f]">{val}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-bold text-[#10283f]">Upcoming Issue Deadlines</h2>
            {stats?.upcomingDeadlines?.length ? (
              <div className="space-y-3">
                {stats.upcomingDeadlines.map((b) => (
                  <div key={b.id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0">
                    <div>
                      <p className="text-sm font-bold text-[#087f83]">{b.ref_code || `BLQ-${b.id}`}</p>
                      <p className="text-xs text-slate-500">{b.theme}</p>
                    </div>
                    <span className="text-xs font-bold text-[#10283f]">
                      {b.submission_deadline ? String(b.submission_deadline).slice(0, 10) : "TBD"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No upcoming deadlines.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
