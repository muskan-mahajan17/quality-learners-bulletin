import { formatRoleList, MODULE_ACCESS } from "../utils/rbac";

export default function AccessDenied({ moduleName, role, onBack }) {
  const allowed = MODULE_ACCESS[moduleName] || [];
  const roleDisplay = formatRoleList(role) || "Unknown";

  return (
    <div className="mx-auto max-w-2xl py-12">
      <div className="overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-lg">
        <div className="bg-gradient-to-r from-[#10283f] to-[#7f1d1d] px-6 py-6 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-200">
            403 · Role-Based Access Control
          </p>
          <h2 className="mt-2 text-2xl font-bold">Access Denied</h2>
        </div>

        <div className="space-y-4 p-6">
          <p className="text-sm text-slate-700">
            Your assigned role(s) (<strong className="text-[#087f83]">{roleDisplay}</strong>) do
            not have permission to open <strong>{moduleName}</strong>.
          </p>

          {allowed.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Authorized Roles for {moduleName}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {allowed.map((r) => (
                  <span
                    key={r}
                    className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl bg-[#087f83] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06686b]"
            >
              Return to Executive Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
