import { useState } from "react";

const initialInvitations = [
  {
    id: 1,
    ref: "CFA-006",
    theme: "Quality Improvement & Regulatory Updates",
    bulletin: "BLQ-006",
    deadline: "2026-11-30",
    responses: "3 / 5",
    status: "Open",
  },
  {
    id: 2,
    ref: "CFA-005",
    theme: "Quality in Everyday Practice",
    bulletin: "BLQ-005",
    deadline: "2026-12-06",
    responses: "2 / 4",
    status: "Open",
  },
  {
    id: 3,
    ref: "CFA-004",
    theme: "From Capability to Culture",
    bulletin: "BLQ-004",
    deadline: "2026-10-20",
    responses: "4 / 4",
    status: "Closed",
  },
];

const categories = [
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

const contributors = [
  "Demo Contributor",
  "Pankaj Kumar Srivastava",
  "Rajendra N. Dadhich",
  "Dr Sanjit Singh Lamba",
  "Dr Ashok Omray",
  "Hari Vayas Bansal",
  "Dr Subhash Pande",
  "Dr Govind Shankar Pande",
  "Mr Amit Guru",
  "Udaykumar K Rakibe",
];

const statusStyles = {
  Open: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Draft: "bg-amber-50 text-amber-700 ring-amber-200",
  Closed: "bg-slate-100 text-slate-600 ring-slate-200",
};

const emptyForm = {
  theme: "",
  bulletin: "BLQ-006",
  topics: "",
  guidelines: "",
  words: "",
  references: "",
  deadline: "",
  coordinator: "",
  categories: [],
  targets: [],
};

function formatDate(value) {
  if (!value) return "—";

  return new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function CallForArticles({ role }) {
  const [invitations, setInvitations] = useState(initialInvitations);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const closeForm = () => {
    setShowForm(false);
    setFormData({ ...emptyForm });
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.theme.trim() ||
      !formData.guidelines.trim() ||
      !formData.deadline ||
      !formData.coordinator.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (!formData.categories.length || !formData.targets.length) {
      alert(
        "Select at least one article category and one target contributor."
      );
      return;
    }

    const nextNumber =
      Math.max(
        0,
        ...invitations.map(
          (item) => Number(item.ref.split("-")[1]) || 0
        )
      ) + 1;

    const newInvitation = {
      id: Date.now(),
      ref: `CFA-${String(nextNumber).padStart(3, "0")}`,
      theme: formData.theme.trim(),
      bulletin: formData.bulletin,
      deadline: formData.deadline,
      responses: `0 / ${formData.targets.length}`,
      status: "Draft",
    };

    setInvitations((prev) => [newInvitation, ...prev]);
    setSearch("");
    setStatusFilter("All statuses");
    closeForm();
  };

  const filteredInvitations = invitations.filter((item) => {
    const matchesSearch =
      item.ref.toLowerCase().includes(search.toLowerCase()) ||
      item.theme.toLowerCase().includes(search.toLowerCase()) ||
      item.bulletin.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All statuses" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#087f83] focus:ring-4 focus:ring-teal-50";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#10283f]";

  const optionClass =
    "flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 transition hover:border-teal-300 hover:bg-teal-50/40";

  return (
    <div className="min-h-screen space-y-7 pb-10">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#10283f]">
            Call for Articles
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Prepare invitations and track contributor responses.
          </p>
        </div>

        {/* Create Invitation Button: Admin and Coordinator only */}
        {(role === "admin" || role === "coord") && (
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#087f83] to-[#0b9994] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/15 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            <span className="text-lg">+</span>
            Create invitation
          </button>
        )}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col justify-start gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            ⌕
          </span>

          <input
            type="text"
            placeholder="Search invitations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
        >
          <option>All statuses</option>
          <option>Draft</option>
          <option>Open</option>
          <option>Closed</option>
        </select>
      </div>

      {/* Invitation Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                {[
                  "Invitation",
                  "Bulletin",
                  "Deadline",
                  "Responses",
                  "Status",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredInvitations.map((item) => (
                <tr
                  key={item.id}
                  className="transition hover:bg-teal-50/30"
                >
                  <td className="px-6 py-5">
                    <div className="font-semibold text-[#10283f]">
                      {item.theme}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-400">
                      {item.ref}
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {item.bulletin}
                    </span>
                  </td>

                  <td className="px-6 py-5 text-sm text-slate-600">
                    {formatDate(item.deadline)}
                  </td>

                  <td className="px-6 py-5 text-sm font-semibold text-slate-700">
                    {item.responses}
                  </td>

                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredInvitations.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-sm text-slate-400"
                  >
                    No invitations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Invitation Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10283f]/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="relative flex shrink-0 items-center justify-between overflow-hidden bg-gradient-to-r from-[#10283f] to-[#087f83] px-7 py-6">
              <div className="pointer-events-none absolute -right-8 -top-16 h-44 w-44 rounded-full border-[22px] border-white/10" />
              <div className="pointer-events-none absolute right-36 -bottom-16 h-32 w-32 rounded-full bg-white/5" />

              <div className="relative">
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  Create invitation
                </h2>
                <p className="mt-1 text-sm text-teal-50/80">
                  Enter invitation details and publication requirements.
                </p>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
                className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 text-2xl text-white transition-all duration-300 hover:rotate-90 hover:bg-white/10"
              >
                ×
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="overflow-y-auto px-7 py-6"
            >
              <div className="space-y-6">

                <div>
                  <label className={labelClass}>
                    Linked bulletin <span className="text-red-500">*</span>
                  </label>

                  <select
                    required
                    value={formData.bulletin}
                    onChange={(e) =>
                      updateField("bulletin", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="BLQ-006">
                      BLQ-006 · Quality Improvement & Regulatory Updates
                    </option>
                    <option value="ok">
                      ok · Quality Management
                    </option>
                    <option value="BLQ-005">
                      BLQ-005 · Quality in everyday practice
                    </option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Invitation theme <span className="text-red-500">*</span>
                  </label>

                  <input
                    required
                    value={formData.theme}
                    onChange={(e) => updateField("theme", e.target.value)}
                    placeholder="Enter invitation theme"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Suggested topics</label>

                  <textarea
                    rows="3"
                    value={formData.topics}
                    onChange={(e) => updateField("topics", e.target.value)}
                    placeholder="Enter suggested topics..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Submission guidelines{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <textarea
                    required
                    rows="4"
                    value={formData.guidelines}
                    onChange={(e) =>
                      updateField("guidelines", e.target.value)
                    }
                    placeholder="Enter submission guidelines..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Word count requirements
                  </label>

                  <input
                    value={formData.words}
                    onChange={(e) => updateField("words", e.target.value)}
                    placeholder="e.g. 1000–1500 words"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Reference requirements
                  </label>

                  <input
                    value={formData.references}
                    onChange={(e) =>
                      updateField("references", e.target.value)
                    }
                    placeholder="Enter reference requirements"
                    className={inputClass}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Deadline <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="date"
                      required
                      value={formData.deadline}
                      onChange={(e) =>
                        updateField("deadline", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Coordinator <span className="text-red-500">*</span>
                    </label>

                    <input
                      required
                      value={formData.coordinator}
                      onChange={(e) =>
                        updateField("coordinator", e.target.value)
                      }
                      placeholder="Coordinator name"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Article Categories */}
                <div className="border-t border-slate-100 pt-6">
                  <label className={labelClass}>
                    Article categories{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {categories.map((category) => (
                      <label
                        key={category}
                        className={optionClass}
                      >
                        <input
                          type="checkbox"
                          checked={formData.categories.includes(category)}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...formData.categories, category]
                              : formData.categories.filter(
                                  (item) => item !== category
                                );

                            updateField("categories", next);
                          }}
                          className="h-4 w-4 shrink-0 accent-[#087f83]"
                        />
                        {category}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Target Contributors */}
                <div className="border-t border-slate-100 pt-6">
                  <label className={labelClass}>
                    Target contributors{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {contributors.map((contributor) => (
                      <label
                        key={contributor}
                        className={optionClass}
                      >
                        <input
                          type="checkbox"
                          checked={formData.targets.includes(contributor)}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...formData.targets, contributor]
                              : formData.targets.filter(
                                  (item) => item !== contributor
                                );

                            updateField("targets", next);
                          }}
                          className="h-4 w-4 shrink-0 accent-[#087f83]"
                        />
                        {contributor}
                      </label>
                    ))}
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#087f83] to-[#0b9994] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Create invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CallForArticles;
