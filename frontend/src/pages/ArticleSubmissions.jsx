import { useMemo, useState } from "react";

const issueOptions = [
  "BLQ-006",
  "ok",
  "BLQ-004",
  "BLQ-005",
];

const statusOptions = [
  "Draft",
  "Submitted",
  "Under Editorial Screening",
  "Under Technical Review",
  "Under Fact Checking",
  "Awaiting Editor-in-Chief Decision",
  "Revision Requested",
  "Resubmitted",
  "Accepted",
  "Rejected",
  "Deferred",
  "Assigned to Bulletin",
  "Published",
];

const categoryOptions = [
  "Featured Technical Article",
  "Member Contribution",
  "Industry Insight",
  "Scientific Review",
  "Case Study",
  "Regulatory Commentary",
  "Young Professional Corner",
  "Leadership Reflection",
  "Opinion Article",
];

const initialArticles = [
  {
    id: 1,
    title: "Building a Culture of Continuous Quality Improvement · Copy",
    ref: "ART-008",
    author: "Logged-in contributor ka actual name",
    bulletin: "BLQ-006",
    status: "Awaiting Editor-in-Chief Decision",
    revision: 1,
    category: "Featured Technical Article",
  },
  {
    id: 2,
    title: "Building a Culture of Continuous Quality Improvement",
    ref: "ART-007",
    author: "Logged-in contributor ka actual name",
    bulletin: "BLQ-006",
    status: "Revision Requested",
    revision: 2,
    category: "Featured Technical Article",
  },
  {
    id: 3,
    title: "okkkkkkkkk",
    ref: "ART-006",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Submitted",
    revision: 1,
    category: "Member Contribution",
  },
  {
    id: 4,
    title: "Designing clear quality handoffs",
    ref: "ART-001",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Draft",
    revision: 0,
    category: "Featured Technical Article",
    sample: true,
  },
  {
    id: 5,
    title: "Making editorial checklists work",
    ref: "ART-002",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Submitted",
    revision: 1,
    category: "Member Contribution",
    sample: true,
  },
  {
    id: 6,
    title: "A practical approach to learning reviews",
    ref: "ART-003",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Revision Requested",
    revision: 1,
    category: "Industry Insight",
    sample: true,
  },
  {
    id: 7,
    title: "Documenting assumptions in a case review",
    ref: "ART-004",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Awaiting Editor-in-Chief Decision",
    revision: 1,
    category: "Case Study",
    sample: true,
  },
  {
    id: 8,
    title: "Building a reusable learning template",
    ref: "ART-005",
    author: "Demo Contributor",
    bulletin: "BLQ-005",
    status: "Accepted",
    revision: 1,
    category: "Scientific Review",
    sample: true,
  },
  {
    id: 9,
    title: "Osmolality: Principles, Measurement and Troubleshooting",
    ref: "BLQ004-ART-1",
    author: "Pankaj Kumar Srivastava",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Featured Technical Article",
  },
  {
    id: 10,
    title: "Digital Quality Systems and Data Integrity",
    ref: "BLQ004-ART-2",
    author: "Rajendra N. Dadhich",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Industry Insight",
  },
  {
    id: 11,
    title: "Resilient pharmaceutical supply chains that bend without breaking",
    ref: "BLQ004-ART-3",
    author: "Dr Sanjit Singh Lamba",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Scientific Review",
  },
  {
    id: 12,
    title: "Can We Treat Medicines Like Commodity Products?",
    ref: "BLQ004-ART-4",
    author: "Dr Ashok Omray",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Opinion Article",
  },
  {
    id: 13,
    title: "The Human Side of GMP",
    ref: "BLQ004-ART-5",
    author: "Hari Vayas Bansal",
    bulletin: "BLQ-004",
    status: "Published",
    revision: 1,
    category: "Member Contribution",
  },
];

const inputClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#087f83] focus:ring-4 focus:ring-teal-50";

function getStatusStyle(status) {
  switch (status) {
    case "Draft":
      return "bg-slate-100 text-slate-600";

    case "Submitted":
    case "Resubmitted":
      return "bg-sky-50 text-sky-700";

    case "Revision Requested":
    case "Deferred":
      return "bg-amber-50 text-amber-700";

    case "Accepted":
    case "Published":
      return "bg-emerald-50 text-emerald-700";

    case "Rejected":
      return "bg-rose-50 text-rose-700";

    case "Awaiting Editor-in-Chief Decision":
      return "bg-violet-50 text-violet-700";

    default:
      return "bg-teal-50 text-teal-700";
  }
}

function ArticleSubmissions({ role }) {
  const [articles] = useState(initialArticles);

  const [search, setSearch] = useState("");
  const [issueFilter, setIssueFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const showNewArticleButton =
    role === "admin" || role === "author";

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = articles.filter((article) => {
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.author.toLowerCase().includes(query) ||
        article.ref.toLowerCase().includes(query);

      const matchesIssue =
        !issueFilter || article.bulletin === issueFilter;

      const matchesStatus =
        !statusFilter || article.status === statusFilter;

      const matchesCategory =
        !categoryFilter || article.category === categoryFilter;

      return (
        matchesSearch &&
        matchesIssue &&
        matchesStatus &&
        matchesCategory
      );
    });

    if (sortOrder === "oldest") {
      result = [...result].reverse();
    }

    return result;
  }, [
    articles,
    search,
    issueFilter,
    statusFilter,
    categoryFilter,
    sortOrder,
  ]);

  return (
    <div className="space-y-7 pb-10">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#10283f]">
            Article Submissions
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Write articles and submit them for review.
          </p>
        </div>

        {/* New Article Button */}
        {showNewArticleButton && (
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#087f83] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#06696d] focus:outline-none focus:ring-4 focus:ring-teal-100"
          >
            <span className="text-lg leading-none">+</span>
            New Article
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col items-stretch gap-3 xl:flex-row xl:items-center">

        {/* Search */}
        <div className="relative min-w-0 flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
            ⌕
          </span>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, author or reference..."
            className={`${inputClass} w-full pl-11`}
          />
        </div>

        {/* Bulletin Filter */}
        <select
          value={issueFilter}
          onChange={(e) => setIssueFilter(e.target.value)}
          className={`${inputClass} w-full xl:w-[230px]`}
        >
          <option value="">All issues</option>

          <option value="BLQ-006">
            BLQ-006 · Quality Improvement & Regulatory Updates
          </option>

          <option value="ok">
            ok · Quality Management
          </option>

          <option value="BLQ-004">
            BLQ-004 · From Capability to Culture
          </option>

          <option value="BLQ-005">
            BLQ-005 · Quality in everyday practice
          </option>
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputClass} w-full xl:w-[205px]`}
        >
          <option value="">All statuses</option>

          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={`${inputClass} w-full xl:w-[205px]`}
        >
          <option value="">All categories</option>

          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className={`${inputClass} w-full xl:w-[145px]`}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {/* Articles Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">

            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Article
                </th>

                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Author
                </th>

                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Bulletin
                </th>

                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Status
                </th>

                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Revision
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredArticles.map((article) => (
                <tr
                  key={article.id}
                  className="transition-colors hover:bg-teal-50/30"
                >
                  {/* Article */}
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-semibold leading-6 text-[#10283f]">
                        {article.title}
                      </span>

                      <span className="text-xs font-medium text-slate-400">
                        {article.ref}
                      </span>

                      {article.sample && (
                        <span className="w-fit rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold tracking-wide text-amber-700">
                          SAMPLE DATA
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Author */}
                  <td className="px-6 py-5 text-sm text-slate-600">
                    {article.author}
                  </td>

                  {/* Bulletin */}
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium text-slate-600">
                      {article.bulletin}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                        article.status
                      )}`}
                    >
                      {article.status}
                    </span>
                  </td>

                  {/* Revision */}
                  <td className="px-6 py-5 text-sm font-semibold text-slate-600">
                    {article.revision}
                  </td>
                </tr>
              ))}

              {filteredArticles.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-14 text-center text-sm text-slate-400"
                  >
                    No articles found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-6 py-4">
          <p className="text-xs text-slate-500">
            Showing {filteredArticles.length} of {articles.length} articles
          </p>
        </div>
      </div>
    </div>
  );
}

export default ArticleSubmissions;
