import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { postsService } from "../../../lib/api/posts.service";
import { autodmService } from "../../../lib/api/autodm.service";
import type { Post } from "../../../lib/api/types";
import { IconZap, IconMessageCircle, IconMail, IconBio, IconClose, IconPlus } from "../../components/ui/Icons";
import ErrorState from "../../components/ui/ErrorState";
import { CardSkeleton } from "../../components/ui/DashboardSkeleton";
import { usePageMeta } from "../../../lib/usePageMeta";

type TriggerType = "keyword" | "new_follower" | "mention" | "post_engagement" | "story_reply" | "comment";
type TargetType = "all" | "followers" | "new" | "engaged" | "specific";
type ActionType = "dm" | "comment" | "story" | "tag";

const TRIGGER_OPTIONS: { value: TriggerType; label: string; desc: string }[] = [
  { value: "keyword", label: "Keyword in DM", desc: "When someone sends a DM containing specific keywords" },
  { value: "new_follower", label: "New Follower", desc: "When someone follows your account" },
  { value: "mention", label: "Mention", desc: "When someone mentions you in a post or comment" },
  { value: "post_engagement", label: "Post Engagement", desc: "When someone likes or comments on your post" },
  { value: "story_reply", label: "Story Reply", desc: "When someone replies to your story" },
  { value: "comment", label: "Comment", desc: "When someone comments on your post" },
];

const ACTION_OPTIONS: { value: ActionType; label: string; desc: string }[] = [
  { value: "dm", label: "Send DM", desc: "Send a direct message to the user" },
  { value: "comment", label: "Leave Comment", desc: "Leave a comment on their post" },
  { value: "story", label: "Story Mention", desc: "Mention them in your story" },
  { value: "tag", label: "Tag Post", desc: "Tag them in one of your posts" },
];

const TARGET_OPTIONS: { value: TargetType; label: string }[] = [
  { value: "all", label: "All Users" },
  { value: "followers", label: "Followers Only" },
  { value: "new", label: "New Followers" },
  { value: "engaged", label: "Engaged Users" },
  { value: "specific", label: "Specific Post" },
];

export default function AutoDMBuilder() {
  usePageMeta("AutoDM Builder — Sociofy", "Set up smart automations that engage your audience and grow your following on autopilot.");
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [triggerType, setTriggerType] = useState<TriggerType>("keyword");
  const [keywords, setKeywords] = useState("");
  const [targetType, setTargetType] = useState<TargetType>("all");
  const [selectedPost, setSelectedPost] = useState("");
  const [actionType, setActionType] = useState<ActionType>("dm");
  const [dmMessage, setDmMessage] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [postedPosts, setPostedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  async function loadPosts() {
    try {
      setLoading(true);
      setError(null);
      const res = await postsService.listPosts(1, 100);
      setPostedPosts(res.data.filter(p => p.status === 'completed' || p.status === 'partial'));
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  const canProceed = () => {
    if (step === 1) return name.trim().length > 0;
    if (step === 2) {
      if (triggerType === "keyword") return keywords.trim().length > 0;
      return true;
    }
    if (step === 3) {
      if (targetType === "specific") return selectedPost.length > 0;
      return true;
    }
    if (step === 4) return dmMessage.trim().length > 0;
    return true;
  };

  const handleCreate = async () => {
    try {
      await autodmService.createAutomation({
        name,
        trigger_type: triggerType,
        keywords: triggerType === "keyword" ? keywords.split(",").map(k => k.trim()).filter(Boolean) : undefined,
        target_type: targetType,
        target_post_id: targetType === "specific" ? selectedPost : undefined,
        action_type: actionType,
        message_template: dmMessage,
        is_active: true,
      });
      navigate("/dashboard/autodm");
    } catch (err) {
      console.error(err);
      alert("Failed to create automation. Please try again.");
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center gap-2 mb-8">
      {[1, 2, 3, 4].map((s) => (
        <div key={s} className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold transition-colors ${
            s === step ? "bg-[#1e2330] text-white" : s < step ? "bg-[#1e2330]/10 text-[#1e2330]" : "bg-gray-100 text-gray-400"
          }`}>
            {s < step ? "✓" : s}
          </div>
          {s < 4 && <div className={`w-12 h-[2px] ${s < step ? "bg-[#1e2330]" : "bg-gray-100"}`} />}
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1e2330] font-['Outfit'] mb-2">AutoDM Builder</h1>
        <p className="text-[14px] text-gray-500">Create smart automations that engage your audience 24/7.</p>
      </div>

      {renderStepIndicator()}

      {loading && (
        <div className="space-y-4">
          <CardSkeleton count={2} />
        </div>
      )}

      {error && !loading && (
        <ErrorState
          title="Posts couldn't load"
          description="We couldn't fetch your published posts. Please try again."
          onRetry={loadPosts}
        />
      )}

      {!loading && !error && (
        <>
          {/* Step 1: Name */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div>
                <label className="text-[13px] font-semibold text-[#1e2330] mb-2 block">Automation Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Welcome New Followers"
                  className="bg-gray-50 border-gray-200 rounded-xl"
                />
              </div>
              <div className="bg-[#FFEB3B]/10 rounded-xl p-4 border border-[#FFEB3B]/20">
                <p className="text-[13px] text-[#1e2330] font-medium mb-1">💡 Pro Tip</p>
                <p className="text-[12px] text-gray-600">Use descriptive names so you can easily identify this automation later.</p>
              </div>
            </motion.div>
          )}

          {/* Step 2: Trigger */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="space-y-3">
                {TRIGGER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setTriggerType(opt.value)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      triggerType === opt.value
                        ? "border-[#1e2330] bg-[#1e2330]/5 shadow-[4px_4px_0_0_#1e2330]"
                        : "border-gray-100 hover:border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        triggerType === opt.value ? "border-[#1e2330] bg-[#1e2330]" : "border-gray-300"
                      }`}>
                        {triggerType === opt.value && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <div>
                        <p className="text-[14px] font-semibold text-[#1e2330]">{opt.label}</p>
                        <p className="text-[12px] text-gray-500">{opt.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {triggerType === "keyword" && (
                <div>
                  <label className="text-[13px] font-semibold text-[#1e2330] mb-2 block">Keywords (comma-separated)</label>
                  <Input
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="e.g., discount, promo, help"
                    className="bg-gray-50 border-gray-200 rounded-xl"
                  />
                </div>
              )}
            </motion.div>
          )}

          {/* Step 3: Target */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="space-y-3">
                {TARGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setTargetType(opt.value)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      targetType === opt.value
                        ? "border-[#1e2330] bg-[#1e2330]/5 shadow-[4px_4px_0_0_#1e2330]"
                        : "border-gray-100 hover:border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        targetType === opt.value ? "border-[#1e2330] bg-[#1e2330]" : "border-gray-300"
                      }`}>
                        {targetType === opt.value && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <p className="text-[14px] font-semibold text-[#1e2330]">{opt.label}</p>
                    </div>
                  </button>
                ))}
              </div>
              {targetType === "specific" && (
                postedPosts.length === 0 ? (
                  <div className="mt-3 bg-white rounded-2xl p-4 border border-gray-100 text-center">
                    <p className="text-[13px] text-gray-500 mb-2">No published posts yet.</p>
                    <button onClick={() => navigate('/dashboard/post')} className="text-[13px] font-medium text-[#1e2330] bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded-xl transition-colors">
                      Publish a Post First
                    </button>
                  </div>
                ) : (
                  <select value={selectedPost} onChange={(e) => setSelectedPost(e.target.value)}
                    className="mt-3 w-full bg-gray-50 rounded-xl p-3 text-[13px] text-gray-700 outline-none border border-gray-100 focus:border-gray-300"
                  >
                    <option value="">Select a post…</option>
                    {postedPosts.map((p) => <option key={p.id} value={p.id}>{p.content_text ? p.content_text.slice(0, 60) : 'Media only post'}…</option>)}
                  </select>
                )
              )}
            </motion.div>
          )}

          {/* Step 4: Action */}
          {step === 4 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="space-y-3">
                {ACTION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setActionType(opt.value)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      actionType === opt.value
                        ? "border-[#1e2330] bg-[#1e2330]/5 shadow-[4px_4px_0_0_#1e2330]"
                        : "border-gray-100 hover:border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        actionType === opt.value ? "border-[#1e2330] bg-[#1e2330]" : "border-gray-300"
                      }`}>
                        {actionType === opt.value && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <div>
                        <p className="text-[14px] font-semibold text-[#1e2330]">{opt.label}</p>
                        <p className="text-[12px] text-gray-500">{opt.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {actionType === "dm" && (
                <div>
                  <label className="text-[13px] font-semibold text-[#1e2330] mb-2 block">Message Template</label>
                  <textarea
                    value={dmMessage}
                    onChange={(e) => setDmMessage(e.target.value)}
                    placeholder="Hi {{name}}! Thanks for reaching out. Here's what I wanted to share..."
                    className="w-full bg-gray-50 rounded-xl p-3 text-[13px] text-gray-700 outline-none border border-gray-100 focus:border-gray-300 min-h-[120px] resize-none"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">Use {'{{name}}'} to personalize with the user's name</p>
                  <div className="flex items-center gap-2 mt-3">
                    <input
                      type="checkbox"
                      id="preview"
                      checked={previewMode}
                      onChange={(e) => setPreviewMode(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <label htmlFor="preview" className="text-[13px] text-gray-600">Preview with sample data</label>
                  </div>
                  {previewMode && (
                    <div className="mt-3 bg-[#f9faf6] rounded-xl p-4 border border-gray-100">
                      <p className="text-[12px] text-gray-500 mb-1">Preview:</p>
                      <p className="text-[13px] text-[#1e2330] whitespace-pre-wrap">{dmMessage.replace(/\{\{name\}\}/g, "Alex")}</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="text-[13px] font-medium text-gray-500 hover:text-[#1e2330] transition-colors"
              >
                ← Back
              </button>
            ) : (
              <button
                onClick={() => navigate("/dashboard/autodm")}
                className="text-[13px] font-medium text-gray-500 hover:text-[#1e2330] transition-colors"
              >
                Cancel
              </button>
            )}
            {step < 4 ? (
              <button
                onClick={() => canProceed() && setStep(step + 1)}
                disabled={!canProceed()}
                className={`text-[13px] font-bold px-6 py-3 rounded-xl transition-all ${
                  canProceed()
                    ? "bg-[#1e2330] text-white shadow-[4px_4px_0_0_#000] hover:shadow-[2px_2px_0_0_#000] hover:translate-x-[2px] hover:translate-y-[2px]"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                Continue →
              </button>
            ) : (
              <button
                onClick={handleCreate}
                className="text-[13px] font-bold px-6 py-3 rounded-xl bg-[#1e2330] text-white shadow-[4px_4px_0_0_#000] hover:shadow-[2px_2px_0_0_#000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
              >
                Create Automation
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
