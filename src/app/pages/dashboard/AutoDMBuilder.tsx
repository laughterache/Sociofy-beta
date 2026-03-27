import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { postsService } from "../../../lib/api/posts.service";
import { autodmService } from "../../../lib/api/autodm.service";
import type { Post } from "../../../lib/api/types";
import { IconZap, IconMessageCircle, IconMail, IconBio, IconClose, IconPlus } from "../../components/ui/Icons";

const TRIGGER_TYPES = [
  { id: "comment", label: "Comment on Post", Icon: IconMessageCircle, desc: "Someone comments on your post or Reel" },
  { id: "story_reply", label: "Story Reply", Icon: IconBio, desc: "Someone replies to your story" },
  { id: "incoming_dm", label: "Incoming DM", Icon: IconMail, desc: "Someone sends you a direct message" },
  { id: "live_comment", label: "Live Stream", Icon: IconZap, desc: "Someone comments on your live stream" },
];

const STEPS = ["Trigger", "Keywords", "Message", "Review"] as const;

export default function AutoDMBuilder() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [trigger, setTrigger] = useState("");
  const [targetType, setTargetType] = useState<"all" | "specific">("all");
  const [selectedPost, setSelectedPost] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState("");
  const [dmMessage, setDmMessage] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [enableCommentReply, setEnableCommentReply] = useState(false);
  const [commentReply, setCommentReply] = useState("");
  const [launching, setLaunching] = useState(false);
  const [launched, setLaunched] = useState(false);

  const [postedPosts, setPostedPosts] = useState<Post[]>([]);

  useEffect(() => {
    postsService.listPosts(1, 100).then(res => {
      setPostedPosts(res.data.filter(p => p.status === 'completed' || p.status === 'partial'));
    }).catch(console.error);
  }, []);

  const addKeyword = () => {
    const k = keywordInput.trim();
    if (k && !keywords.includes(k)) { setKeywords((prev) => [...prev, k]); setKeywordInput(""); }
  };

  const launch = async () => {
    setLaunching(true);
    try {
      await autodmService.createAutomation({
        post_id: targetType === 'specific' ? selectedPost : 'all',
        trigger_type: trigger as any,
        trigger_keyword: keywords[0] || undefined, 
        reply_message: dmMessage,
        reply_comment: enableCommentReply && commentReply ? commentReply : null,
        button_text: buttonText || null,
        button_url: buttonUrl || null
      });
      setLaunched(true);
    } catch (e) {
      console.error(e);
    } finally {
      setLaunching(false);
    }
  };

  if (launched) {
    return (
      <div className="p-6 max-w-xl mx-auto flex flex-col items-center text-center py-20">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}
          className="w-20 h-20 bg-[#b8f53b] rounded-full flex items-center justify-center mb-5">
          <IconZap size={36} color="#1e2330" />
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-3xl font-bold text-[#1e2330] mb-2">AutoDM is Live!</motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="text-gray-500 mb-8">Your automation is active and monitoring for triggers.</motion.p>
        <div className="flex gap-3">
          <button onClick={() => navigate("/dashboard/autodm")} className="bg-[#1e2330] text-white px-6 py-3 rounded-xl font-medium text-[14px]">View Insights</button>
          <button onClick={() => navigate("/dashboard")} className="bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-medium text-[14px]">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold transition-all ${i < step ? "bg-[#b8f53b] text-[#1e2330]" : i === step ? "bg-[#1e2330] text-white" : "bg-gray-100 text-gray-400"}`}>
              {i < step ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> : i + 1}
            </div>
            <span className={`text-[13px] font-medium ${i === step ? "text-[#1e2330]" : "text-gray-400"}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`w-10 h-px mx-2 ${i < step ? "bg-[#b8f53b]" : "bg-gray-200"}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="trigger" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-4">
            <h2 className="text-2xl font-bold text-[#1e2330]">Choose your trigger</h2>
            <p className="text-gray-500 text-[14px]">What event should start the AutoDM sequence?</p>
            <div className="grid grid-cols-2 gap-3">
              {TRIGGER_TYPES.map((t) => (
                <motion.button key={t.id} whileTap={{ scale: 0.97 }} onClick={() => setTrigger(t.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${trigger === t.id ? "border-[#1e2330] bg-[#1e2330] text-white" : "border-gray-100 bg-white hover:border-gray-200"}`}>
                  <t.Icon size={22} color={trigger === t.id ? "white" : "#6b7280"} className="mb-2" />
                  <p className={`text-[14px] font-semibold mb-1 ${trigger === t.id ? "text-white" : "text-[#1e2330]"}`}>{t.label}</p>
                  <p className={`text-[12px] ${trigger === t.id ? "text-gray-300" : "text-gray-500"}`}>{t.desc}</p>
                </motion.button>
              ))}
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-100">
              <p className="text-[14px] font-semibold text-[#1e2330] mb-3">Apply automation to</p>
              <div className="flex gap-3">
                {[["all", "All posts"], ["specific", "Specific post"]].map(([val, label]) => (
                  <button key={val} onClick={() => setTargetType(val as "all" | "specific")}
                    className={`flex-1 py-2.5 rounded-xl text-[13px] font-medium transition-all ${targetType === val ? "bg-[#1e2330] text-white" : "bg-gray-100 text-gray-600"}`}>
                    {label}
                  </button>
                ))}
              </div>
              {targetType === "specific" && (
                <select value={selectedPost} onChange={(e) => setSelectedPost(e.target.value)}
                  className="mt-3 w-full bg-gray-50 rounded-xl p-3 text-[13px] text-gray-700 outline-none border border-gray-100 focus:border-gray-300">
                  <option value="">Select a post…</option>
                  {postedPosts.map((p) => <option key={p.id} value={p.id}>{p.content_text ? p.content_text.slice(0, 60) : 'Media only post'}…</option>)}
                </select>
              )}
            </div>
            <button onClick={() => setStep(1)} disabled={!trigger} className="w-full bg-[#1e2330] text-white py-4 rounded-2xl text-[15px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed">Continue →</button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="keywords" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-4">
            <h2 className="text-2xl font-bold text-[#1e2330]">Set keyword triggers</h2>
            <p className="text-gray-500 text-[14px]">The AutoDM fires when a comment matches any of these keywords. Leave empty to trigger on any comment.</p>
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <div className="flex gap-2 mb-3">
                <input value={keywordInput} onChange={(e) => setKeywordInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addKeyword()}
                  placeholder="e.g. link, guide, free…"
                  className="flex-1 bg-gray-50 rounded-xl px-4 py-2.5 text-[14px] outline-none border border-gray-100 focus:border-gray-300" />
                <button onClick={addKeyword} className="flex items-center gap-1 bg-[#1e2330] text-white px-4 py-2.5 rounded-xl text-[13px] font-medium">
                  <IconPlus size={14} /> Add
                </button>
              </div>
              {keywords.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {keywords.map((k) => (
                    <span key={k} className="bg-[#1e2330] text-white text-[12px] px-3 py-1 rounded-full flex items-center gap-1.5">
                      {k}
                      <button onClick={() => setKeywords((prev) => prev.filter((x) => x !== k))} className="text-gray-400 hover:text-white">
                        <IconClose size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              ) : <p className="text-[13px] text-gray-400 italic">Any comment will trigger the AutoDM</p>}
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[14px] font-semibold text-[#1e2330]">Comment auto-reply</p>
                  <p className="text-[12px] text-gray-500">Reply publicly on the comment before sending the DM</p>
                </div>
                <button onClick={() => setEnableCommentReply((v) => !v)}
                  className={`w-10 h-6 rounded-full transition-colors ${enableCommentReply ? "bg-[#1e2330]" : "bg-gray-200"} relative`}>
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${enableCommentReply ? "left-5" : "left-1"}`} />
                </button>
              </div>
              {enableCommentReply && (
                <textarea value={commentReply} onChange={(e) => setCommentReply(e.target.value)} placeholder="Check your DMs!" className="w-full h-20 bg-gray-50 rounded-xl p-3 text-[13px] outline-none border border-gray-100 focus:border-gray-300 resize-none" />
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(0)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-2xl text-[14px] font-medium">← Back</button>
              <button onClick={() => setStep(2)} className="flex-1 bg-[#1e2330] text-white py-3 rounded-2xl text-[14px] font-semibold">Continue →</button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="message" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-4">
            <h2 className="text-2xl font-bold text-[#1e2330]">Compose your DM</h2>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-4">
              <div>
                <label className="text-[13px] font-medium text-gray-600 mb-1.5 block">Message</label>
                <textarea value={dmMessage} onChange={(e) => setDmMessage(e.target.value)} placeholder="Hey! Thanks for the comment. Here's the link you asked for" className="w-full h-28 bg-gray-50 rounded-xl p-3 text-[14px] outline-none border border-gray-100 focus:border-gray-300 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] font-medium text-gray-600 mb-1.5 block">Button label (optional)</label>
                  <input value={buttonText} onChange={(e) => setButtonText(e.target.value)} placeholder="View my guide" className="w-full bg-gray-50 rounded-xl px-3 py-2.5 text-[13px] outline-none border border-gray-100 focus:border-gray-300" />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-gray-600 mb-1.5 block">Button URL (optional)</label>
                  <input value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)} placeholder="https://yourlink.com" className="w-full bg-gray-50 rounded-xl px-3 py-2.5 text-[13px] outline-none border border-gray-100 focus:border-gray-300" />
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-2xl text-[14px] font-medium">← Back</button>
              <button onClick={() => setStep(3)} disabled={!dmMessage} className="flex-1 bg-[#1e2330] text-white py-3 rounded-2xl text-[14px] font-semibold disabled:opacity-40">Continue →</button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="review" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-4">
            <h2 className="text-2xl font-bold text-[#1e2330]">Review automation</h2>
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <p className="text-[13px] font-semibold text-gray-500 uppercase tracking-wide mb-4">Automation Flow</p>
              <div className="flex flex-col items-center">
                {[
                  { Icon: IconMessageCircle, label: TRIGGER_TYPES.find((t) => t.id === trigger)?.label || "Trigger", sub: keywords.length > 0 ? `Keywords: ${keywords.join(", ")}` : "Any comment" },
                  ...(enableCommentReply ? [{ Icon: IconMessageCircle, label: "Auto comment reply", sub: commentReply.slice(0, 40) || "Sent…" }] : []),
                  { Icon: IconMail, label: "AutoDM sent", sub: dmMessage.slice(0, 60) + (dmMessage.length > 60 ? "…" : "") },
                  ...(buttonText ? [{ Icon: IconBio, label: "Link button", sub: buttonText }] : []),
                ].map((node, i) => (
                  <div key={i} className="flex flex-col items-center w-full">
                    {i > 0 && <div className="w-px h-5 bg-gray-200" />}
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                      className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 w-full max-w-sm flex items-center gap-3">
                      <node.Icon size={18} color="#6b7280" />
                      <div>
                        <p className="text-[13px] font-semibold text-[#1e2330]">{node.label}</p>
                        <p className="text-[11px] text-gray-500">{node.sub}</p>
                      </div>
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-2xl text-[14px] font-medium">← Back</button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={launch} disabled={launching}
                className="flex-1 bg-[#b8f53b] text-[#1e2330] py-3 rounded-2xl text-[15px] font-bold flex items-center justify-center gap-2">
                {launching ? (
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
                  </motion.span>
                ) : <IconZap size={16} />}
                {launching ? "Starting…" : "Start Automation"}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
