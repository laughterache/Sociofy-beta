import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { notificationsService } from "../../../lib/api/notifications.service";
import type { Notification } from "../../../lib/api/types";
import { IconZap, IconInfo, IconCheckCircle, IconAlertCircle, IconNotification } from "../../components/ui/Icons";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { usePageMeta } from "../../../lib/usePageMeta";

function typeIcon(type: string) {
  switch (type) {
    case "automation": return <IconZap size={18} color="#6b7280" />;
    case "post_failed": return <IconAlertCircle size={18} color="#ef4444" />;
    case "system": return <IconCheckCircle size={18} color="#10b981" />;
    case "upgrade": return <IconInfo size={18} color="#3b82f6" />;
    default: return <IconNotification size={18} color="#6b7280" />;
  }
}

export default function Notifications() {
  usePageMeta("Notifications — Sociofy", "View and manage all your Sociofy activity notifications in one place.");
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  async function loadNotifications() {
    try {
      setLoading(true);
      setError(null);
      const res = await notificationsService.getNotifications();
      setNotifications(res);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  const filtered = filter === "all" ? notifications : notifications.filter((n) => !n.read);

  const markAllRead = async () => {
    try {
      await notificationsService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to mark all as read'));
    }
  };

  const markRead = async (id: string, currentlyRead: boolean) => {
    if (currentlyRead) return;
    try {
      await notificationsService.markRead(id);
      setNotifications((prev) => prev.map((x) => x.id === id ? { ...x, read: true } : x));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div className="flex gap-2">
          {(["all", "unread"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-[13px] font-medium capitalize transition-all ${
                filter === f ? "bg-[#1e2330] text-white" : "bg-white text-gray-500 border border-gray-100"
              }`}>
              {f}
            </button>
          ))}
        </div>
        <button onClick={markAllRead} className="text-[13px] text-blue-600 hover:underline">Mark all read</button>
      </div>

      <div className="space-y-3">
        {loading && (
          <div className="space-y-3 animate-pulse">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 h-16 flex items-center gap-3">
                <div className="w-6 h-6 bg-gray-200 rounded-full" />
                <div className="flex-1 space-y-1">
                  <div className="h-3 w-3/4 bg-gray-200 rounded" />
                  <div className="h-3 w-1/2 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && !loading && (
          <ErrorState
            title="Notifications are unavailable"
            description="We couldn't load your notifications right now. Please try again."
            onRetry={loadNotifications}
          />
        )}

        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            icon={<IconNotification size={24} color="#1e2330" />}
            title={filter === "unread" ? "All caught up" : "Nothing new"}
            description={filter === "unread"
              ? "You're up to date. New notifications will appear here."
              : "Notifications about publishes, replies, and alerts show up here."}
          />
        )}
        {filtered.map((n, i) => (
          <motion.div key={n.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => markRead(n.id, n.read)}
            className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all ${!n.read ? "border-blue-200 bg-blue-50/30" : "border-gray-100 hover:border-gray-200"}`}>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">{typeIcon(n.type)}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-[14px] font-semibold text-[#1e2330]">{n.title}</p>
                  {!n.read && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
                </div>
                <p className="text-[13px] text-gray-600 leading-relaxed">{n.body || n.title}</p>
                <p className="text-[11px] text-gray-400 mt-1.5">
                  {new Date(n.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
