import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import OnboardingLayout from "../../layouts/OnboardingLayout";

import { bioService } from "../../../lib/api/bio.service";

type CheckState = "idle" | "checking" | "available" | "taken" | "invalid";

function validateUsername(value: string): CheckState {
  if (value.length === 0) return "idle";
  if (value.length < 3) return "invalid";
  if (value.length > 30) return "invalid";
  if (!/^[a-zA-Z0-9_]+$/.test(value)) return "invalid";
  return "idle";
}

export default function UsernameClaim() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [checkState, setCheckState] = useState<CheckState>("idle");
  const [debounceId, setDebounceId] = useState<ReturnType<typeof setTimeout> | null>(null);

  const [claiming, setClaiming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleChange = useCallback((val: string) => {
    const trimmed = val.replace(/\s/g, "").toLowerCase();
    setUsername(trimmed);
    setErrorMsg(null);

    if (debounceId) clearTimeout(debounceId);

    const formatState = validateUsername(trimmed);
    if (formatState === "invalid" || trimmed.length === 0) {
      setCheckState(formatState);
      return;
    }

    setCheckState("checking");
    const id = setTimeout(async () => {
      try {
        const res = await bioService.checkUsername(trimmed);
        if (res.available) {
          setCheckState("available");
        } else {
          setCheckState("taken");
          setErrorMsg(res.message);
        }
      } catch (err: any) {
        setCheckState("invalid");
        setErrorMsg(err.message || "Failed to check availability");
      }
    }, 500);
    setDebounceId(id);
  }, [debounceId]);

  const handleContinue = async () => {
    if (checkState === "available" && !claiming) {
      setClaiming(true);
      try {
        await bioService.claimUsername({ username });
        navigate("/onboarding/tour");
      } catch (err: any) {
        setCheckState("invalid");
        setErrorMsg(err.message || "Something went wrong.");
      } finally {
        setClaiming(false);
      }
    }
  };

  const handleSkip = () => navigate("/onboarding/tour");

  const statusColor = {
    idle: "border-gray-300",
    checking: "border-[#b8f53b]",
    available: "border-[#b8f53b]",
    taken: "border-red-400",
    invalid: "border-red-400",
  }[checkState];

  return (
    <OnboardingLayout step={1} onSkip={handleSkip}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        {/* Card */}
        <div className="bg-white border-[3px] border-[#1e2330] rounded-3xl p-8 shadow-[6px_6px_0px_0px_#1e2330]">
          {/* Icon */}
          <div className="w-14 h-14 bg-[#b8f53b] border-[3px] border-[#1e2330] rounded-2xl flex items-center justify-center mb-6 shadow-[3px_3px_0px_0px_#1e2330]">
            <span className="text-[#1e2330] text-2xl">🔗</span>
          </div>

          <h1 className="text-[28px] font-black text-[#1e2330] leading-tight mb-2">
            Claim your link
          </h1>
          <p className="text-[14px] text-gray-500 mb-8 leading-relaxed">
            Your public bio page lives at this address. Share it everywhere.
          </p>

          {/* Input */}
          <div className="mb-2">
            <div className={`flex items-center border-[2px] rounded-2xl overflow-hidden transition-all ${statusColor} bg-gray-50 focus-within:bg-white`}>
              <span className="px-4 py-3.5 text-[14px] font-semibold text-gray-400 border-r-[2px] border-gray-200 bg-gray-100 whitespace-nowrap flex-shrink-0">
                sociofy.bio/@
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="yourname"
                autoFocus
                className="flex-1 px-4 py-3.5 text-[15px] font-semibold text-[#1e2330] outline-none bg-transparent"
                onKeyDown={(e) => e.key === "Enter" && handleContinue()}
              />
              <div className="px-3 flex-shrink-0">
                <AnimatePresence mode="wait">
                  {(checkState === "checking" || claiming) && (
                    <motion.div
                      key="spin"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-5 h-5 rounded-full border-2 border-[#b8f53b] border-t-transparent animate-spin"
                    />
                  )}
                  {checkState === "available" && !claiming && (
                    <motion.span
                      key="check"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="text-[#b8f53b] text-xl"
                    >
                      ✓
                    </motion.span>
                  )}
                  {(checkState === "taken" || checkState === "invalid") && !claiming && (
                    <motion.span
                      key="error"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="text-red-400 text-xl"
                    >
                      ✕
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Status message */}
          <div className="h-5 mb-5 flex items-center">
            <AnimatePresence mode="wait">
              {checkState === "available" && (
                <motion.p
                  key="avail"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[12px] text-emerald-600 font-semibold"
                >
                  ✓ Available! This username is yours.
                </motion.p>
              )}
              {checkState === "taken" && (
                <motion.p
                  key="taken"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[12px] text-red-500 font-semibold"
                >
                  {errorMsg || "Already taken. Try another."}
                </motion.p>
              )}
              {checkState === "invalid" && username.length > 0 && (
                <motion.p
                  key="invalid"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[12px] text-red-500 font-semibold"
                >
                  {errorMsg || (username.length < 3
                    ? "Minimum 3 characters."
                    : "Only letters, numbers, and underscores allowed.")}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* CTA */}
          <motion.button
            disabled={checkState !== "available" || claiming}
            onClick={handleContinue}
            whileHover={checkState === "available" ? { y: -2, x: -2, boxShadow: "4px 4px 0px 0px #b8f53b" } : {}}
            whileTap={checkState === "available" ? { y: 0, x: 0, boxShadow: "0px 0px 0px 0px #b8f53b" } : {}}
            className={`w-full py-4 rounded-2xl text-[15px] font-black border-[3px] border-[#1e2330] transition-all ${
              checkState === "available"
                ? "bg-[#1e2330] text-white cursor-pointer shadow-[3px_3px_0px_0px_#b8f53b]"
                : "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
            }`}
          >
            Claim @{username || "yourname"} →
          </motion.button>

          {/* Notice */}
          <p className="text-[11px] text-gray-400 text-center mt-4 leading-relaxed">
            Choose carefully — your username cannot be changed without contacting support.
          </p>
        </div>
      </motion.div>
    </OnboardingLayout>
  );
}
