
import React, { useState } from "react";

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

export default function SettingsDataManagement({
  theme = "light",
  onThemeChange,
}) {
  const [contributor, setContributor] = useState("Demo Contributor");
  const [message, setMessage] = useState("");

  const dark = theme === "dark";

  const colors = {
    page: dark
      ? "bg-[#101c2b] text-slate-100"
      : "bg-[#f4f7fb] text-slate-800",
    panel: dark
      ? "bg-[#19283a] border-slate-700"
      : "bg-white border-slate-200",
    muted: dark ? "text-slate-400" : "text-slate-500",
    heading: dark ? "text-white" : "text-slate-800",
    input: dark
      ? "bg-[#101c2b] border-slate-600 text-slate-100"
      : "bg-white border-slate-200 text-slate-700",
    divider: dark ? "border-slate-700" : "border-slate-100",
  };

  return (
    <div className={`min-h-screen p-4 md:p-7 transition-colors duration-300 ${colors.page}`}>
      <div className="mx-auto max-w-7xl space-y-5">

        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-[#102f46] via-[#145467] to-[#176d72] p-6 text-white shadow-lg md:p-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
            Workspace / Administration
          </p>
          <h1 className="text-3xl font-extrabold">
            Settings & Data Management
          </h1>
          <p className="mt-2 text-sm text-slate-200">
            Manage preferences, storage and backups.
          </p>
        </div>

        {message && (
          <div className={`rounded-xl border px-4 py-3 text-sm ${
            dark
              ? "border-teal-800 bg-teal-950 text-teal-200"
              : "border-teal-200 bg-teal-50 text-teal-800"
          }`}>
            {message}
          </div>
        )}

        {/* Single Settings Workspace */}
        <div className={`overflow-hidden rounded-2xl border shadow-sm ${colors.panel}`}>

          {/* Workspace Preferences */}
          <section className="p-5 md:p-7">
            <h2 className={`text-lg font-bold ${colors.heading}`}>
              Workspace preferences
            </h2>
            <p className={`mt-1 text-sm ${colors.muted}`}>
              Customize your workspace appearance and simulated identity.
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">

              {/* Global Theme */}
              <div>
                <label className={`mb-3 block text-sm font-semibold ${colors.heading}`}>
                  Display theme
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {["light", "dark"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => onThemeChange?.(item)}
                      className={`rounded-xl border px-4 py-3 text-sm font-bold capitalize transition ${
                        theme === item
                          ? "border-teal-500 bg-teal-500/15 text-teal-500"
                          : dark
                            ? "border-slate-600 text-slate-300 hover:bg-slate-700"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {item === "light" ? "☀ " : "☾ "}
                      {item}
                      {theme === item && " ✓"}
                    </button>
                  ))}
                </div>

                <p className={`mt-2 text-xs ${colors.muted}`}>
                  Theme selection applies to the application workspace.
                </p>
              </div>

              {/* Simulated Contributor */}
              <div>
                <label className={`mb-3 block text-sm font-semibold ${colors.heading}`}>
                  Simulated contributor
                </label>

                <select
                  value={contributor}
                  onChange={(e) => setContributor(e.target.value)}
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-teal-500 ${colors.input}`}
                >
                  {contributors.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>

                <p className={`mt-2 text-xs leading-relaxed ${colors.muted}`}>
                  Use the role selector in the header to simulate permissions.
                  This local workspace is shared by the simulated identities
                  in this browser profile.
                </p>
              </div>
            </div>

            {/* Restart Tour */}
            <div className={`mt-6 flex flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center ${colors.divider}`}>
              <div>
                <h3 className={`font-bold ${colors.heading}`}>
                  Restart product tour
                </h3>
                <p className={`mt-1 text-sm ${colors.muted}`}>
                  Restart the guided application tour.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMessage("Product tour restart requested.")}
                className="rounded-xl bg-[#153b50] px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700"
              >
                ↻ Restart product tour
              </button>
            </div>
          </section>

          <div className={`border-t ${colors.divider}`} />

          {/* Local Data and Backups */}
          <section className="p-5 md:p-7">
            <h2 className={`text-lg font-bold ${colors.heading}`}>
              Local data and backups
            </h2>
            <p className={`mt-1 text-sm ${colors.muted}`}>
              Review workspace storage and attachment information.
            </p>

            <div className={`mt-5 rounded-xl border p-5 ${
              dark
                ? "border-blue-900 bg-blue-950/40"
                : "border-blue-100 bg-blue-50/70"
            }`}>
              <h3 className={`font-bold ${colors.heading}`}>
                Workspace storage information
              </h3>
              <p className={`mt-2 text-sm leading-relaxed ${colors.muted}`}>
                Sir's prototype describes browser-based IndexedDB storage.
                This project currently uses its connected backend and MySQL
                database for application records. Backup and restore
                operations need to be connected to the actual storage system.
              </p>
            </div>

            <div className={`mt-5 flex items-center justify-between rounded-xl border p-5 ${
              dark
                ? "border-slate-700 bg-[#101c2b]"
                : "border-slate-200 bg-slate-50"
            }`}>
              <div>
                <p className={`text-sm font-semibold ${colors.muted}`}>
                  Attachments
                </p>
                <h3 className={`mt-2 text-2xl font-extrabold ${colors.heading}`}>
                  0.00 MB
                </h3>
                <p className={`mt-1 text-sm ${colors.muted}`}>
                  Across 0 files
                </p>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/15 text-2xl">
                📎
              </span>
            </div>

            <div className={`mt-5 rounded-xl border p-5 ${
              dark
                ? "border-amber-900 bg-amber-950/30"
                : "border-amber-200 bg-amber-50/70"
            }`}>
              <h3 className={`font-bold ${colors.heading}`}>
                Backup, restore and reset
              </h3>
              <p className={`mt-2 text-sm leading-relaxed ${colors.muted}`}>
                Switch to System Administrator for backup, restore and reset.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
