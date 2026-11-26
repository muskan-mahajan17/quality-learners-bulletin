
function AdminNavbar() {
  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8 shadow-sm">
      <div>
        <h1 className="text-xl font-bold text-slate-800">
          Welcome To Admin Dashboard
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Quality Learners | Administration Workspace
        </p>
      </div>

      <div className="flex items-center gap-5">
        <button
          onClick={handleRefresh}
          title="Refresh Dashboard"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-cyan-600"
        >
          ↻
        </button>

        <button
          title="Notifications"
          className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-cyan-600"
        >
          ♧
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-100 font-bold text-cyan-800">
            A
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Administrator
            </p>
            <p className="text-xs text-slate-500">System Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminNavbar;
