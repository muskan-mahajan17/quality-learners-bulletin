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

function BookArtwork() {
  return (
    <svg
      viewBox="0 0 480 245"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute right-0 top-0 h-full w-[49%]"
      aria-hidden="true"
    >
      <path fill="#154957" d="M205 0h275v245H62z" />
      <circle cx="341" cy="115" r="105" fill="none" stroke="#8de0cb" opacity=".36" />
      <circle cx="341" cy="115" r="130" fill="none" stroke="#7baebc" opacity=".35" />
      <circle cx="341" cy="115" r="154" fill="none" stroke="#7baebc" opacity=".24" />

      <g transform="translate(271 32) rotate(10 57 84)">
        <rect x="7" y="6" width="124" height="169" rx="4" fill="#07283c" />
        <rect width="124" height="169" rx="4" fill="#e9f4f2" />
        <path d="M0 0h7v169H0z" fill="#95bdb9" />
        <path d="M17 19h88M17 25h49M17 146h89M17 152h57" stroke="#70999c" />
        <path d="M18 43h88v87H18z" fill="#13374b" />
        <circle cx="62" cy="87" r="31" fill="none" stroke="#5dac9e" />
        <circle cx="62" cy="87" r="22" fill="none" stroke="#5dac9e" />
        <path d="m31 99 31-33 30 33-30-9z" fill="none" stroke="#d8b270" strokeWidth="1.5" />
        <path d="M62 55v64M28 87h68" stroke="#77b8b3" opacity=".5" />
        <path d="M18 136h28" stroke="#a07138" strokeWidth="2" />
      </g>

      <circle cx="220" cy="62" r="4" fill="#d9ae71" />
      <circle cx="425" cy="172" r="4" fill="#91dcc8" />
      <path d="M191 211h36m-18-18v36m218-184h27m-14-13v26" stroke="#83bcb5" opacity=".65" />
    </svg>
  );
}

const metrics = [
  { title: "Total bulletins", value: 4, icon: "library", label: "Bulletin collection" },
  { title: "Articles submitted", value: 7, icon: "doc", label: "Total submissions" },
  { title: "Pending reviews", value: 4, icon: "clock", label: "Awaiting review" },
  { title: "Accepted articles", value: 6, icon: "check", label: "Successfully accepted" },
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
  "Awaiting Editor-in-Chief Decision": "bg-violet-50 text-violet-700 ring-violet-200",
  "Revision Requested": "bg-amber-50 text-amber-700 ring-amber-200",
  Submitted: "bg-blue-50 text-blue-700 ring-blue-200",
  Draft: "bg-slate-100 text-slate-600 ring-slate-200",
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

  // Reader Dashboard
  if (role === "reader") {
    return (
      <div className="space-y-7 pb-8">
        {/* Dashboard Heading */}
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[clamp(1.6rem,3vw,2.15rem)] font-bold tracking-tight text-[#10283f]">
              Executive Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track issue readiness, submissions and deadlines.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("Published Editions")}
            className="flex min-h-10 items-center gap-2 rounded-xl border border-teal-700 bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-800 hover:shadow-lg"
          >
            <Icon name="archive" className="h-4 w-4" />
            Browse editions
          </button>
        </section>

        {/* Reader Archive Banner */}
        <section className="relative isolate flex min-h-[300px] items-center overflow-hidden rounded-[24px] bg-gradient-to-br from-[#10283f] via-[#123f50] to-[#087f83] text-white shadow-[0_20px_50px_-20px_rgba(16,40,63,0.45)] ring-1 ring-white/10">
          <BookArtwork />

          <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -left-8 -top-12 h-48 w-48 rounded-full border border-white/10" />

          <div className="relative z-10 max-w-[65%] p-8 max-sm:max-w-[88%] max-sm:p-5">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#aee5d5]">
              QUALITY LEARNERS™
            </p>

            <h2 className="max-w-[580px] font-serif text-[clamp(2rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white drop-shadow-sm">
              Explore the bulletin archive
            </h2>

            <p className="mb-6 mt-4 text-sm leading-6 text-[#cee0ea]">
              Advancing Pharmaceutical Excellence Through Shared Learning
            </p>

            <button
              type="button"
              onClick={() => onNavigate("Published Editions")}
              className="flex min-h-10 items-center gap-2 rounded-xl border border-white/20 bg-[#aee5d5] px-5 py-2.5 text-sm font-semibold text-[#113a42] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-xl"
            >
              <Icon name="archive" className="h-4 w-4" />
              Browse published editions
            </button>
          </div>
        </section>
      </div>
    );
  }

  // Existing Dashboard for all other roles
  return (
    <div className="space-y-7 pb-8">

      {/* Dashboard Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
            Workspace overview
          </p>
          <h1 className="text-[clamp(1.6rem,3vw,2.15rem)] font-bold tracking-tight text-[#10283f]">
            Executive Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Advancing Pharmaceutical Excellence Through Shared Learning
          </p>
        </div>

        {/* Role-wise Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {(role === "admin" || role === "coord") && (
            <button
              onClick={() => onNavigate("Bulletin Management")}
              className="flex min-h-10 items-center gap-2 rounded-xl border border-teal-700 bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-800 hover:shadow-lg"
            >
              <Icon name="library" className="h-4 w-4" />
              New bulletin
            </button>
          )}

          {role === "author" && (
            <button
              onClick={() => onNavigate("Article Submissions")}
              className="flex min-h-10 items-center gap-2 rounded-xl border border-teal-700 bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-800 hover:shadow-lg"
            >
              <Icon name="doc" className="h-4 w-4" />
              Write an article
            </button>
          )}

          {editorialRoles.includes(role) && (
            <button
              onClick={() => onNavigate("Editorial Review Desk")}
              className="flex min-h-10 items-center gap-2 rounded-xl border border-teal-700 bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-800 hover:shadow-lg"
            >
              <Icon name="check" className="h-4 w-4" />
              Open editorial desk
            </button>
          )}
        </div>
      </section>

      {/* Bulletin Banner */}
      <section className="relative isolate flex min-h-[245px] items-center overflow-hidden rounded-[24px] bg-gradient-to-br from-[#10283f] via-[#123f50] to-[#087f83] text-white shadow-[0_20px_50px_-20px_rgba(16,40,63,0.45)] ring-1 ring-white/10">
        <BookArtwork />

        <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -left-8 -top-12 h-48 w-48 rounded-full border border-white/10" />

        <div className="relative z-10 max-w-[70%] p-7 max-sm:max-w-[88%] max-sm:p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-teal-200/30 bg-teal-200/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#aee5d5]">
              BLQ-006
            </span>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.8)]" />
              Open for Submissions
            </span>
          </div>

          <h2 className="max-w-[580px] font-serif text-[clamp(2rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white drop-shadow-sm">
            Quality Improvement &amp; Regulatory Updates
          </h2>

          <p className="mb-5 mt-3 text-sm text-[#cee0ea]">
            Quality Learners Bulletin – December 2026
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate("Bulletin Studio")}
              className="flex min-h-10 items-center gap-2 rounded-xl border border-white/20 bg-[#aee5d5] px-5 py-2.5 text-sm font-semibold text-[#113a42] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-xl"
            >
              <Icon name="layout" className="h-4 w-4" />
              Open bulletin studio
            </button>

            <button
              onClick={() => onNavigate("Published Editions")}
              className="flex min-h-10 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white shadow-md backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/20 hover:shadow-lg"
            >
              <Icon name="archive" className="h-4 w-4" />
              View published editions
            </button>
          </div>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((item, index) => (
          <div
            key={item.title}
            className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-slate-200/60"
          >
            <div className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-teal-50/70 transition-transform duration-300 group-hover:scale-150" />

            <div className="relative flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-50 to-emerald-100 text-[#087f83] shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-md">
                <Icon name={item.icon} className="h-5 w-5" />
              </div>

              <span className="text-xs font-semibold text-slate-400">
                0{index + 1}
              </span>
            </div>

            <strong className="relative mt-5 block text-[2.15rem] font-bold leading-none tracking-tight text-[#10283f] tabular-nums transition-colors duration-300 group-hover:text-[#087f83]">
              {item.value}
            </strong>

            <p className="relative mt-3 text-sm font-semibold tracking-wide text-slate-600">
              {item.title}
            </p>

            <p className="relative mt-1 text-xs text-slate-400">
              {item.label}
            </p>
          </div>
        ))}
      </section>

      {/* Recent Activity and Right Panels */}
      <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.65fr_1fr]">

        {/* Recent Editorial Activity */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">
                Activity overview
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-[#10283f]">
                Recent editorial activity
              </h2>
            </div>

            <button
              onClick={() => onNavigate("Article Submissions")}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 hover:text-teal-900"
            >
              View articles →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[590px] border-collapse text-left text-sm">
              <thead className="bg-slate-50/80 text-slate-500">
                <tr>
                  <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider">
                    Article details
                  </th>
                  <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-wider">
                    Bulletin
                  </th>
                  <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-wider">
                    Current status
                  </th>
                </tr>
              </thead>

              <tbody>
                {articles.map((article) => (
                  <tr
                    key={article.id}
                    className="border-t border-slate-100 transition-colors duration-200 hover:bg-teal-50/40"
                  >
                    <td className="max-w-[300px] px-5 py-4 align-middle">
                      <p className="line-clamp-2 font-semibold leading-5 text-slate-800">
                        {article.title}
                      </p>
                      <p className="mt-1.5 font-mono text-xs text-slate-400">
                        {article.id}
                      </p>
                    </td>

                    <td className="px-4 py-4 align-middle">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-600">
                        {article.bulletin}
                      </span>
                    </td>

                    <td className="px-4 py-4 align-middle">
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

          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3">
            <p className="text-xs text-slate-400">
              Showing {articles.length} recent article records
            </p>
          </div>
        </div>

        {/* Right Side Panels */}
        <div className="grid min-w-0 gap-5">

          {/* Editorial Pipeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">
                  Workflow status
                </p>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-[#10283f]">
                  Editorial pipeline
                </h2>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon name="check" className="h-5 w-5" />
              </div>
            </div>

            <div className="grid gap-5">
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

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-400 transition-all duration-700"
                      style={{
                        width: `${(item.value / 5) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Issue Deadlines */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">
                  Important dates
                </p>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-[#10283f]">
                  Upcoming issue deadlines
                </h2>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon name="calendar" className="h-5 w-5" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-3 rounded-xl p-3 transition-colors hover:bg-slate-50">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-amber-50 text-amber-700">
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

              <div className="flex items-center justify-between gap-3 rounded-xl p-3 transition-colors hover:bg-slate-50">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-teal-50 text-teal-700">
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
