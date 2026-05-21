// ═══════════════════════════════════════════════════════════
// InlineError — Reusable inline form validation error
// ═══════════════════════════════════════════════════════════

interface InlineErrorProps {
  message?: string | null;
  className?: string;
}

export default function InlineError({ message, className = "" }: InlineErrorProps) {
  if (!message) return null;

  return (
    <span
      className={`
        text-[12px] text-[#FF6B7A] font-medium mt-1 block
        animate-in fade-in slide-in-from-top-1 duration-200
        ${className}
      `}
    >
      {message}
    </span>
  );
}
