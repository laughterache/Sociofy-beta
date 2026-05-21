// ═══════════════════════════════════════════════════════════
// ErrorState — Shared reusable error state component
// Friendly, actionable error UI with retry CTA
// ═══════════════════════════════════════════════════════════

import { motion } from "motion/react";
import { Button } from "./button";

interface ErrorStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onRetry?: () => void;
  error?: Error | unknown;
  className?: string;
}

export default function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load your data. Try again in a moment.",
  actionLabel = "Try Again",
  onRetry,
  error,
  className = "",
}: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`
        flex flex-col items-center justify-center
        text-center px-6 py-12 rounded-2xl
        bg-white border-2 border-[#FF6B7A]
        shadow-[6px_6px_0_0_#FF6B7A]
        ${className}
      `}
    >
      <div className="w-14 h-14 rounded-full bg-[#FF6B7A]/10 border-2 border-[#FF6B7A] flex items-center justify-center mb-4 shadow-[3px_3px_0_0_#FF6B7A]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FF6B7A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>

      <h3 className="text-lg font-bold text-[#1e2330] font-['Outfit'] mb-2">
        {title}
      </h3>

      <p className="text-sm text-[#5b6470] font-['Inter'] max-w-xs mb-2 leading-relaxed">
        {description}
      </p>

      {error && (
        <p className="text-[11px] text-gray-400 mb-4 font-mono">
          {error instanceof Error ? error.message : String(error)}
        </p>
      )}

      {onRetry && (
        <Button
          onClick={onRetry}
          className="
            bg-[#FF6B7A] text-white
            border-2 border-black
            shadow-[4px_4px_0_0_#000]
            hover:shadow-[2px_2px_0_0_#000]
            hover:translate-x-[2px] hover:translate-y-[2px]
            transition-all
            font-['Outfit'] font-semibold
            rounded-xl
          "
        >
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}
