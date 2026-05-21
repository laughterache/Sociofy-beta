import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { platforms } from "../../../lib/mockData";
import { postsService } from "../../../lib/api/posts.service";
import { captionsService } from "../../../lib/api/captions.service";
import { platformsService, type ConnectedPlatform } from "../../../lib/api/platforms.service";
import type { PlatformType } from "../../../lib/api/types";
import { usePageMeta } from "../../../lib/usePageMeta";
import {
  IconUpload,
  IconClose,
  IconVideo,
  IconImage,
  PlatformIcon,
} from "../../components/ui/Icons";

const TONES = ["Punchy", "Balanced", "Storytelling"] as const;
type Tone = (typeof TONES)[number];

const STEPS = ["Upload", "Platforms", "Captions", "Publish"] as const;



type PublishStatus = "idle" | "queued" | "uploading" | "processing" | "posted" | "failed";

export default function PostEverywhere() {
  usePageMeta("Post Everywhere — Sociofy", "Create and publish content to Instagram, YouTube, TikTok, and more with one upload from Sociofy.");
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [tone, setTone] = useState<Tone>("Balanced");
  const [generating, setGenerating] = useState(false);
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [streamedCaptions, setStreamedCaptions] = useState<Record<string, string>>({});
  const [isStreaming, setIsStreaming] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [objectKey, setObjectKey] = useState("");
  const streamRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [activeCaptionTab, setActiveCaptionTab] = useState<string>("");
  const [postType, setPostType] = useState<"now" | "schedule">("now");
  const [scheduleDate, setScheduleDate] = useState("");
  const [publishStatuses, setPublishStatuses] = useState<Record<string, PublishStatus>>({});
  const [published, setPublished] = useState(false);
  const [dbConnectedPlatforms, setDbConnectedPlatforms] = useState<ConnectedPlatform[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    platformsService.getConnectedPlatforms()
      .then(p => { if (p) setDbConnectedPlatforms(p); })
      .catch(console.error);
  }, []);

  const connectedPlatforms = platforms.filter((p) => 
    dbConnectedPlatforms.some(cp => cp.platform === p.id && cp.status === 'connected')
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) { setFile(f); setStep(1); }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setStep(1); }
  };

  const togglePlatform = (id: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const selectAll = () =>
    setSelectedPlatforms(connectedPlatforms.map((p) => p.id));

  const startStreaming = (generated: Record<string, string>) => {
    setCaptions(generated);
    setStreamedCaptions({});
    setIsStreaming(true);

    let i = 0;
    const totalLength = Math.max(...selectedPlatforms.map(pid => (generated[pid] || "").length));
    const duration = 1200; // 1.2 seconds total animation
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      
      const currentIndex = Math.floor(eased * totalLength);

      setStreamedCaptions((prev) => {
        const next: Record<string, string> = {};
        let allDone = true;
        for (const pid of selectedPlatforms) {
          const fullText = generated[pid] || "";
          if (currentIndex < fullText.length) {
            next[pid] = fullText.slice(0, currentIndex + 1);
            allDone = false;
          } else {
            next[pid] = fullText;
          }
        }
        if (allDone || progress >= 1) {
          setIsStreaming(false);
          // Ensure final text is shown
          for (const pid of selectedPlatforms) {
            next[pid] = generated[pid] || "";
          }
          return next;
        }
        requestAnimationFrame(animate);
        return next;
      });
    };

    requestAnimationFrame(animate);
  };

  const generateCaptions = async () => {
    setGenerating(true);
    setCaptionError(null);
    try {
      const { request_id } = await captionsService.generateCaptions({
        content_description: description,
        platforms: selectedPlatforms as PlatformType[],
        tone: tone.toLowerCase() as any,
      });

      // Poll for results with a 30-second timeout
      const deadline = Date.now() + 30_000;
      let result = await captionsService.getCaptionStatus(request_id);
      while (result.status === 'generating') {
        if (Date.now() > deadline) {
          setCaptionError('Caption generation timed out. Please check your backend is running and try again.');
          setGenerating(false);
          return;
        }
        await new Promise((r) => setTimeout(r, 1000));
        result = await captionsService.getCaptionStatus(request_id);
      }

      if (result.status === 'complete' && result.captions) {
        const generated = result.captions as Record<string, string>;
        setActiveCaptionTab(selectedPlatforms[0]);
        setGenerating(false);
        setStep(2);
        startStreaming(generated);
      } else {
        setCaptionError('Caption generation failed. Check the backend terminal for errors.');
        setGenerating(false);
      }
    } catch (err: any) {
      console.error(err);
      setCaptionError(err?.message || 'Failed to connect to backend. Make sure it is running on port 4000.');
      setGenerating(false);
    }
  };

  const publish = async () => {
    setStep(3);
    const init: Record<string, PublishStatus> = {};
    selectedPlatforms.forEach((p) => { init[p] = "queued"; });
    setPublishStatuses(init);

    try {
      // 1. Upload file if we have one
      let mediaKey = objectKey;
      if (file && !objectKey) {
        setPublishStatuses(prev => {
          const next = { ...prev };
          selectedPlatforms.forEach(p => next[p] = "uploading");
          return next;
        });
        const { presigned_url, object_key } = await postsService.getPresignedUrl(
          file.name, file.type, file.size
        );
        await postsService.uploadMedia(presigned_url, file, (pct) => setUploadProgress(pct));
        mediaKey = object_key;
        setObjectKey(object_key);
      }

      // 2. Publish
      selectedPlatforms.forEach(p => {
        setPublishStatuses(prev => ({ ...prev, [p]: "processing" }));
      });

      const { post_id } = await postsService.publish({
        object_key: mediaKey,
        media_type: file?.type.startsWith('video') ? 'video' : 'image',
        platforms: selectedPlatforms as PlatformType[],
        captions,
        scheduled_time: postType === "schedule" && scheduleDate ? new Date(scheduleDate).toISOString() : null,
      });

      // 3. Poll for status
      const poll = async () => {
        const status = await postsService.getPostStatus(post_id);
        const allDone = Object.values(status.platforms).every(
          s => s.status === 'posted' || s.status === 'error'
        );

        Object.entries(status.platforms).forEach(([platform, pStatus]) => {
          const mapped: PublishStatus =
            pStatus.status === 'pending' ? 'queued' :
            pStatus.status === 'posting' ? 'processing' :
            pStatus.status === 'posted' ? 'posted' : 'failed';
          setPublishStatuses(prev => ({ ...prev, [platform]: mapped }));
        });

        if (!allDone) {
          setTimeout(poll, 1500);
        } else {
          setPublished(true);
        }
      };
      setTimeout(poll, 1500);
    } catch (err) {
      console.error(err);
      selectedPlatforms.forEach(p => {
        setPublishStatuses(prev => ({ ...prev, [p]: "failed" }));
      });
    }
  };

  const statusColor: Record<PublishStatus, string> = {
    idle: "text-gray-400", queued: "text-gray-400", uploading: "text-blue-500",
    processing: "text-yellow-500", posted: "text-emerald-500", failed: "text-red-500",
  };

  const statusLabel: Record<PublishStatus, string> = {
    idle: "", queued: "Queued", uploading: "Uploading…", processing: "Processing…", posted: "Posted", failed: "Failed",
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      {/* Step bar */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold transition-colors ${
              i < step ? "bg-[#b8f53b] text-[#1e2330]" :
              i === step ? "bg-[#1e2330] text-white" : "bg-gray-100 text-gray-400"
            }`}>
              {i < step ? (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              ) : i + 1}
            </div>
            <span className={`text-[13px] font-medium ${i === step ? "text-[#1e2330]" : "text-gray-400"}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`w-12 h-px mx-2 ${i < step ? "bg-[#b8f53b]" : "bg-gray-200"}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 0: UPLOAD */}
        {step === 0 && (
          <motion.div key="upload" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <h2 className="text-2xl font-bold text-[#1e2330] mb-2">Upload your content</h2>
            <p className="text-gray-500 text-[14px] mb-6">MP4, MOV, JPG, PNG — up to 4GB</p>
            <input ref={fileRef} type="file" accept="video/*,image/*" className="hidden" onChange={handleFileChange} />
            <motion.div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              animate={{ borderColor: dragOver ? "#b8f53b" : "#e5e7eb", backgroundColor: dragOver ? "#f9ffe0" : "#fafaf9" }}
              className="border-2 border-dashed rounded-2xl p-16 flex flex-col items-center justify-center cursor-pointer hover:border-[#b8f53b] hover:bg-[#f9ffe0] transition-colors"
            >
              <IconUpload size={40} color="#9ca3af" className="mb-4" />
              <p className="text-[16px] font-semibold text-[#1e2330] mb-1">Drag & drop your content here</p>
              <p className="text-[13px] text-gray-400">or click to browse files</p>
            </motion.div>
          </motion.div>
        )}

        {/* STEP 1: PLATFORMS + DESCRIPTION */}
        {step === 1 && (
          <motion.div key="platforms" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-6">
            {file && (
              <div className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                  {file.type.startsWith("video") ? <IconVideo size={20} color="#6b7280" /> : <IconImage size={20} color="#6b7280" />}
                </div>
                <div>
                  <p className="text-[13px] font-medium text-[#1e2330]">{file.name}</p>
                  <p className="text-[11px] text-gray-400">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button onClick={() => { setFile(null); setStep(0); }} className="ml-auto text-gray-400 hover:text-gray-600">
                  <IconClose size={18} />
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[15px] font-semibold text-[#1e2330]">Select Platforms</h3>
                <button onClick={selectAll} className="text-[12px] text-blue-600 hover:underline">Select All</button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {connectedPlatforms.map((p) => (
                  <motion.button
                    key={p.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => togglePlatform(p.id)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                      selectedPlatforms.includes(p.id)
                        ? "border-[#1e2330] bg-[#1e2330] text-white"
                        : "border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200"
                    }`}
                  >
                    <PlatformIcon
                      platform={p.id}
                      size={22}
                      color={selectedPlatforms.includes(p.id) ? "white" : "#6b7280"}
                    />
                    <span className="text-[12px] font-medium">{p.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <h3 className="text-[15px] font-semibold text-[#1e2330] mb-3">Describe your content</h3>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what this content is about — the AI will generate platform-native captions from this..."
                className="w-full h-28 text-[14px] text-gray-700 bg-gray-50 rounded-xl p-3 resize-none outline-none border border-gray-100 focus:border-gray-300 transition-colors"
                maxLength={2000}
              />
              <p className="text-[11px] text-gray-400 mt-1">{description.length}/2000</p>
              <div className="mt-4">
                <p className="text-[13px] font-medium text-gray-700 mb-2">Tone</p>
                <div className="flex gap-2">
                  {TONES.map((t) => (
                    <button key={t} onClick={() => setTone(t)}
                      className={`px-4 py-2 rounded-xl text-[13px] font-medium transition-all ${
                        tone === t ? "bg-[#1e2330] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={generateCaptions}
              disabled={selectedPlatforms.length === 0 || generating}
              className="w-full bg-[#1e2330] text-white py-4 rounded-2xl text-[15px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {generating ? (
                <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
                </motion.span>
              ) : null}
              {generating ? "Generating captions…" : "Generate Smart Captions"}
            </motion.button>

            {/* Error state */}
            {captionError && (
              <div className="mt-3 p-3 rounded-xl bg-red-50 border-2 border-red-200 text-red-700 text-sm font-medium">
                ⚠️ {captionError}
              </div>
            )}
          </motion.div>
        )}

        {/* STEP 2: CAPTIONS */}
        {step === 2 && (
          <motion.div key="captions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-4">
            <h2 className="text-xl font-bold text-[#1e2330]">Review & edit captions</h2>
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="flex border-b border-gray-100 overflow-x-auto">
                {selectedPlatforms.map((pid) => {
                  const p = platforms.find((x) => x.id === pid);
                  return (
                    <button key={pid} onClick={() => setActiveCaptionTab(pid)}
                      className={`flex items-center gap-1.5 px-4 py-3 text-[13px] font-medium whitespace-nowrap border-b-2 transition-colors ${
                        activeCaptionTab === pid ? "border-[#1e2330] text-[#1e2330]" : "border-transparent text-gray-400 hover:text-gray-700"
                      }`}>
                      <PlatformIcon platform={pid} size={14} color={activeCaptionTab === pid ? "#1e2330" : "#9ca3af"} />
                      {p?.name}
                    </button>
                  );
                })}
              </div>
              <div className="p-5">
                <textarea
                  value={isStreaming ? (streamedCaptions[activeCaptionTab] || "") : (captions[activeCaptionTab] || "")}
                  onChange={(e) => {
                    if (isStreaming) {
                      if (streamRef.current) clearInterval(streamRef.current);
                      setIsStreaming(false);
                      setStreamedCaptions({});
                    }
                    setCaptions((prev) => ({ ...prev, [activeCaptionTab]: e.target.value }));
                  }}
                  className="w-full h-36 text-[14px] text-gray-700 bg-gray-50 rounded-xl p-3 resize-none outline-none border border-gray-100 focus:border-gray-300 transition-colors"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  {(isStreaming ? streamedCaptions[activeCaptionTab] : captions[activeCaptionTab])?.length || 0} characters
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex gap-6 mb-4">
                <label className="flex items-center gap-2 text-[14px] font-medium text-gray-700 cursor-pointer">
                  <input type="radio" checked={postType === "now"} onChange={() => setPostType("now")} className="accent-[#1e2330]" /> Post Now
                </label>
                <label className="flex items-center gap-2 text-[14px] font-medium text-gray-700 cursor-pointer">
                  <input type="radio" checked={postType === "schedule"} onChange={() => setPostType("schedule")} className="accent-[#1e2330]" /> Schedule for later
                </label>
              </div>
              <AnimatePresence>
                {postType === "schedule" && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex gap-3 overflow-hidden">
                    <input type="datetime-local" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-[13px] outline-none focus:border-gray-300 w-full mb-1" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={publish}
              className="w-full bg-[#b8f53b] text-[#1e2330] py-4 rounded-2xl text-[15px] font-bold"
            >
              {postType === "schedule" ? "Schedule for " + selectedPlatforms.length + " platform" + (selectedPlatforms.length !== 1 ? "s" : "") : "Publish to " + selectedPlatforms.length + " platform" + (selectedPlatforms.length !== 1 ? "s" : "")}
            </motion.button>
          </motion.div>
        )}

        {/* STEP 3: PUBLISH */}
        {step === 3 && (
          <motion.div key="publish" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-4">
            {published ? (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-16">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 14 }}
                  className="w-20 h-20 bg-[#b8f53b] rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1e2330" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </motion.div>
                <h2 className="text-3xl font-bold text-[#1e2330] mb-2">Published!</h2>
                <p className="text-gray-500 mb-8">Your content is live on {selectedPlatforms.length} platform{selectedPlatforms.length !== 1 ? "s" : ""}</p>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => navigate("/dashboard/content")} className="bg-[#1e2330] text-white px-6 py-3 rounded-xl font-medium text-[14px]">View Content</button>
                  <button onClick={() => { setStep(0); setFile(null); setSelectedPlatforms([]); setDescription(""); setCaptions({}); setPublished(false); }} className="bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-medium text-[14px]">Post Again</button>
                </div>
              </motion.div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-[#1e2330]">Publishing…</h2>
                <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-3">
                  {selectedPlatforms.map((pid) => {
                    const p = platforms.find((x) => x.id === pid);
                    const status = publishStatuses[pid] || "queued";
                    return (
                      <div key={pid} className="flex items-center gap-3">
                        <PlatformIcon platform={pid} size={18} color="#6b7280" />
                        <span className="text-[14px] font-medium text-gray-700 flex-1">{p?.name}</span>
                        <span className={`text-[13px] font-medium ${statusColor[status]}`}>
                          {status === "uploading" || status === "processing" ? (
                            <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: Infinity }}>
                              {statusLabel[status]}
                            </motion.span>
                          ) : statusLabel[status]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
