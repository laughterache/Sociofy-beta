import { Link } from "react-router";
import { motion } from "motion/react";

interface OnboardingLayoutProps {
  children: React.ReactNode;
  step: 1 | 2 | 3;
  onSkip?: () => void;
  showSkip?: boolean;
}

const STEPS = 3;

export default function OnboardingLayout({
  children,
  step,
  onSkip,
  showSkip = true,
}: OnboardingLayoutProps) {
  return (
    <div className="min-h-screen bg-[#eff0ec] flex flex-col font-['Figtree',sans-serif]">
      {/* Top bar */}
      <header className="flex items-center justify-between px-8 py-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#1e2330] rounded-lg flex items-center justify-center">
            <span className="text-[#b8f53b] font-black text-[14px]">S</span>
          </div>
          <span className="text-[#1e2330] font-black text-[18px] tracking-tight">
            Sociofy
          </span>
        </Link>

        {showSkip && onSkip && (
          <button
            onClick={onSkip}
            className="text-[13px] text-gray-500 hover:text-gray-800 transition-colors font-medium"
          >
            Skip for now →
          </button>
        )}
      </header>

      {/* Step dots */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {Array.from({ length: STEPS }).map((_, i) => (
          <motion.div
            key={i}
            animate={{
              width: i + 1 === step ? 24 : 8,
              backgroundColor: i + 1 === step ? "#1e2330" : i + 1 < step ? "#b8f53b" : "#d1d5db",
            }}
            transition={{ duration: 0.3 }}
            className="h-2 rounded-full"
          />
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 pb-8">
        {children}
      </div>
    </div>
  );
}
