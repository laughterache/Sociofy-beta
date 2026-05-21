import { motion } from "motion/react";

export default function AppLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#eff0ec]">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex flex-col items-center gap-4"
      >
        {/* Branded loader */}
        <div className="relative">
          <div className="w-16 h-16 bg-[#1e2330] rounded-2xl flex items-center justify-center">
            <span className="text-[#b8f53b] text-2xl font-bold">S</span>
          </div>
          <motion.div
            className="absolute inset-0 rounded-2xl border-2 border-[#b8f53b]"
            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-[13px] text-gray-500 font-medium"
        >
          Loading Sociofy...
        </motion.p>
      </motion.div>
    </div>
  );
}
