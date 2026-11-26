
const dashboardCards = [
  {
    title: "Total Users",
    value: "--",
    description: "All registered accounts",
    icon: "👥",
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Active Users",
    value: "--",
    description: "Currently active accounts",
    icon: "✓",
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Inactive Users",
    value: "--",
    description: "Disabled accounts",
    icon: "⊘",
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "User Roles",
    value: "--",
    description: "Configured system roles",
    icon: "♙",
    color: "bg-purple-50 text-purple-600",
  },
];

function AdminDashboard({ setActivePage }) {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Dashboard Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Monitor users and manage your Quality Learners system.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardCards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>
                <h3 className="mt-3 text-3xl font-bold text-slate-800">
                  {card.value}
                </h3>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold ${card.color}`}
              >
                {card.icon}
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              {card.description}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Access */}
      <div>
        <h3 className="mb-4 text-lg font-bold text-slate-800">
          Quick Access
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <button
            onClick={() => setActivePage("login-history")}
            className="rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-cyan-400 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-2xl">
                🕒
              </div>
              <div>
                <h4 className="font-semibold text-slate-800">
                  Login History
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  View user login records and access history.
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setActivePage("user-activity-log")}
            className="rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-cyan-400 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-2xl">
                📋
              </div>
              <div>
                <h4 className="font-semibold text-slate-800">
                  User Activity Log
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  Track important user activities and actions.
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* System Information */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-800">
          System Information
        </h3>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Application</p>
            <p className="mt-1 font-semibold text-slate-800">
              Quality Learners Bulletin
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Panel</p>
            <p className="mt-1 font-semibold text-slate-800">
              Administration
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
