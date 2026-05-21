// ═══════════════════════════════════════════════════════════
// PlanLimitError — Upgrade prompt when user hits plan cap
// Brutalist style with clear upgrade CTA
// ═══════════════════════════════════════════════════════════

import { motion } from "motion/react";
import { Button } from "./button";

interface PlanLimitErrorProps {
  resource: string; // e.g. "posts", "automations", "bio links"
  current: number;
  limit: number;
  plan: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}

export default function PlanLimitError({
  resource,
  current,
  limit,
  plan,
  actionLabel = "Upgrade Plan",
  actionHref = "/dashboard/settings",
  className = "",
}: PlanLimitErrorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`
        flex flex-col items-center justify-center
        text-center px-6 py-10 rounded-2xl
        bg-[#FFEB3B] border-2 border-black
        shadow-[6px_6px_0_0_#000]
        ${className}
      `}
    >
      <div className="w-14 h-14 rounded-full bg-white border-2 border-black flex items-center justify-center mb-3 shadow-[3px_3px_0_0_#000]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e2330" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>

      <h3 className="text-lg font-bold text-[#1e2330] font-['Outfit'] mb-1">
        You've reached your {resource} limit
      </h3>

      <p className="text-sm text-[#1e2330]/80 font-['Inter'] mb-1">
        {current} / {limit} {resource} used on the <strong className="font-bold">{plan}</strong> plan.
      </p>

      <p className="text-sm text-[#1e2330]/70 font-['Inter'] max-w-xs mb-4 leading-relaxed">
        Upgrade to unlock more {resource} and advanced features.
      </p>

      <Button
        asChild
        className="
          bg-[#1e2330] text-white
          border-2 border-black
          shadow-[4px_4px_0_0_#000]
          hover:shadow-[2px_2px_0_0_#000]
          hover:translate-x-[2px] hover:translate-y-[2px]
          transition-all
          font-['Outfit'] font-semibold
          rounded-xl
        "
      >
        <a href={actionHref}>{actionLabel}</a>
      </Button>
    </motion.div>
  );
}
