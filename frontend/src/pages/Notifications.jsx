import { useEffect, useState } from "react";
import { getNotifications, markNotificationRead } from "../services/api";

export default function Notifications({ onOpenRecord, onUnreadChange }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await getNotifications();
      const list = res.notifications || [];
      setNotifications(list);
      onUnreadChange?.(list.filter((n) => !n.is_read).length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const markRead = async (id) => {
    await markNotificationRead(id);
    await loadData();
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087f83]">
            Workflow Alerts & Handoffs
          </p>
          <h1 className="text-3xl font-bold text-[#10283f]">Notifications</h1>
        </div>
        {notifications.some((n) => !n.is_read) && (
          <button
            type="button"
            onClick={() => markRead("all")}
            className="rounded-xl bg-[#087f83] px-4 py-2 text-xs font-bold text-white"
          >
            ✓ Mark All Read
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">No workflow notifications yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((n) => (
              <div key={n.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    {!n.is_read && <span className="h-2 w-2 rounded-full bg-rose-500" />}
                    <p className="text-sm font-bold text-[#10283f]">{n.title}</p>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!n.is_read) await markRead(n.id);
                      onOpenRecord?.(n.target_type);
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#087f83]"
                  >
                    Open Record
                  </button>
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => markRead(n.id)}
                      className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
