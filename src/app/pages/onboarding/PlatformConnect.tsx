import { useState } from "react";
import { motion } from "motion/react";
import { platformsService } from "../../../lib/api/platforms.service";
import { PlatformIcon } from "../../components/ui/Icons";
import { usePageMeta } from "../../../lib/usePageMeta";

const PLATFORMS = [
  { id: "instagram", label: "Instagram", desc: "Share photos and stories", color: "#E1306C" },
  { id: "tiktok", label: "TikTok", desc: "Short-form video content", color: "#010101" },
  { id: "youtube", label: "YouTube", desc: "Long-form video platform", color: "#FF0000" },
  { id: "pinterest", label: "Pinterest", desc: "Visual discovery engine", color: "#E60023" },
  { id: "facebook", label: "Facebook", desc: "Social networking", color: "#1877F2" },
  { id: "twitter", label: "X (Twitter)", desc: "Real-time updates", color: "#000000" },
];

export default function PlatformConnect() {
  usePageMeta("Connect Platforms — Sociofy", "Connect your social media accounts to start publishing everywhere from one place.");
  const [connecting, setConnecting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleConnect(platformId: string) {
    try {
      setConnecting(platformId);
      setError(null);
      const { url } = await platformsService.initiateOAuth(platformId);
      window.location.href = url;
    } catch (err) {
      setConnecting(null);
      setError(err instanceof Error ? err.message : `Failed to connect ${platformId}. Please try again.`);
    }
  }

  return (
    <div className="min-h-screen bg-[#f9faf6] flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#FFEB3B] rounded-2xl border-2 border-black flex items-center justify-center mx-auto mb-4 shadow-[4px_4px_0_0_#000]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1e2330" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-[#1e2330] font-['Outfit'] mb-2">
            Connect Your Platforms
          </h1>
          <p className="text-[14px] text-gray-500">
            Link your social accounts to publish everywhere from one place
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border-2 border-red-200 rounded-xl p-4 text-center">
            <p className="text-[13px] text-red-600 font-medium">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-[12px] text-red-500 underline mt-1"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="space-y-3">
          {PLATFORMS.map((platform) => (
            <motion.button
              key={platform.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleConnect(platform.id)}
              disabled={connecting === platform.id}
              className="w-full bg-white rounded-2xl border-2 border-gray-100 p-4 flex items-center gap-4 hover:border-[#1e2330] hover:shadow-[4px_4px_0_0_#000] transition-all disabled:opacity-50"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: platform.color + "15" }}
              >
                <PlatformIcon platform={platform.id} size={24} color={platform.color} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-[14px] font-bold text-[#1e2330]">{platform.label}</p>
                <p className="text-[12px] text-gray-500">{platform.desc}</p>
              </div>
              <div className="text-[13px] font-bold text-[#1e2330]">
                {connecting === platform.id ? (
                  <div className="w-5 h-5 border-2 border-[#1e2330] border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Connect →"
                )}
              </div>
            </motion.button>
          ))}
        </div>

        <p className="text-center text-[12px] text-gray-400 mt-6">
          You can connect more platforms later from Settings
        </p>
      </motion.div>
    </div>
  );
}
