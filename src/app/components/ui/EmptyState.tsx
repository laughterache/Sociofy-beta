// ═══════════════════════════════════════════════════════════
// EmptyState — Shared reusable empty state component
// Brutalist Didasko style with icon, title, description, and CTA
// ═══════════════════════════════════════════════════════════

import { motion } from "motion/react";
import { Button } from "./button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  className?: string;
}

export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className = "",
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`
        flex flex-col items-center justify-center
        text-center px-6 py-16 rounded-2xl
        bg-white border-2 border-black
        shadow-[6px_6px_0_0_#000]
        ${className}
      `}
    >
      {icon && (
        <div className="w-16 h-16 rounded-full bg-[#FFEB3B] border-2 border-black flex items-center justify-center mb-4 shadow-[3px_3px_0_0_#000]">
          {icon}
        </div>
      )}

      <h3 className="text-xl font-bold text-[#1e2330] font-['Outfit'] mb-2">
        {title}
      </h3>

      <p className="text-sm text-[#5b6470] font-['Inter'] max-w-xs mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && (
        <Button
          asChild={!!actionHref}
          onClick={onAction}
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
          {actionHref ? (
            <a href={actionHref}>{actionLabel}</a>
          ) : (
            actionLabel
          )}
        </Button>
      )}
    </motion.div>
  );
}
