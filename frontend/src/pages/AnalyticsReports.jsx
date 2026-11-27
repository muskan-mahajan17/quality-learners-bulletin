
import React, { useMemo, useState } from "react";

const issues = [
  "All issues",
  "BLQ-006 · Quality in Everyday Practice",
  "kjhafks · nknkj112 · Quality Management",
  "BLQ-004 · From Capability to Culture",
  "BLQ-005 · Quality in everyday practice",
];

const categoryData = [
  { name: "Featured Technical Article", value: 8 },
  { name: "Member Contribution", value: 3 },
  { name: "Industry Insight", value: 1 },
  { name: "Scientific Review", value: 1 },
  { name: "Case Study", value: 1 },
];

const authorData = [
  { name: "Demo Contributor", value: 9 },
  { name: "Pankaj Kumar Srivastava", value: 1 },
  { name: "Rajendra N. Dadhich", value: 1 },
  { name: "Dr Sanjit Singh Lamba", value: 1 },
  { name: "Dr Ashok Omray", value: 1 },
  { name: "Hari Vayas Bansal", value: 1 },
];

const publicationData = [
  { name: "Open for Submissions", value: 2 },
  { name: "Draft", value: 2 },
  { name: "Published", value: 1 },
];

const regulatoryData = [
  { name: "Laboratory investigations", value: 2 },
  { name: "Contamination control", value: 2 },
  { name: "Aseptic practices", value: 2 },
  { name: "Supplier controls", value: 1 },
  { name: "Good Laboratory Practice", value: 1 },
  { name: "Laboratory records", value: 1 },
  { name: "Medical devices", value: 1 },
];

export default function AnalyticsReports() {
  const [selectedIssue, setSelectedIssue] = useState("All issues");

  const kpis = [
    { title: "Submitted", value: 5, icon: "📩", color: "blue" },
    { title: "Accepted", value: 6, icon: "✓", color: "green" },
    { title: "Open reviews", value: 3, icon: "◷", color: "amber" },
    { title: "Published issues", value: 1, icon: "📚", color: "teal" },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7fb] p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-[#102f46] via-[#164b60] to-[#087e83] px-6 py-7 text-white shadow-lg md:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
                Workspace / Administration
              </p>

              <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                Analytics & Reports
              </h1>

              <p className="mt-2 text-sm text-slate-200">
                Explore editorial activity and publication progress.
              </p>
            </div>

            <div className="w-full md:max-w-xs">
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-teal-100">
                Bulletin / Issue
              </label>
              <select
                value={selectedIssue}
                onChange={(e) => setSelectedIssue(e.target.value)}
                className="w-full rounded-xl border border-white/20 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-teal-300"
              >
                {issues.map((issue) => (
                  <option key={issue}>{issue}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((item) => (
            <Metric key={item.title} {...item} />
          ))}
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* Submissions by month */}
          <ChartCard
            title="Submissions by month"
            subtitle="Monthly submission activity"
          >
            <div className="flex h-52 items-end justify-center border-b border-slate-100 pb-2">
              <div className="flex h-full w-32 flex-col items-center justify-end gap-2">
                <span className="text-sm font-extrabold text-slate-700">5</span>
                <div
                  className="w-16 rounded-t-xl bg-gradient-to-t from-[#176d72] to-[#70c9b2]"
                  style={{ height: "65%" }}
                  title="5 submissions"
                />
                <span className="text-xs font-semibold text-slate-500">
                  2026-11
                </span>
              </div>
            </div>
            <Legend color="bg-teal-600" label="Submissions" />
          </ChartCard>

          {/* Editorial decisions */}
          <ChartCard
            title="Editorial decisions"
            subtitle="Distribution of editorial decisions"
          >
            <div className="space-y-6 pt-5">
              <DecisionBar label="Accepted" value={6} color="bg-emerald-500" />
              <DecisionBar label="Rejected" value={0} color="bg-rose-500" />
              <DecisionBar label="Deferred" value={0} color="bg-amber-500" />
            </div>
          </ChartCard>

          {/* Review turnaround */}
          <ChartCard
            title="Review turnaround in days"
            subtitle="Average editorial review turnaround"
          >
            <EmptyState message="No records for this filter." />
          </ChartCard>

          {/* Contributions by category */}
          <ChartCard
            title="Contributions by category"
            subtitle="Article contributions across categories"
          >
            <HorizontalBars data={categoryData} color="bg-teal-600" />
          </ChartCard>

          {/* Contributions by author */}
          <ChartCard
            title="Contributions by author"
            subtitle="Article contributions by contributor"
          >
            <HorizontalBars data={authorData} color="bg-[#2879a0]" />
          </ChartCard>

          {/* Publication progress */}
          <ChartCard
            title="Publication progress"
            subtitle="Current bulletin publication statuses"
          >
            <div className="space-y-6 pt-5">
              {publicationData.map((item, index) => (
                <DecisionBar
                  key={item.name}
                  label={item.name}
                  value={item.value}
                  max={2}
                  color={
                    index === 0
                      ? "bg-blue-500"
                      : index === 1
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }
                />
              ))}
            </div>
          </ChartCard>

          {/* Regulatory cases */}
          <ChartCard
            title="Regulatory cases by theme"
            subtitle="Regulatory intelligence records by theme"
          >
            <HorizontalBars data={regulatoryData} color="bg-violet-500" />
          </ChartCard>

          {/* Content distribution */}
          <ChartCard
            title="Content distribution by section"
            subtitle="Editorial content distributed across sections"
          >
            <EmptyState message="No records for this filter." />
          </ChartCard>
        </div>

        <div className="rounded-xl border border-teal-100 bg-teal-50 px-5 py-4">
          <p className="text-sm font-semibold text-teal-800">
            Analytics snapshot
          </p>
          <p className="mt-1 text-xs leading-5 text-teal-700">
            Figures shown reflect the data supplied in the current prototype.
            Live issue-wise analytics will require connected backend records.
          </p>
        </div>
      </div>
    </div>
  );
}

function Metric({ title, value, icon, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    teal: "bg-teal-50 text-teal-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${styles[color]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight text-[#123B52]">
        {value}
      </p>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5 border-b border-slate-100 pb-4">
        <h2 className="text-base font-extrabold text-[#123B52] md:text-lg">
          {title}
        </h2>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

function HorizontalBars({ data, color }) {
  const maxValue = Math.max(...data.map((item) => item.value));

  return (
    <div className="space-y-5 pt-2">
      {data.map((item) => (
        <div key={item.name}>
          <div className="mb-2 flex items-start justify-between gap-3">
            <span className="text-sm font-medium text-slate-600">
              {item.name}
            </span>
            <span className="text-sm font-extrabold tabular-nums text-slate-800">
              {item.value}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${color} transition-all duration-500`}
              style={{ width: `${(item.value / maxValue) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function DecisionBar({ label, value, max = 6, color }) {
  return (
    <div>
      <div className="mb-2 flex justify-between gap-3 text-sm">
        <span className="font-semibold text-slate-600">{label}</span>
        <span className="font-extrabold tabular-nums text-slate-800">
          {value}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${(value / max) * 100}%` }}
        />
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-xl bg-slate-50 px-4 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-400">
        —
      </span>
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
      <span className={`h-3 w-3 rounded-sm ${color}`} />
      {label}
    </div>
  );
}
