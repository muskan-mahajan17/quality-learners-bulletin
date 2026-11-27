import React, { useState } from "react";

const initialNotifications = [
  {
    id: 1,
    title: "Article submitted",
    message: "ok",
    date: "21 Nov 2026",
    unread: true,
  },
];

export default function Notifications({ onOpenRecord }) {
  const [notifications, setNotifications] = useState(initialNotifications);
  

  const unreadCount = notifications.filter((item) => item.unread).length;

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, unread: false }))
    );
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#102f46] via-[#145467] to-[#176d72] p-6 text-white shadow-lg md:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
                Workspace / Communication
              </p>

              <h1 className="text-3xl font-extrabold">
                Notifications
              </h1>

              <p className="mt-2 text-sm text-slate-200">
                Read local invitations, reminders and workflow updates.
              </p>
            </div>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#123d50] shadow-md transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ✓ Mark all read
            </button>
          </div>
        </div>

        {/* Notification Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 px-5 py-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  All Notifications
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your invitations, reminders and workflow updates.
                </p>
              </div>

              <div className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700">
                {unreadCount} Unread
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Notification
                  </th>

                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Date
                  </th>

                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {notifications.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition hover:bg-slate-50 ${
                      item.unread ? "bg-teal-50/30" : "bg-white"
                    }`}
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-start gap-3">
                        {item.unread && (
                          <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-teal-500" />
                        )}

                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {item.title}
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {item.message}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5 text-sm font-medium text-slate-600">
                      {item.date}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
                          item.unread
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {item.unread ? "Unread" : "Read"}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            markAsRead(item.id);
                            onOpenRecord?.();
                          }}
                          className="whitespace-nowrap text-xs font-bold text-teal-700 transition hover:text-teal-900 hover:underline"
                        >
                          Open record
                        </button>
                        {item.unread && (
                          <button
                            onClick={() => markAsRead(item.id)}
                            className="whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {notifications.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-14 text-center">
                      <div className="text-4xl">🔔</div>
                      <p className="mt-3 font-bold text-slate-700">
                        No notifications available
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        New updates will appear here.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}