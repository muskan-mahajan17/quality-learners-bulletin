
const iconPaths = {
  check: "m5 12 4 4L19 6",
  library: "M4 4h4v16H4zm6 0h4v16h-4zm6 2 4-1 3 14-4 1z",
  doc: "M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l4 2",
  archive: "M3 4h18v4H3zm2 4v12h14V8m-10 4h6",
  layout: "M3 4h18v16H3zm0 5h18m-7 0v11",
  calendar: "M3 6h18v15H3zm4-3v6m10-6v6M3 11h18m-13 5h2m4 0h2",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={iconPaths[name] || iconPaths.doc} />
    </svg>
  );
}

/* Reader Dashboard */
export function ReaderDashboard({ onNavigate }) {
  return (
    <div className="space-y-6 pb-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
            Quality Learners™ Bulletin Studio
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#10283f]">
            Executive Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Your reading space for published learning and quality insights.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("Published Editions")}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#087f83] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#066b70]"
        >
          <Icon name="archive" className="h-4 w-4" />
          Browse editions
        </button>
      </section>

      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#10283f] to-[#145b65] text-white shadow-lg">
        <div className="absolute inset-y-0 right-0 w-1/3 bg-white/[0.035]" />

        <div className="relative z-10 max-w-3xl p-8 max-sm:p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#aee5d5]">
            Quality Learners™
          </p>

          <h2 className="max-w-[620px] text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Explore the bulletin archive
          </h2>

          <p className="mb-6 mt-4 max-w-lg text-sm leading-6 text-[#cee0ea]">
            Advancing Pharmaceutical Excellence Through Shared Learning.
          </p>

          <button
            type="button"
            onClick={() => onNavigate("Published Editions")}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/20 bg-[#aee5d5] px-5 py-2.5 text-sm font-semibold text-[#113a42] shadow-lg transition hover:-translate-y-0.5 hover:bg-white"
          >
            <Icon name="archive" className="h-4 w-4" />
            Browse published editions
          </button>
        </div>
      </section>
    </div>
  );
}

const metrics = [
  {
    title: "Total bulletins",
    value: 4,
    icon: "library",
    label: "Bulletin collection",
  },
  {
    title: "Articles submitted",
    value: 7,
    icon: "doc",
    label: "Total submissions",
  },
  {
    title: "Pending reviews",
    value: 4,
    icon: "clock",
    label: "Awaiting review",
  },
  {
    title: "Accepted articles",
    value: 6,
    icon: "check",
    label: "Successfully accepted",
  },
];

const articles = [
  {
    title: "Building a Culture of Continuous Quality Improvement · Copy",
    id: "ART-008",
    bulletin: "BLQ-006",
    status: "Awaiting Editor-in-Chief Decision",
  },
  {
    title: "Building a Culture of Continuous Quality Improvement",
    id: "ART-007",
    bulletin: "BLQ-006",
    status: "Revision Requested",
  },
  {
    title: "okkkkkkkkk",
    id: "ART-006",
    bulletin: "BLQ-005",
    status: "Submitted",
  },
  {
    title: "Designing clear quality handoffs",
    id: "ART-001",
    bulletin: "BLQ-005",
    status: "Draft",
  },
  {
    title: "Making editorial checklists work",
    id: "ART-002",
    bulletin: "BLQ-005",
    status: "Submitted",
  },
];

const pipeline = [
  { title: "Active issues", value: 3 },
  { title: "In screening", value: 2 },
  { title: "Fact checking", value: 0 },
  { title: "Chief decision", value: 2 },
  { title: "Published articles", value: 5 },
];

const statusStyles = {
  "Awaiting Editor-in-Chief Decision":
    "bg-violet-50 text-violet-700 ring-violet-200",
  "Revision Requested":
    "bg-amber-50 text-amber-700 ring-amber-200",
  Submitted:
    "bg-blue-50 text-blue-700 ring-blue-200",
  Draft:
    "bg-slate-100 text-slate-600 ring-slate-200",
};

function Dashboard({ onNavigate, role }) {
  const editorialRoles = [
    "section",
    "tech",
    "fact",
    "chief",
    "design",
    "approver",
  ];

  if (role === "reader") {
    return <ReaderDashboard onNavigate={onNavigate} />;
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Dashboard Heading */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
            Workspace overview
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#10283f]">
            Executive Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Advancing Pharmaceutical Excellence Through Shared Learning
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          {(role === "admin" || role === "coord") && (
            <button
              type="button"
              onClick={() => onNavigate("Bulletin Management")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#087f83] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#066b70]"
            >
              <Icon name="library" className="h-4 w-4" />
              New bulletin
            </button>
          )}

          {role === "author" && (
            <button
              type="button"
              onClick={() => onNavigate("Article Submissions")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#087f83] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#066b70]"
            >
              <Icon name="doc" className="h-4 w-4" />
              Write an article
            </button>
          )}

          {editorialRoles.includes(role) && (
            <button
              type="button"
              onClick={() => onNavigate("Editorial Review Desk")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#087f83] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#066b70]"
            >
              <Icon name="check" className="h-4 w-4" />
              Open editorial desk
            </button>
          )}

        </div>
      </section>

      {/* Current Bulletin Banner */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#10283f] to-[#145b65] text-white shadow-[0_16px_38px_-22px_rgba(16,40,63,0.5)] ring-1 ring-white/10">
        <div className="absolute inset-y-0 right-0 w-1/3 bg-white/[0.035]" />

        <div className="relative z-10 max-w-4xl p-7 max-sm:p-5">

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-teal-200/30 bg-teal-200/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#aee5d5]">
              BLQ-006
            </span>

            <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Open for Submissions
            </span>
          </div>

          <h2 className="max-w-[680px] text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Quality Improvement &amp; Regulatory Updates
          </h2>

          <p className="mb-5 mt-3 text-sm text-[#cee0ea]">
            Quality Learners Bulletin – December 2026
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate("Bulletin Studio")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#aee5d5] px-5 py-2.5 text-sm font-semibold text-[#113a42] shadow-lg transition hover:-translate-y-0.5 hover:bg-white"
            >
              <Icon name="layout" className="h-4 w-4" />
              Open bulletin studio
            </button>

            <button
              type="button"
              onClick={() => onNavigate("Published Editions")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
            >
              <Icon name="archive" className="h-4 w-4" />
              View published editions
            </button>
          </div>
        </div>
      </section>

      {/* Dashboard Metrics */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((item, index) => (
          <div
            key={item.title}
            className="group relative overflow-hidden rounded-2xl border border-[#e0e7ef] bg-white p-5 shadow-[0_3px_14px_rgba(16,40,63,0.045)] transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl"
          >
            <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full bg-[#eaf6f3] transition group-hover:scale-125" />

            <div className="relative flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf6f3] text-[#087f83]">
                <Icon name={item.icon} className="h-5 w-5" />
              </div>

              <span className="text-xs font-bold tracking-widest text-slate-300">
                0{index + 1}
              </span>
            </div>

            <strong className="relative mt-5 block text-4xl font-bold tracking-tight text-[#10283f] tabular-nums">
              {item.value}
            </strong>

            <p className="relative mt-2 text-sm font-semibold text-[#34495c]">
              {item.title}
            </p>

            <p className="relative mt-1 text-xs text-slate-400">
              {item.label}
            </p>
          </div>
        ))}
      </section>

      {/* Activity + Pipeline */}
      <section className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.65fr_1fr]">

        {/* Recent Editorial Activity */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-[#e0e7ef] bg-white shadow-[0_3px_14px_rgba(16,40,63,0.045)]">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e0e7ef] px-5 py-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#087f83]">
                Activity overview
              </p>

              <h2 className="mt-1 text-lg font-bold text-[#10283f]">
                Recent editorial activity
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("Article Submissions")}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#087f83] transition hover:bg-[#eaf6f3]"
            >
              View articles →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[590px] border-collapse text-left text-sm">
              <thead className="bg-[#f3f6fa] text-slate-500">
                <tr>
                  <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider">
                    Article details
                  </th>

                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider">
                    Bulletin
                  </th>

                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider">
                    Current status
                  </th>
                </tr>
              </thead>

              <tbody>
                {articles.map((article) => (
                  <tr
                    key={article.id}
                    className="border-t border-[#e0e7ef] transition hover:bg-[#eaf6f3]/50"
                  >
                    <td className="max-w-[300px] px-5 py-4">
                      <p className="line-clamp-2 font-semibold leading-5 text-[#24384a]">
                        {article.title}
                      </p>

                      <p className="mt-1.5 font-mono text-xs text-slate-400">
                        {article.id}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-md bg-[#f3f6fa] px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-600">
                        {article.bulletin}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-inset ${
                          statusStyles[article.status] ||
                          "bg-slate-100 text-slate-600 ring-slate-200"
                        }`}
                      >
                        {article.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#e0e7ef] bg-[#f8fafc] px-5 py-3">
            <p className="text-xs text-slate-400">
              Showing {articles.length} recent article records
            </p>
          </div>
        </div>

        {/* Right Side Cards */}
        <div className="grid min-w-0 gap-4">

          {/* Editorial Pipeline */}
          <div className="rounded-2xl border border-[#e0e7ef] bg-white p-5 shadow-[0_3px_14px_rgba(16,40,63,0.045)]">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#087f83]">
                  Workflow status
                </p>

                <h2 className="mt-1 text-lg font-bold text-[#10283f]">
                  Editorial pipeline
                </h2>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf6f3] text-[#087f83]">
                <Icon name="check" className="h-5 w-5" />
              </div>
            </div>

            <div className="grid gap-4">
              {pipeline.map((item) => (
                <div key={item.title}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-slate-600">
                      {item.title}
                    </span>

                    <strong className="text-sm font-bold tabular-nums text-[#10283f]">
                      {item.value}
                    </strong>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#edf1f5]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#087f83] to-[#aee5d5] transition-all duration-700"
                      style={{
                        width: `${(item.value / 5) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="rounded-2xl border border-[#e0e7ef] bg-white p-5 shadow-[0_3px_14px_rgba(16,40,63,0.045)]">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#087f83]">
                  Important dates
                </p>

                <h2 className="mt-1 text-lg font-bold text-[#10283f]">
                  Upcoming issue deadlines
                </h2>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf6f3] text-[#087f83]">
                <Icon name="calendar" className="h-5 w-5" />
              </div>
            </div>

            <div className="space-y-1">

              <div className="flex items-center justify-between gap-3 rounded-xl p-3 transition hover:bg-[#f3f6fa]">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                    <span className="text-[10px] font-bold uppercase">Nov</span>
                    <span className="text-sm font-bold">30</span>
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#10283f]">
                      Quality Management
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Issue deadline
                    </p>
                  </div>
                </div>

                <span className="whitespace-nowrap text-xs font-semibold text-slate-500">
                  30 Nov 2026
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl p-3 transition hover:bg-[#f3f6fa]">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-[#eaf6f3] text-[#087f83]">
                    <span className="text-[10px] font-bold uppercase">Dec</span>
                    <span className="text-sm font-bold">06</span>
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#10283f]">
                      BLQ-005
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Quality in everyday practice
                    </p>
                  </div>
                </div>

                <span className="whitespace-nowrap text-xs font-semibold text-slate-500">
                  06 Dec 2026
                </span>
              </div>

            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
