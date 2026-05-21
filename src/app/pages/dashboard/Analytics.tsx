import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  PlatformIcon,
  IconZap,
  IconBarChart,
  IconTrendUp,
} from "../../components/ui/Icons";
import { usePageMeta } from "../../../lib/usePageMeta";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { analyticsService, type AnalyticsSummary } from "../../../lib/api/analytics.service";
import { platformsService, type ConnectedPlatform } from "../../../lib/api/platforms.service";
import type { PlatformType } from "../../../lib/api/types";

const ALL_PLATFORMS = [
  { id: "instagram", label: "Instagram", color: "#E1306C" },
  { id: "youtube", label: "YouTube", color: "#FF0000" },
  { id: "tiktok", label: "TikTok", color: "#010101" },
  { id: "pinterest", label: "Pinterest", color: "#E60023" },
  { id: "facebook", label: "Facebook", color: "#1877F2" },
] as const;

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export default function Analytics() {
  usePageMeta("Analytics — Sociofy", "Track your reach, follower growth, and engagement across all connected social platforms.");
  const [activePlatform, setActivePlatform] = useState<PlatformType>("instagram");
  const [timeRange, setTimeRange] = useState<"weekly" | "monthly">("weekly");

  const [chartData, setChartData] = useState<{date: string, reach: number, followers: number, engagement: number}[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [connectedPlatforms, setConnectedPlatforms] = useState<ConnectedPlatform[]>([]);

  useEffect(() => {
    platformsService.getConnectedPlatforms()
      .then(p => { if (p) setConnectedPlatforms(p); })
      .catch(console.error);
  }, []);

  useEffect(() => {
    const days = timeRange === "weekly" ? 7 : 30;
    
    analyticsService.getDailyAnalytics(days, [activePlatform]).then(res => {
      // Ensure data is sorted by date ascending for the charts
      const sorted = [...res].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      setChartData(sorted.map(r => ({
        date: r.date.split("-").slice(1).join("/"), // MM/DD
        reach: r.reach || 0,
        followers: r.followers || 0,
        engagement: r.engagement_count || 0
      })));
    }).catch(console.error);

    analyticsService.getSummary(days).then(res => setSummary(res)).catch(console.error);

  }, [timeRange, activePlatform]);

  const platformTabs = ALL_PLATFORMS.map(p => ({
    ...p,
    connected: connectedPlatforms.some(cp => cp.platform === p.id && cp.status === 'connected'),
  }));

  const platform = platformTabs.find((p) => p.id === activePlatform)!;

  const platformStats = summary?.per_platform?.[activePlatform] || { reach: 0, followers: 0, engagement: 0 };
  const totalReach = platformStats.reach;
  const totalFollowers = platformStats.followers;
  const totalEngagement = platformStats.engagement;

  if (!platform.connected) {
    return (
      <div className="p-4 sm:p-6">
        <div className="flex gap-2 mb-4 sm:mb-6 overflow-x-auto pb-1">
          {platformTabs.map((p) => (
            <button key={p.id} onClick={() => setActivePlatform(p.id as PlatformType)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-medium whitespace-nowrap transition-all ${
                activePlatform === p.id ? "bg-[#1e2330] text-white" : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
              }`}>
              <PlatformIcon platform={p.id} size={15} color={activePlatform === p.id ? "white" : "#6b7280"} />
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-20 h-20 bg-[#b8f53b] rounded-2xl flex items-center justify-center mb-6 border-2 border-[#1e2330] shadow-[4px_4px_0px_0px_#1e2330]">
            <PlatformIcon platform={activePlatform} size={32} color="#1e2330" />
          </div>
          <h3 className="text-2xl font-black text-[#1e2330] mb-2 uppercase tracking-tight">{platform.label} not connected</h3>
          <p className="text-gray-500 text-[14px] mb-8 max-w-xs">Connect your {platform.label} account to unlock analytics, reach data, and growth insights.</p>
          <button className="bg-[#b8f53b] text-[#1e2330] px-8 py-3.5 rounded-xl font-black text-[15px] uppercase tracking-wide border-2 border-[#1e2330] shadow-[4px_4px_0px_0px_#1e2330] hover:translate-y-[-2px] hover:shadow-[4px_6px_0px_0px_#1e2330] transition-all">Connect {platform.label} →</button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {platformTabs.map((p) => (
          <button key={p.id} onClick={() => setActivePlatform(p.id as PlatformType)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-medium whitespace-nowrap transition-all ${
              activePlatform === p.id ? "bg-[#1e2330] text-white" : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
            }`}>
            <PlatformIcon platform={p.id} size={15} color={activePlatform === p.id ? "white" : "#6b7280"} />
            {p.label}
            {!p.connected && <span className="bg-[#b8f53b] text-[#1e2330] text-[10px] font-black px-1.5 py-0.5 rounded-md tracking-wide">Connect →</span>}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Total Reach", value: formatNum(totalReach), Icon: IconTrendUp, positive: true },
          { label: "Followers", value: formatNum(totalFollowers), Icon: IconBarChart, positive: true },
          { label: "Engagement", value: formatNum(totalEngagement), Icon: IconZap, positive: true },
        ].map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-white rounded-2xl p-5 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <s.Icon size={16} color="#9ca3af" />
              <span className="text-[13px] text-gray-500">{s.label}</span>
            </div>
            <div className="text-[28px] font-bold text-[#1e2330]">{s.value}</div>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl p-5 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-semibold text-[#1e2330]">Reach Trend</h3>
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
            {(["weekly", "monthly"] as const).map((r) => (
              <button key={r} onClick={() => setTimeRange(r)}
                className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-all ${timeRange === r ? "bg-[#1e2330] text-white" : "text-gray-500 hover:text-gray-800"}`}>
                {r === "weekly" ? "7 Days" : "30 Days"}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={platform.color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={platform.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={formatNum} />
            <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #f0f0f0", fontSize: 12 }} formatter={(v: number) => [formatNum(v), "Reach"]} />
            <Area type="monotone" dataKey="reach" stroke={platform.color} strokeWidth={2.5} fill="url(#areaGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl p-5 border border-gray-100">
        <h3 className="text-[15px] font-semibold text-[#1e2330] mb-4">New Followers</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #f0f0f0", fontSize: 12 }} />
            <Bar dataKey="followers" fill="#b8f53b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
