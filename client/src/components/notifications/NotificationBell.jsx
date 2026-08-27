import { useState } from "react";
import { useSelector } from "react-redux";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation
} from "../../services/api";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const userId = useSelector((state) => state.auth.user?.id);
  const { data, refetch } = useGetNotificationsQuery(undefined, {
    pollingInterval: 30000
  });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const unreadCount = data?.unreadCount || 0;

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      await refetch();
    }
  };

  return (
    <div className="relative">
      <button
        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        onClick={toggle}
      >
        Notifications {unreadCount > 0 ? `(${unreadCount})` : ""}
      </button>
      {open ? (
        <div className="absolute right-0 top-12 z-30 w-[24rem] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <strong className="text-sm text-slate-900">Notifications</strong>
            <button
              className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
              onClick={() => markAllRead()}
            >
              Mark all read
            </button>
          </div>
          <div className="max-h-[24rem] overflow-auto">
            {(data?.items || []).slice(0, 25).map((item) => {
            const unread = userId ? !item.readBy.includes(userId) : false;
            return (
              <div
                key={item.id}
                className={`border-b border-slate-100 px-4 py-3 ${unread ? "bg-blue-50/60" : "bg-white"}`}
              >
                <div className="mb-1 text-sm text-slate-800">{item.message}</div>
                <div className="flex items-center justify-between gap-2">
                  <small className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </small>
                  <button
                    className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    onClick={() => markRead(item.id)}
                  >
                    Mark read
                  </button>
                </div>
              </div>
            );
            })}
            {data?.items?.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-slate-500">No notifications</div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
