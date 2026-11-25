import { useMemo, useState } from "react";

const issueStates = [
  "Draft",
  "Open for Submissions",
  "Submissions Closed",
  "Content Under Review",
  "Under Assembly",
  "Under Final Review",
  "Approved",
  "Published",
  "Archived",
];

const emptyForm = {
  ref: "",
  number: "",
  title: "",
  theme: "",
  month: "December",
  year: "2026",
  planned: "",
  deadline: "",
  reviewDeadline: "",
  chief: "Udaykumar K Rakibe",
  team: "",
  cover: "",
  editorialTheme: "",
  description: "",
};

const initialBulletins = [
  {
    id: 6,
    ref: "BLQ-006",
    number: "December 2026",
    title: "Quality Learners Bulletin – December 2026",
    theme: "Quality Improvement & Regulatory Updates",
    month: "December",
    year: "2026",
    planned: "2026-12-31",
    deadline: "2026-11-10",
    reviewDeadline: "",
    chief: "Udaykumar K Rakibe",
    team: "",
    cover: "",
    editorialTheme: "",
    description: "",
    status: "Open for Submissions",
  },
  {
    id: 5,
    ref: "BLQ-005",
    number: "Issue 5",
    title: "Quality Learners Bulletin Issue 5",
    theme: "Quality in everyday practice",
    month: "December",
    year: "2026",
    planned: "2026-12-20",
    deadline: "2026-12-06",
    reviewDeadline: "",
    chief: "Udaykumar K Rakibe",
    team: "",
    cover: "",
    editorialTheme: "",
    description: "",
    status: "Open for Submissions",
    sample: true,
  },
  {
    id: 4,
    ref: "BLQ-004",
    number: "Issue 4",
    title: "Quality Learners™ Bulletin — Issue 4",
    theme: "From Capability to Culture",
    month: "November",
    year: "2026",
    planned: "2026-11-05",
    deadline: "",
    reviewDeadline: "",
    chief: "Udaykumar K Rakibe",
    team: "",
    cover: "",
    editorialTheme: "",
    description: "",
    status: "Published",
  },
  {
    id: 3,
    ref: "",
    number: "January",
    title: "Quality Monthly January",
    theme: "Quality Management",
    month: "January",
    year: "2027",
    planned: "2027-01-30",
    deadline: "2026-11-30",
    reviewDeadline: "",
    chief: "Udaykumar K Rakibe",
    team: "",
    cover: "",
    editorialTheme: "",
    description: "",
    status: "Draft",
  },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#087f83] focus:ring-4 focus:ring-teal-50";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

function Field({ label, required = false, children }) {
  return (
    <div>
      <label className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function formatDate(date) {
  if (!date) return "—";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status) {
  const styles = {
    Draft: "bg-slate-100 text-slate-600",
    "Open for Submissions": "bg-emerald-50 text-emerald-700",
    "Submissions Closed": "bg-amber-50 text-amber-700",
    "Content Under Review": "bg-blue-50 text-blue-700",
    "Under Assembly": "bg-violet-50 text-violet-700",
    "Under Final Review": "bg-indigo-50 text-indigo-700",
    Approved: "bg-teal-50 text-teal-700",
    Published: "bg-green-100 text-green-800",
    Archived: "bg-slate-200 text-slate-600",
  };

  return styles[status] || "bg-slate-100 text-slate-600";
}

function BulletinManagement({ role }) {
  const [bulletins, setBulletins] = useState(initialBulletins);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");

  const filteredBulletins = useMemo(() => {
    return bulletins.filter((bulletin) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        bulletin.ref,
        bulletin.title,
        bulletin.theme,
      ].some((value) => value?.toLowerCase().includes(searchText));

      const matchesStatus =
        statusFilter === "All" || bulletin.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bulletins, search, statusFilter]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const requiredFields = [
      "title",
      "theme",
      "planned",
      "deadline",
      "reviewDeadline",
      "year",
      "chief",
    ];

    const hasMissingField = requiredFields.some(
      (field) => !String(formData[field] || "").trim()
    );

    if (hasMissingField) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      formData.deadline > formData.reviewDeadline ||
      formData.reviewDeadline > formData.planned
    ) {
      setError(
        "Submission deadline must be before the review deadline, and the review deadline must be before the planned publication date."
      );
      return;
    }

    const existingNumbers = bulletins.map(
      (item) => Number(item.ref?.match(/BLQ-(\d+)/)?.[1] || 0)
    );

    const nextNumber = Math.max(0, ...existingNumbers) + 1;

    const newBulletin = {
      ...formData,
      id: Date.now(),
      ref:
        formData.ref.trim() ||
        `BLQ-${String(nextNumber).padStart(3, "0")}`,
      status: "Draft",
    };

    setBulletins((previous) => [newBulletin, ...previous]);
    setFormData(emptyForm);
    setShowForm(false);
    setError("");
  };

  const openNewBulletin = () => {
    setFormData(emptyForm);
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setFormData(emptyForm);
    setError("");
  };

  return (
    <div className="min-h-screen space-y-7 pb-10">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#10283f]">
            Bulletin Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Create issues and manage their milestones.
          </p>
        </div>

        {(role === "admin" || role === "coord") && (
          <button
            type="button"
            onClick={openNewBulletin}
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#087f83] to-[#066b70] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(8,127,131,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(8,127,131,0.30)] active:translate-y-0"
          >
            <span className="text-xl leading-none transition-transform duration-300 group-hover:rotate-90">
              +
            </span>
            New bulletin
          </button>
        )}
      </div>

      {/* Search and Status Filter */}
      <div className="flex flex-col justify-start gap-3 sm:flex-row sm:items-center">
        <div className="relative">
          <svg
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="m16 16 4 4" />
          </svg>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search bulletins..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#087f83] focus:ring-4 focus:ring-teal-50 sm:w-72"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#087f83] focus:ring-4 focus:ring-teal-50 sm:w-56"
        >
          <option value="All">All statuses</option>

          {issueStates.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Bulletin Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(16,40,63,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-[#f7f9fc]">
                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Bulletin
                </th>
                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Theme
                </th>
                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Submissions due
                </th>
                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Planned date
                </th>
                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredBulletins.map((bulletin) => (
                <tr
                  key={bulletin.id}
                  className="group transition-colors duration-200 hover:bg-[#f5fbfa]"
                >
                  <td className="px-6 py-5">
                    <div className="font-semibold leading-6 text-[#10283f] transition-colors group-hover:text-[#087f83]">
                      {bulletin.title}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      {bulletin.ref && (
                        <span className="text-xs font-medium text-slate-500">
                          {bulletin.ref}
                        </span>
                      )}

                      {bulletin.sample && (
                        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-700 ring-1 ring-amber-200">
                          SAMPLE DATA
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-5 text-sm leading-6 text-slate-600">
                    {bulletin.theme || "—"}
                  </td>

                  <td className="px-6 py-5 text-sm font-medium text-slate-600">
                    {formatDate(bulletin.deadline)}
                  </td>

                  <td className="px-6 py-5 text-sm font-medium text-slate-600">
                    {formatDate(bulletin.planned)}
                  </td>

                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 ring-inset ring-current/10 ${getStatusStyle(
                        bulletin.status
                      )}`}
                    >
                      {bulletin.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredBulletins.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                      <svg
                        className="h-7 w-7"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <circle cx="11" cy="11" r="7" />
                        <path strokeLinecap="round" d="m16 16 4 4" />
                      </svg>
                    </div>

                    <p className="font-semibold text-slate-700">
                      No bulletins found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try changing your search or status filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Bulletin Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#10283f]/60 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-white/60 bg-white shadow-[0_25px_80px_rgba(0,0,0,0.25)]">
            {/* Modal Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-[#10283f] via-[#163c52] to-[#087f83] px-6 py-6 text-white sm:px-8">
              <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full border border-white/10" />
              <div className="absolute -right-2 -top-10 h-36 w-36 rounded-full border border-white/10" />

              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Create New Bulletin
                  </h2>

                  <p className="mt-2 text-sm text-slate-300">
                    Add issue details and publication milestones.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeForm}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-2xl text-white transition hover:rotate-90 hover:bg-white/20"
                  aria-label="Close form"
                >
                  ×
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-7 p-5 sm:p-8">
              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <span className="font-bold">!</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Bulletin Information */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Bulletin reference">
                  <input
                    name="ref"
                    value={formData.ref}
                    onChange={handleChange}
                    placeholder="Leave empty to generate the next reference"
                    className={inputClass}
                  />
                </Field>

                <Field label="Issue number">
                  <input
                    name="number"
                    value={formData.number}
                    onChange={handleChange}
                    placeholder="Leave empty to use the next issue number"
                    className={inputClass}
                  />
                </Field>

                <div className="md:col-span-2">
                  <Field label="Bulletin title" required>
                    <input
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Enter bulletin title"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <div className="md:col-span-2">
                  <Field label="Issue theme" required>
                    <input
                      name="theme"
                      value={formData.theme}
                      onChange={handleChange}
                      placeholder="Enter the main theme"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <Field label="Publication month">
                  <select
                    name="month"
                    value={formData.month}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {[
                      "January", "February", "March", "April",
                      "May", "June", "July", "August",
                      "September", "October", "November", "December",
                    ].map((month) => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Publication year" required>
                  <input
                    type="number"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </Field>
              </div>

              <div className="border-t border-slate-100" />

              {/* Publication Dates */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Planned publication" required>
                  <input
                    type="date"
                    name="planned"
                    value={formData.planned}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </Field>

                <Field label="Submission deadline" required>
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </Field>

                <Field label="Review deadline" required>
                  <input
                    type="date"
                    name="reviewDeadline"
                    value={formData.reviewDeadline}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </Field>

                <Field label="Editor-in-Chief" required>
                  <input
                    name="chief"
                    value={formData.chief}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </Field>
              </div>

              <div className="border-t border-slate-100" />

              {/* Editorial Details Fields */}
              <div className="space-y-5">
                <Field label="Assigned editorial team">
                  <input
                    name="team"
                    value={formData.team}
                    onChange={handleChange}
                    placeholder="Enter editorial team members"
                    className={inputClass}
                  />
                </Field>

                <Field label="Cover message">
                  <textarea
                    name="cover"
                    value={formData.cover}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter the cover message..."
                    className={`${inputClass} resize-y`}
                  />
                </Field>

                <Field label="Editorial theme description">
                  <textarea
                    name="editorialTheme"
                    value={formData.editorialTheme}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describe the editorial theme..."
                    className={`${inputClass} resize-y`}
                  />
                </Field>

                <Field label="Issue description">
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter a brief description..."
                    className={`${inputClass} resize-y`}
                  />
                </Field>
              </div>

              {/* Form Buttons */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#087f83] to-[#066b70] px-7 py-3 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(8,127,131,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Create bulletin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BulletinManagement;
