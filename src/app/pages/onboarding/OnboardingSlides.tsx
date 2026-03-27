import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import OnboardingLayout from "../../layouts/OnboardingLayout";

const SLIDES = [
  {
    emoji: "📡",
    tag: "Multi-Platform Publishing",
    title: "Upload once.\nPost everywhere.",
    desc: "Connect your Instagram, TikTok, YouTube, Pinterest, and Facebook. Hit publish once — Sociofy handles the rest simultaneously.",
    visual: (
      <div className="flex gap-3 justify-center mt-6 flex-wrap">
        {["IG", "TT", "YT", "🅿", "FB"].map((p, i) => (
          <motion.div
            key={p}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="w-12 h-12 bg-[#1e2330] border-[2px] border-[#1e2330] rounded-2xl flex items-center justify-center text-[#b8f53b] text-[12px] font-black shadow-[2px_2px_0px_0px_#b8f53b]"
          >
            {p}
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    emoji: "⚡",
    tag: "AutoDM Automation",
    title: "Set a keyword.\nDMs send themselves.",
    desc: "Someone comments \"link\" on your post — Sociofy instantly sends them your DM. Hundreds of conversations, zero manual effort.",
    visual: (
      <div className="mt-6 space-y-2">
        {[
          { label: "Comment: 'link'", chip: "Trigger", color: "bg-[#b8f53b] text-[#1e2330]" },
          { label: "→ Match keyword", chip: "Check", color: "bg-[#1e2330] text-white" },
          { label: "→ DM sent instantly", chip: "Action", color: "bg-[#b8f53b] text-[#1e2330]" },
        ].map((row, i) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.12 }}
            className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5"
          >
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${row.color}`}>{row.chip}</span>
            <span className="text-[13px] text-gray-700 font-medium">{row.label}</span>
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    emoji: "🔗",
    tag: "Everything Else",
    title: "One dashboard.\nAll of it.",
    desc: "Free link-in-bio at sociofy.bio/@you. Unified analytics across all platforms. AI-generated captions. Everything in one place.",
    visual: (
      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { label: "Link in Bio", sub: "sociofy.bio/@you", icon: "🔗" },
          { label: "Analytics", sub: "All platforms", icon: "📊" },
          { label: "AI Captions", sub: "Per platform", icon: "✨" },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="bg-[#1e2330] border-[2px] border-[#1e2330] rounded-2xl p-3 text-center shadow-[2px_2px_0px_0px_#b8f53b]"
          >
            <div className="text-2xl mb-1">{item.icon}</div>
            <p className="text-white text-[11px] font-bold">{item.label}</p>
            <p className="text-gray-500 text-[10px] mt-0.5">{item.sub}</p>
          </motion.div>
        ))}
      </div>
    ),
  },
];

export default function OnboardingSlides() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = (index: number) => {
    if (index === current) return;
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const next = () => {
    if (current < SLIDES.length - 1) {
      setDirection(1);
      setCurrent((c) => c + 1);
    } else {
      navigate("/onboarding/connect");
    }
  };

  const handleSkip = () => navigate("/onboarding/connect");

  const slide = SLIDES[current];

  return (
    <OnboardingLayout step={2} onSkip={handleSkip}>
      <div className="w-full max-w-md">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 40 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="bg-white border-[3px] border-[#1e2330] rounded-3xl p-8 shadow-[6px_6px_0px_0px_#1e2330]">
              {/* Icon */}
              <div className="w-14 h-14 bg-[#b8f53b] border-[3px] border-[#1e2330] rounded-2xl flex items-center justify-center mb-4 shadow-[3px_3px_0px_0px_#1e2330] text-2xl">
                {slide.emoji}
              </div>

              {/* Tag */}
              <span className="inline-block text-[11px] font-black uppercase tracking-wider text-gray-400 border border-gray-200 rounded-full px-3 py-1 mb-3">
                {slide.tag}
              </span>

              {/* Title */}
              <h2 className="text-[26px] font-black text-[#1e2330] leading-tight whitespace-pre-line mb-2">
                {slide.title}
              </h2>

              {/* Description */}
              <p className="text-[14px] text-gray-500 leading-relaxed">
                {slide.desc}
              </p>

              {/* Visual */}
              {slide.visual}

              {/* Slide dots */}
              <div className="flex items-center justify-center gap-2 mt-6">
                {SLIDES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === current ? "w-6 bg-[#1e2330]" : "w-2 bg-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* CTA */}
        <div className="mt-5">
          <motion.button
            onClick={next}
            whileHover={{ y: -2, x: -2, boxShadow: "4px 4px 0px 0px #b8f53b" }}
            whileTap={{ y: 0, x: 0, boxShadow: "0px 0px 0px 0px #b8f53b" }}
            className="w-full py-4 bg-[#1e2330] text-white rounded-2xl text-[15px] font-black border-[3px] border-[#1e2330] shadow-[3px_3px_0px_0px_#b8f53b] transition-all"
          >
            {current < SLIDES.length - 1 ? "Next →" : "Connect your platforms →"}
          </motion.button>
        </div>
      </div>
    </OnboardingLayout>
  );
}
