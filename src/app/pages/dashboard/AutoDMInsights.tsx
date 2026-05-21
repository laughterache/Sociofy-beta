import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { autodmService } from "../../../lib/api/autodm.service";
import type { Automation, AutomationStatus } from "../../../lib/api/types";
import { IconZap, IconClock, IconPlus, IconPause, IconPlay, IconStop, IconEdit } from "../../components/ui/Icons";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { DashboardSkeleton } from "../../components/ui/DashboardSkeleton";
import { usePageMeta } from "../../../lib/usePageMeta";

function formatNum(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export default function AutoDMInsights() {
  usePageMeta("AutoDM Insights — Sociofy", "View your AutoDM performance, active automations, and hours saved growing your audience on autopilot.");
  const navigate = useNavigate();

  const [automations, setAutomations] = useState<Automation[]>([]);
  const [dmsSent, setDmsSent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const [autoRes, dmRes] = await Promise.all([
        autodmService.listAutomations(1, 100),
        autodmService.getMonthlyDMCount(),
      ]);
      setAutomations(autoRes.data);
      setDmsSent(dmRes.count);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id: string, status: AutomationStatus) => {
    try {
      const updated = await autodmService.toggleAutomation(id, status);
      setAutomations(prev => prev.map(a => a.id === id ? updated : a));
    } catch (err) {
      setError(err instanceof Error ? err : new Error(`Failed to ${status} automation`));
    }
  };

  const handleStop = async (id: string) => {
    try {
      await autodmService.deleteAutomation(id);
      setAutomations(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete automation'));
    }
  };

  // roughly 2 mins manually per DM
  const hoursSaved = Math.round((dmsSent * 2) / 60);

  return (
    <div className="p-4 sm:p-6 max-w-[960px] mx-auto space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total AutoDMs Sent", value: formatNum(dmsSent), Icon: IconZap, dark: true },
          { label: "Active Automations", value: String(automations.filter((a) => a.status === "active").length), Icon: IconPlay, dark: false },
          { label: "Creator Hours Saved", value: `${hoursSaved}h`, Icon: IconClock, dark: false },
        ].map((c, i) => (
          <motion.div key={c.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`rounded-2xl p-5 border border-gray-100 ${c.dark ? "bg-[#1e2330]" : "bg-white"}`}>
            <c.Icon size={20} color={c.dark ? "#b8f53b" : "#6b7280"} />
            <div className={`text-[32px] font-bold mt-3 ${c.dark ? "text-[#b8f53b]" : "text-[#1e2330]"}`}>{c.value}</div>
            <div className={`text-[13px] mt-1 ${c.dark ? "text-gray-400" : "text-gray-500"}`}>{c.label}</div>
          </motion.div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[16px] font-semibold text-[#1e2330]">Your Automations</h3>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/dashboard/autodm/new")}
            className="flex items-center gap-1.5 bg-[#b8f53b] text-[#1e2330] px-4 py-2 rounded-xl text-[13px] font-bold hover:bg-lime-300 transition-colors">
            <IconPlus size={14} />
            Create New Automation
          </motion.button>
        </div>

        <div className="space-y-3">
          {automations.map((auto, i) => (
            <motion.div key={auto.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[12px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                      auto.status === "active" ? "bg-emerald-100 text-emerald-700" :
                      auto.status === "paused" ? "bg-yellow-100 text-yellow-700" :
                      "bg-red-100 text-red-600"
                    }`}>
                      {auto.status}
                    </span>
                    <span className="text-[12px] text-gray-400 capitalize">
                      {auto.trigger_type?.replace("_", " ") || "unknown"} trigger
                    </span>
                    {auto.trigger_keywords && auto.trigger_keywords.length > 0 && (
                      <span className="bg-blue-50 text-blue-600 text-[11px] font-medium px-2 py-0.5 rounded-full">
                        "{auto.trigger_keywords[0]}"
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] text-gray-700 line-clamp-2">{auto.reply_message}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                {auto.status === "active" && (
                  <button onClick={() => handleStatusChange(auto.id, 'paused')} className="flex items-center gap-1.5 bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-lg text-[12px] font-medium hover:bg-yellow-100 transition-colors">
                    <IconPause size={12} /> Pause
                  </button>
                )}
                {auto.status === "paused" && (
                  <button onClick={() => handleStatusChange(auto.id, 'active')} className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-[12px] font-medium hover:bg-emerald-100 transition-colors">
                    <IconPlay size={12} /> Resume
                  </button>
                )}
                <button onClick={() => navigate(`/dashboard/autodm/edit/${auto.id}`)} className="flex items-center gap-1.5 bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-[12px] font-medium hover:bg-gray-200 transition-colors">
                  <IconEdit size={12} /> Edit
                </button>
                <button onClick={() => handleStop(auto.id)} className="flex items-center gap-1.5 bg-red-50 text-red-500 px-3 py-1.5 rounded-lg text-[12px] font-medium hover:bg-red-100 transition-colors">
                  <IconStop size={12} /> Stop
                </button>
              </div>
            </motion.div>
          ))}
          {loading && <CardSkeleton count={3} />}

          {error && !loading && (
            <ErrorState
              title="AutoDM data is unavailable"
              description="We couldn't load your automations. Please try again."
              onRetry={loadData}
            />
          )}

          {!loading && !error && automations.length === 0 && (
            <EmptyState
              icon={<IconZap size={24} color="#1e2330" />}
              title="No flows yet"
              description="Set up keyword-triggered replies to engage followers automatically."
              actionLabel="Build a Flow"
              actionHref="/dashboard/autodm/new"
            />
          )}
        </div>
      </div>
    </div>
  );
}
