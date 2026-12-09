import { useEffect, useState } from "react";
import { exportSystemBackup, getSystemSettings, updateSystemSettings } from "../services/api";
import { formatRoleList, isAdminRole } from "../utils/rbac";

export default function SettingsDataManagement({ theme = "light", onThemeChange, role, user }) {
  const isAdmin = isAdminRole(role);
  const [prefix, setPrefix] = useState("BLQ");
  const [message, setMessage] = useState("");
  const [loadingBackup, setLoadingBackup] = useState(false);

  useEffect(() => {
    getSystemSettings()
      .then((res) => {
        if (res.settings?.bulletin_prefix) setPrefix(res.settings.bulletin_prefix);
      })
      .catch(() => {});
  }, []);

  const handleSavePrefix = async (e) => {
    e.preventDefault();
    try {
      const res = await updateSystemSettings({ bulletin_prefix: prefix });
      setMessage(res.message);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportBackup = async () => {
    try {
      setLoadingBackup(true);
      const dump = await exportSystemBackup();
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `quality-learners-mysql-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setMessage("MySQL database JSON backup exported.");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingBackup(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
          Preferences & System Management
        </p>
        <h1 className="text-3xl font-bold text-[#10283f]">Settings & Data Management</h1>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <span>{message}</span>
          <button onClick={() => setMessage("")} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#10283f]">Appearance & Profile</h2>
            <p className="mt-1 text-xs text-slate-500">
              Switch between Light and Dark mode across the entire application.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {["light", "dark"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onThemeChange?.(item)}
                className={`rounded-xl border px-4 py-3 text-sm font-bold capitalize transition ${
                  theme === item
                    ? "border-[#087f83] bg-teal-50 text-[#087f83]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item === "light" ? "☀ Light Mode" : "☾ Dark Mode"} {theme === item ? "✓" : ""}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1">
            <p><strong>Signed-in User:</strong> {user?.fullName || user?.username}</p>
            <p><strong>Username:</strong> @{user?.username}</p>
            <p><strong>Assigned Role(s):</strong> {formatRoleList(user || role) || "-"}</p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#10283f]">MySQL Data & Numbering</h2>
            <p className="mt-1 text-xs text-slate-500">
              All records, workflows, and e-signatures are stored permanently in MySQL.
            </p>
          </div>

          <form onSubmit={handleSavePrefix} className="flex gap-2">
            <input
              value={prefix}
              disabled={!isAdmin}
              onChange={(e) => setPrefix(e.target.value.toUpperCase())}
              maxLength={12}
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm disabled:opacity-50"
              placeholder="Bulletin Prefix (e.g. BLQ)"
            />
            <button
              type="submit"
              disabled={!isAdmin}
              title={isAdmin ? "Update numbering prefix" : "System Administrator only"}
              className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-bold text-white disabled:opacity-45"
            >
              Save Prefix
            </button>
          </form>

          <div>
            <button
              type="button"
              disabled={!isAdmin || loadingBackup}
              title={isAdmin ? "Export full MySQL JSON backup" : "System Administrator only"}
              onClick={handleExportBackup}
              className="rounded-xl border border-[#087f83] bg-teal-50 px-5 py-2.5 text-xs font-bold text-[#087f83] disabled:opacity-45"
            >
              {loadingBackup ? "Exporting..." : "⬇ Export Full MySQL JSON Backup"}
            </button>
            {!isAdmin && (
              <p className="mt-2 text-xs text-slate-400">
                Only System Administrator can export backups or modify system numbering.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
