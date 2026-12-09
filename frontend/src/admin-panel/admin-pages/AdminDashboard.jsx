import { useEffect, useState } from "react";
import { getDashboardStats } from "../../services/api";

function AdminDashboard({ setActivePage }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.dashboard))
      .catch(() => {});
  }, []);

  const dashboardCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? "--",
      description: "All registered accounts",
      icon: "👥",
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Users",
      value: stats?.activeUsers ?? "--",
      description: "Currently active accounts",
      icon: "✓",
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Inactive Users",
      value: stats?.inactiveUsers ?? "--",
      description: "Disabled accounts",
      icon: "⊘",
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Configured Roles",
      value: stats?.totalRoles ?? "--",
      description: "Predefined RBAC roles",
      icon: "🛡",
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Administration Overview</h2>
        <p className="mt-1 text-sm text-slate-500">
          Live MySQL statistics for Quality Learners Bulletin Management System.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardCards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{card.title}</p>
                <h3 className="mt-3 text-3xl font-bold text-slate-800">{card.value}</h3>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold ${card.color}`}>
                {card.icon}
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">{card.description}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-4 text-lg font-bold text-slate-800">Quick Access</h3>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <button
            onClick={() => setActivePage("all-users")}
            className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-cyan-400"
          >
            <h4 className="font-semibold text-slate-800">👥 Manage Users</h4>
            <p className="mt-1 text-xs text-slate-500">Create accounts, assign roles, reset passwords.</p>
          </button>

          <button
            onClick={() => setActivePage("esign-logs")}
            className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-cyan-400"
          >
            <h4 className="font-semibold text-slate-800">✍ E-Signature Audit Log</h4>
            <p className="mt-1 text-xs text-slate-500">Inspect cryptographically hashed workflow approvals.</p>
          </button>

          <button
            onClick={() => setActivePage("system-settings")}
            className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-cyan-400"
          >
            <h4 className="font-semibold text-slate-800">⚙ Settings & Backup</h4>
            <p className="mt-1 text-xs text-slate-500">Configure bulletin prefix & export MySQL backups.</p>
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
