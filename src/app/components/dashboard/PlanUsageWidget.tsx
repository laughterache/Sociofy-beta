import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { postsService } from "../../../lib/api/posts.service";
import { captionsService } from "../../../lib/api/captions.service";
import { autodmService } from "../../../lib/api/autodm.service";
import { IconImage, IconMessageCircle, IconZap, IconArrowRight } from "../../components/ui/Icons";

interface UsageData {
  posts: { count: number; limit: number | null; remaining: number | null };
  captions: { used: number; limit: number | null; remaining: number | null };
  dms: { count: number };
}

function ProgressBar({ used, limit }: { used: number; limit: number | null }) {
  if (!limit || limit === Infinity) return null;
  const pct = Math.min(100, (used / limit) * 100);
  const color = pct > 90 ? "bg-red-500" : pct > 70 ? "bg-amber-500" : "bg-[#b8f53b]";
  return (
    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-2">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={`h-full rounded-full ${color}`}
      />
    </div>
  );
}

export default function PlanUsageWidget() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      postsService.getMonthlyCount().catch(() => ({ count: 0, limit: null, remaining: null })),
      captionsService.getCredits().catch(() => ({ used: 0, limit: null, remaining: null })),
      autodmService.getMonthlyDMCount().catch(() => ({ count: 0 })),
    ])
      .then(([posts, captions, dms]) => {
        setUsage({ posts, captions, dms });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse">
        <div className="h-4 bg-gray-100 rounded w-1/3 mb-4" />
        <div className="space-y-3">
          <div className="h-10 bg-gray-100 rounded" />
          <div className="h-10 bg-gray-100 rounded" />
          <div className="h-10 bg-gray-100 rounded" />
        </div>
      </div>
    );
  }

  if (!usage) return null;

  const items = [
    {
      label: "Posts",
      icon: <IconImage size={16} color="#1e2330" />,
      used: usage.posts.count,
      limit: usage.posts.limit,
      remaining: usage.posts.remaining,
      href: "/dashboard/post",
    },
    {
      label: "AI Captions",
      icon: <IconMessageCircle size={16} color="#1e2330" />,
      used: usage.captions.used,
      limit: usage.captions.limit,
      remaining: usage.captions.remaining,
      href: "/dashboard/post",
    },
    {
      label: "AutoDMs",
      icon: <IconZap size={16} color="#1e2330" />,
      used: usage.dms.count,
      limit: null,
      remaining: null,
      href: "/dashboard/autodm",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-5 border border-gray-100"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[14px] font-semibold text-[#1e2330]">Plan Usage</h3>
        <a href="/dashboard/settings" className="text-[12px] text-gray-400 hover:text-[#1e2330] transition-colors flex items-center gap-1">
          Manage <IconArrowRight size={12} />
        </a>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.label} className="group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#eefee5] rounded-lg flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-[13px] font-medium text-[#1e2330]">{item.label}</span>
              </div>
              <span className="text-[12px] text-gray-500">
                {item.limit ? (
                  <>
                    <span className="font-semibold text-[#1e2330]">{item.used}</span>
                    <span className="text-gray-300"> / </span>
                    <span>{item.limit}</span>
                  </>
                ) : (
                  <span className="font-semibold text-[#1e2330]">{item.used} sent</span>
                )}
              </span>
            </div>
            {item.limit && <ProgressBar used={item.used} limit={item.limit} />}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
