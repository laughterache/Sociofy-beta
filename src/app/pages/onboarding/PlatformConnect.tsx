import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import OnboardingLayout from "../../layouts/OnboardingLayout";

interface Platform {
  id: string;
  name: string;
  emoji: string;
  color: string;
  forAutoDM?: boolean;
  description: string;
}

const PLATFORMS: Platform[] = [
  {
    id: "instagram",
    name: "Instagram",
    emoji: "📸",
    color: "#E1306C",
    forAutoDM: true,
    description: "Required for AutoDM automation",
  },
  {
    id: "tiktok",
    name: "TikTok",
    emoji: "🎵",
    color: "#000000",
    description: "Publish Reels & short-form videos",
  },
  {
    id: "youtube",
    name: "YouTube",
    emoji: "▶️",
    color: "#FF0000",
    description: "Upload long-form & shorts",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    emoji: "📌",
    color: "#BD081C",
    description: "Share pins & idea boards",
  },
  {
    id: "facebook",
    name: "Facebook",
    emoji: "👥",
    color: "#1877F2",
    description: "Reach your Facebook audience",
  },
];

type ConnectStatus = "idle" | "connecting" | "connected";

export default function PlatformConnect() {
  const navigate = useNavigate();
  const [statuses, setStatuses] = useState<Record<string, ConnectStatus>>(
    Object.fromEntries(PLATFORMS.map((p) => [p.id, "idle"]))
  );

  const connectedCount = Object.values(statuses).filter((s) => s === "connected").length;
  const instagramConnected = statuses["instagram"] === "connected";

  const handleConnect = (platformId: string) => {
    if (statuses[platformId] === "connected") return;

    setStatuses((prev) => ({ ...prev, [platformId]: "connecting" }));

    // Simulate OAuth flow (1.5 second delay)
    setTimeout(() => {
      setStatuses((prev) => ({ ...prev, [platformId]: "connected" }));
    }, 1500);
  };

  const handleContinue = () => {
    navigate("/dashboard");
  };

  const handleSkip = () => navigate("/dashboard");

  return (
    <OnboardingLayout step={3} onSkip={handleSkip}>
      <div className="w-full max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          {/* Header */}
          <div className="mb-6 text-center">
            <h1 className="text-[28px] font-black text-[#1e2330] leading-tight mb-2">
              Connect your platforms
            </h1>
            <p className="text-[14px] text-gray-500">
              Connect all your socials — publishing, AutoDM, and analytics all need them.
            </p>
          </div>

          {/* Platform cards */}
          <div className="space-y-3 mb-6">
            {PLATFORMS.map((platform, i) => {
              const status = statuses[platform.id];
              return (
                <motion.div
                  key={platform.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.3 }}
                  className={`flex items-center gap-4 bg-white rounded-2xl p-4 border-[2.5px] transition-all ${
                    platform.forAutoDM
                      ? "border-[#b8f53b] shadow-[3px_3px_0px_0px_#b8f53b]"
                      : "border-gray-200"
                  } ${status === "connected" ? "border-emerald-400" : ""}`}
                >
                  {/* Icon */}
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 border-[2px] border-gray-100"
                    style={{ background: platform.color + "18" }}
                  >
                    {platform.emoji}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-bold text-[#1e2330]">{platform.name}</p>
                      {platform.forAutoDM && (
                        <span className="text-[10px] font-black bg-[#b8f53b] text-[#1e2330] px-2 py-0.5 rounded-full">
                          AutoDM ⚡
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-gray-400 mt-0.5">{platform.description}</p>
                  </div>

                  {/* Connect button */}
                  <div className="flex-shrink-0">
                    <AnimatePresence mode="wait">
                      {status === "idle" && (
                        <motion.button
                          key="connect"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          onClick={() => handleConnect(platform.id)}
                          whileHover={{ y: -1, x: -1, boxShadow: "2px 2px 0px 0px #1e2330" }}
                          whileTap={{ y: 0, x: 0, boxShadow: "0px 0px 0px 0px #1e2330" }}
                          className="px-4 py-2 bg-[#1e2330] text-white text-[12px] font-bold rounded-xl border-[2px] border-[#1e2330] transition-all"
                        >
                          Connect
                        </motion.button>
                      )}
                      {status === "connecting" && (
                        <motion.div
                          key="spinner"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="w-8 h-8 rounded-full border-[3px] border-[#1e2330] border-t-transparent animate-spin"
                        />
                      )}
                      {status === "connected" && (
                        <motion.div
                          key="connected"
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl"
                        >
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span className="text-[12px] font-bold text-emerald-700">Connected</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Smart CTA based on what's connected */}
          <AnimatePresence>
            {connectedCount > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-4 bg-[#1e2330] border-[2px] border-[#1e2330] rounded-2xl text-white text-center"
              >
                <p className="text-[13px] font-semibold">
                  {instagramConnected
                    ? "🎉 Instagram connected — you're ready to set up AutoDM!"
                    : `✓ ${connectedCount} platform${connectedCount > 1 ? "s" : ""} connected — ready to publish!`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main CTA */}
          <motion.button
            onClick={handleContinue}
            disabled={connectedCount === 0}
            whileHover={connectedCount > 0 ? { y: -2, x: -2, boxShadow: "4px 4px 0px 0px #b8f53b" } : {}}
            whileTap={connectedCount > 0 ? { y: 0, x: 0, boxShadow: "0px 0px 0px 0px #b8f53b" } : {}}
            className={`w-full py-4 rounded-2xl text-[15px] font-black border-[3px] transition-all ${
              connectedCount > 0
                ? "bg-[#b8f53b] text-[#1e2330] border-[#1e2330] shadow-[3px_3px_0px_0px_#1e2330] cursor-pointer"
                : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
            }`}
          >
            {connectedCount === 0
              ? "Connect at least one platform to continue"
              : instagramConnected
              ? "Go to dashboard — set up AutoDM →"
              : "Go to dashboard — publish first post →"}
          </motion.button>

          {/* Skip */}
          <button
            onClick={handleSkip}
            className="w-full text-center text-[13px] text-gray-400 hover:text-gray-600 transition-colors mt-3 py-2"
          >
            I'll connect platforms later in Settings
          </button>
        </motion.div>
      </div>
    </OnboardingLayout>
  );
}
