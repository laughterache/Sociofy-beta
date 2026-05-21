import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { usePageMeta } from "../../../lib/usePageMeta";
import { useAuth } from "../../../lib/auth/AuthContext";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  platformLeaderboard,
  onboardingTasks,
  analyticsData as mockAnalyticsData,
} from "../../../lib/mockData";
import {
  IconGlobe,
  IconUsers,
  IconMessageCircle,
  IconTrendUp,
  IconTrendDown,
  IconUpload,
  IconZap,
  IconAnalytics,
} from "../../components/ui/Icons";
import PlanUsageWidget from "../../components/dashboard/PlanUsageWidget";

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/* ── Loading Skeleton ──────────────────────────────────── */
function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gray-100 rounded-xl ${className}`} />
  );
}

function MetricSkeleton() {
  return (
    <div className="bg-white rounded-[20px] p-5 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]">
      <Skeleton className="h-4 w-16 mb-3" />
      <Skeleton className="h-8 w-24 mb-2" />
      <Skeleton className="h-3 w-12" />
    </div>
  );
}

/* ── Metric Card ───────────────────────────────────────── */
function MetricCard({
  label,
  value,
  delta,
  icon,
  delay,
  positive,
}: {
  label: string;
  value: string;
  delta: string;
  icon: React.ReactNode;
  delay: number;
  positive: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="bg-white rounded-[20px] p-5 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-500">
          {icon}
        </div>
        <div
          className={`flex items-center gap-1 text-[12px] font-medium ${
            positive ? "text-emerald-500" : "text-red-400"
          }`}
        >
          {positive ? (
            <IconTrendUp size={12} />
          ) : (
            <IconTrendDown size={12} />
          )}
          {delta}
        </div>
      </div>
      <div className="text-[28px] font-bold text-[#1e2330] leading-tight">
        {value}
      </div>
      <div className="text-[13px] text-gray-500">{label}</div>
    </motion.div>
  );
}

/* ── Main Dashboard ────────────────────────────────────── */
export default function Dashboard() {
  usePageMeta("Dashboard — Sociofy", "Your Sociofy creator dashboard — view key stats, recent posts, and audience growth at a glance.");
  const navigate = useNavigate();
  const { user, planTier } = useAuth();
  
  const [showWelcome, setShowWelcome] = useState(false);
  const [timeRange, setTimeRange] = useState<"weekly" | "monthly">("weekly");
  const [niche, setNiche] = useState("Creator");
  const [editingNiche, setEditingNiche] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Demo mode data — realistic mock data for pitch presentations
  const demoData = mockAnalyticsData;

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem("sociofy_has_seen_welcome");
    if (!hasSeenWelcome) {
      setTimeout(() => setShowWelcome(true), 600);
    }

    // Simulate API loading for a polished feel
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const closeWelcome = () => {
    setShowWelcome(false);
    localStorage.setItem("sociofy_has_seen_welcome", "true");
  };

  const data =
    timeRange === "weekly" ? demoData.weekly : demoData.monthly;
  const chartData = data.dates.map((d, i) => ({
    date: d,
    reach: data.reach[i],
    followers: data.followers[i],
  }));

  const reachTotal = demoData.totalReach;
  const followersTotal = demoData.totalFollowers;
  const engagementTotal = demoData.totalEngagement;
  const reachChange = 12.4;
  const followersChange = 8.2;
  const engagementChange = 15.7;

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-[1440px] mx-auto">
      <AnimatePresence>
        {showWelcome && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeWelcome}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-[#b8f53b]" />
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-[#1e2330] rounded-2xl flex items-center justify-center">
                  <span className="text-white text-3xl font-bold">👋</span>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-[#1e2330] text-center mb-3">
                Welcome to Sociofy, {user?.name?.split(" ")[0] || "Creator"}!
              </h2>
              <p className="text-[14px] text-gray-500 text-center mb-8 leading-relaxed">
                Your creator copilot is ready. Connect your socials, set up AutoDMs, and start growing your reach on autopilot.
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    closeWelcome();
                    navigate("/dashboard/settings");
                  }}
                  className="w-full bg-[#1e2330] text-white py-3.5 rounded-xl text-[14px] font-semibold hover:bg-black transition-colors"
                >
                  Connect Social Accounts
                </button>
                <button
                  onClick={closeWelcome}
                  className="w-full bg-gray-50 text-gray-600 py-3.5 rounded-xl text-[14px] font-medium hover:bg-gray-100 transition-colors"
                >
                  Explore Dashboard
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-4 sm:gap-6">
        {/* LEFT COLUMN */}
        <div className="space-y-4 sm:space-y-6">
          {/* Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {isLoading ? (
              <>
                <MetricSkeleton />
                <MetricSkeleton />
                <MetricSkeleton />
              </>
            ) : (
              <>
                <MetricCard
                  label="Total Reach"
                  value={formatNum(reachTotal)}
                  delta={`${Math.abs(reachChange)}%`}
                  icon={<IconGlobe size={18} />}
                  delay={0}
                  positive={reachChange >= 0}
                />
                <MetricCard
                  label="Total Followers"
                  value={formatNum(followersTotal)}
                  delta={`${Math.abs(followersChange)}%`}
                  icon={<IconUsers size={18} />}
                  delay={0.08}
                  positive={followersChange >= 0}
                />
                <MetricCard
                  label="Engagement"
                  value={formatNum(engagementTotal)}
                  delta={`${Math.abs(engagementChange)}%`}
                  icon={<IconMessageCircle size={18} />}
                  delay={0.16}
                  positive={engagementChange >= 0}
                />
              </>
            )}
          </div>

          {/* Growth chart */}
          {isLoading ? (
            <div className="bg-white rounded-[24px] p-6 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]">
              <Skeleton className="h-5 w-32 mb-5" />
              <Skeleton className="h-[200px] w-full" />
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="bg-white rounded-[24px] p-6 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-[15px] font-semibold text-[#1e2330]">
                  Reach Over Time
                </h3>
                <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
                  {(["weekly", "monthly"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setTimeRange(r)}
                      className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-all ${
                        timeRange === r
                          ? "bg-[#1e2330] text-white"
                          : "text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      {r === "weekly" ? "7 Days" : "30 Days"}
                    </button>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="reachGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#b8f53b" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#b8f53b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#9ca3af" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#9ca3af" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatNum}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #f0f0f0",
                      fontSize: 12,
                    }}
                    formatter={(v: number) => [formatNum(v), "Reach"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="reach"
                    stroke="#b8f53b"
                    strokeWidth={2.5}
                    fill="url(#reachGrad)"
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Platform leaderboard + Insights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {isLoading ? (
              <>
                <div className="bg-white rounded-[24px] p-6 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]">
                  <Skeleton className="h-5 w-40 mb-4" />
                  <div className="space-y-3">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
                <div className="bg-[#1e2330] rounded-[24px] p-7 shadow-[6px_6px_0px_0px_#b8f53b]">
                  <Skeleton className="h-5 w-32 mb-4 bg-white/10" />
                  <Skeleton className="h-12 w-24 mb-2 bg-white/10" />
                  <Skeleton className="h-3 w-40 bg-white/10" />
                </div>
              </>
            ) : (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.32 }}
                  className="bg-white rounded-[24px] p-6 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]"
                >
                  <h3 className="text-[15px] font-semibold text-[#1e2330] mb-4">
                    Platform Leaderboard
                  </h3>
                  <div className="space-y-3">
                    {platformLeaderboard.map((p, i) => (
                      <div key={p.platform} className="flex items-center gap-3">
                        <span className="text-[13px] text-gray-400 w-4">{i + 1}</span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[13px] font-medium text-gray-800">
                              {p.platform}
                            </span>
                            <div className="flex items-center gap-1">
                              {p.change >= 0 ? (
                                <IconTrendUp size={12} color="#10b981" />
                              ) : (
                                <IconTrendDown size={12} color="#ef4444" />
                              )}
                              <span
                                className={`text-[12px] font-medium ${
                                  p.change >= 0
                                    ? "text-emerald-500"
                                    : "text-red-400"
                                }`}
                              >
                                {Math.abs(p.change)}%
                              </span>
                            </div>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full bg-[#1e2330]"
                              style={{
                                width: `${(p.reach / 1_500_000) * 100}%`,
                              }}
                            />
                          </div>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            {formatNum(p.reach)} reach
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.38 }}
                  className="bg-[#1e2330] rounded-[24px] p-7 text-white shadow-[6px_6px_0px_0px_#b8f53b]"
                >
                  <h3 className="text-[15px] font-semibold mb-4">
                    Sociofy Insights
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="text-[36px] font-bold text-[#b8f53b]">
                        {formatNum(demoData.autoMdsSent)}
                      </div>
                      <p className="text-[13px] text-gray-400">
                        AutoDMs sent this month
                      </p>
                    </div>
                    <div className="w-full h-px bg-white/10" />
                    <div>
                      <div className="text-[36px] font-bold text-[#b8f53b]">
                        {demoData.hoursSaved}h
                      </div>
                      <p className="text-[13px] text-gray-400">
                        Creator hours saved
                      </p>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <div className="bg-white/10 rounded-lg px-3 py-1.5 text-center flex-1">
                        <div className="text-[18px] font-bold">3</div>
                        <div className="text-[11px] text-gray-400">Live posts</div>
                      </div>
                      <div className="bg-white/10 rounded-lg px-3 py-1.5 text-center flex-1">
                        <div className="text-[18px] font-bold">
                          2
                        </div>
                        <div className="text-[11px] text-gray-400">Active AutoDMs</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="space-y-4">
          {/* Creator profile */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-[24px] p-6 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[#1e2330] rounded-2xl flex items-center justify-center mb-3">
                <span className="text-white text-2xl font-bold uppercase">
                  {user?.name?.[0] || "C"}
                </span>
              </div>
              <div className="text-[16px] font-semibold text-[#1e2330]">
                {user?.name || "Creator"}
              </div>
              {editingNiche ? (
                <input
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  onBlur={() => setEditingNiche(false)}
                  autoFocus
                  className="text-[12px] text-gray-500 text-center border-b border-gray-300 outline-none mt-1 w-full"
                />
              ) : (
                <button
                  onClick={() => setEditingNiche(true)}
                  className="text-[12px] text-gray-500 mt-1 hover:text-gray-700 transition-colors"
                >
                  {niche}
                </button>
              )}
              <span className="mt-2 inline-flex items-center gap-1 bg-[#b8f53b] text-[#1e2330] text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                {planTier || "Pro"}
              </span>
            </div>
          </motion.div>

          {/* Onboarding checklist */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-[24px] p-6 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]"
          >
            <h3 className="text-[14px] font-semibold text-[#1e2330] mb-3">
              Getting Started
            </h3>
            <div className="space-y-2.5">
              {onboardingTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-2.5">
                  <div
                    className={`w-4 h-4 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center ${
                      task.done ? "bg-[#1e2330]" : "border-2 border-gray-200"
                    }`}
                  >
                    {task.done && (
                      <svg
                        width="8"
                        height="8"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="white"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                  <span
                    className={`text-[13px] ${
                      task.done
                        ? "text-gray-400 line-through"
                        : "text-gray-700"
                    }`}
                  >
                    {task.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 text-[11px] text-gray-400">
              {onboardingTasks.filter((t) => t.done).length}/
              {onboardingTasks.length} completed
            </div>
          </motion.div>

          {/* Quick actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.38 }}
            className="bg-white rounded-[24px] p-6 shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)]"
          >
            <h3 className="text-[14px] font-semibold text-[#1e2330] mb-3">
              Quick Actions
            </h3>
            <div className="space-y-1">
              {[
                {
                  path: "/dashboard/post",
                  label: "Post Everywhere",
                  Icon: IconUpload,
                },
                {
                  path: "/dashboard/autodm/new",
                  label: "New AutoDM",
                  Icon: IconZap,
                },
                {
                  path: "/dashboard/analytics",
                  label: "View Analytics",
                  Icon: IconAnalytics,
                },
              ].map(({ path, label, Icon }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left"
                >
                  <Icon size={16} color="#6b7280" />
                  <span className="text-[13px] font-medium text-gray-700">
                    {label}
                  </span>
                  <span className="ml-auto text-gray-300">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Plan Usage */}
          <PlanUsageWidget />
        </div>
      </div>
    </div>
  );
}
