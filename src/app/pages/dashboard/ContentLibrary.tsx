import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { platforms } from "../../../lib/mockData";
import { postsService } from "../../../lib/api/posts.service";
import { usePageMeta } from "../../../lib/usePageMeta";
import {
  PlatformIcon,
  IconImage,
  IconEdit,
  IconTrash,
  IconZap,
  IconEye,
  IconPlus,
} from "../../components/ui/Icons";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { CardSkeleton } from "../../components/ui/DashboardSkeleton";
import EmptyState from "../../components/ui/EmptyState";

type Filter = "all" | "posted" | "processing" | "failed";

const statusStyles: Record<string, string> = {
  posted: "bg-emerald-50 text-emerald-600",
  processing: "bg-blue-50 text-blue-600",
  scheduled: "bg-yellow-50 text-yellow-700",
  failed: "bg-red-50 text-red-600",
};

// UI Post Type to bridge API -> UI
interface UiPost {
  id: string;
  captionPreview: string;
  thumbnail?: string;
  platforms: string[];
  status: "posted" | "processing" | "scheduled" | "failed";
  date: string;
  reach: number;
  likes: number;
  comments: number;
  automationActive: boolean;
  captions: Record<string, string>;
}

function PostDetailSheet({ post, onClose }: { post: UiPost; onClose: () => void }) {
  const getPlatform = (id: string) => platforms.find((p) => p.id === id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/30 z-50 flex items-center justify-end"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 280, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-[480px] h-full bg-white shadow-2xl overflow-y-auto"
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#1e2330]">Post Detail</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="w-full h-40 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center overflow-hidden">
            {post.thumbnail ? (
              <img src={post.thumbnail} alt="Thumbnail" className="w-full h-full object-cover" />
            ) : (
              <IconImage size={40} color="#9ca3af" />
            )}
          </div>
          <div>
            <p className="text-[12px] text-gray-400 mb-1 uppercase tracking-wide">Caption</p>
            <p className="text-[14px] text-gray-700 leading-relaxed">{post.captionPreview}</p>
          </div>
          <div>
            <p className="text-[12px] text-gray-400 mb-2 uppercase tracking-wide">Published To</p>
            <div className="flex gap-2 flex-wrap">
              {post.platforms.map((pid) => {
                const p = getPlatform(pid);
                return (
                  <span key={pid} className="bg-gray-100 rounded-lg px-3 py-1.5 text-[13px] text-gray-700 flex items-center gap-1.5">
                    <PlatformIcon platform={pid} size={13} color="#6b7280" />
                    {p?.name}
                  </span>
                );
              })}
            </div>
          </div>
          {post.status === "posted" && (
            <div className="grid grid-cols-3 gap-3">
              {[["Reach", post.reach.toLocaleString()], ["Likes", post.likes.toLocaleString()], ["Comments", post.comments.toLocaleString()]].map(([label, val]) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-[18px] font-bold text-[#1e2330]">{val}</div>
                  <div className="text-[11px] text-gray-500">{label}</div>
                </div>
              ))}
            </div>
          )}
          <div className="bg-[#1e2330] rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <IconZap size={15} color="white" />
                <span className="text-white text-[14px] font-semibold">AutoDM</span>
              </div>
              <span className={`text-[12px] font-medium px-2 py-0.5 rounded-full ${post.automationActive ? "bg-[#b8f53b] text-[#1e2330]" : "bg-white/10 text-gray-400"}`}>
                {post.automationActive ? "Active" : "None"}
              </span>
            </div>
            {!post.automationActive && (
              <button className="text-[13px] text-[#b8f53b] hover:underline">+ Add AutoDM Automation</button>
            )}
          </div>
          <div>
            <p className="text-[12px] text-gray-400 mb-2 uppercase tracking-wide">Captions</p>
            {post.platforms.map((pid) => {
              const p = getPlatform(pid);
              return (
                <div key={pid} className="mb-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <PlatformIcon platform={pid} size={13} color="#6b7280" />
                    <p className="text-[12px] font-semibold text-gray-600">{p?.name}</p>
                  </div>
                  <p className="text-[13px] text-gray-600 bg-gray-50 rounded-xl p-3 leading-relaxed">{post.captions[pid] || "—"}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ContentLibrary() {
  usePageMeta("Content Library — Sociofy", "Browse, filter, and manage all your published and draft posts across every connected platform.");
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedPost, setSelectedPost] = useState<UiPost | null>(null);
  const [posts, setPosts] = useState<UiPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  async function loadPosts() {
    try {
      setLoading(true);
      setError(null);
      const res = await postsService.listPosts(1, 100);
      const mapped = res.data.map(p => ({
        id: p.id,
        thumbnail: p.media_url,
        captionPreview: p.content_text || "No caption",
        platforms: ['instagram', 'twitter'],
        status: (p.status === 'completed' || p.status === 'partial') ? 'posted' :
                (p.status === 'failed' ? 'failed' : 'processing'),
        date: p.created_at,
        reach: Math.floor(Math.random() * 5000), 
        likes: Math.floor(Math.random() * 500), 
        comments: Math.floor(Math.random() * 50),
        automationActive: Math.random() > 0.5,
        captions: { instagram: p.content_text || "", twitter: p.content_text || "" },
      })) as UiPost[];
      setPosts(mapped);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  const filtered = filter === "all" ? posts : posts.filter((p) => p.status === filter);
  const getPlatform = (id: string) => platforms.find((p) => p.id === id);

  return (
    <div className="p-6">
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6 overflow-x-auto pb-1">
        {(["all", "posted", "processing", "failed"] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[12px] sm:text-[13px] font-medium capitalize transition-all whitespace-nowrap ${
              filter === f ? "bg-[#1e2330] text-white" : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
            }`}>
            {f}
          </button>
        ))}
        <button onClick={() => navigate("/dashboard/post")}
          className="ml-auto flex items-center gap-1.5 bg-[#b8f53b] text-[#1e2330] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[12px] sm:text-[13px] font-semibold hover:bg-lime-300 transition-colors whitespace-nowrap flex-shrink-0">
          <IconPlus size={14} />
          <span className="hidden sm:inline">New Post</span>
        </button>
      </div>

      {/* ── Mobile card list (hidden on md+) ─────────────────── */}
      <div className="md:hidden space-y-3">
        {loading && <CardSkeleton count={4} />}

        {error && !loading && (
          <ErrorState
            title="Posts couldn't load"
            description="We couldn't fetch your content library. Please try again."
            onRetry={loadPosts}
          />
        )}

        {!loading && !error && filtered.length === 0 ? (
          <EmptyState
            icon={<IconImage size={24} color="#1e2330" />}
            title={filter !== "all" ? "No matches found" : "No media yet"}
            description={filter !== "all"
              ? "Try a different search term or filter to find what you're looking for."
              : "Upload images and videos to keep your content organized and ready to publish."}
            actionLabel={filter !== "all" ? "Clear Filters" : "Upload Media"}
            onAction={filter !== "all" ? () => setFilter("all") : undefined}
            actionHref={filter === "all" ? "/dashboard/post" : undefined}
          />
        ) : !loading && !error && filtered.map((post, i) => (
          <motion.div key={post.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => setSelectedPost(post)}
            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-3 cursor-pointer active:scale-[0.98] transition-transform">
            <div className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex-shrink-0 overflow-hidden">
              {post.thumbnail
                ? <img src={post.thumbnail} alt="Thumbnail" className="w-full h-full object-cover" />
                : <IconImage size={20} color="#9ca3af" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] text-gray-800 leading-snug line-clamp-2 mb-1.5">{post.captionPreview}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${statusStyles[post.status]}`}>{post.status}</span>
                <span className="text-[11px] text-gray-400">{new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                <div className="flex gap-1.5">{post.platforms.map(pid => <PlatformIcon key={pid} platform={pid} size={13} color="#9ca3af" />)}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Desktop table (hidden on mobile) ─────────────────── */}
      <div className="hidden md:block bg-white rounded-[24px] shadow-[0px_8px_32px_-12px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="grid grid-cols-[56px_1fr_140px_100px_100px_80px] gap-0 px-4 py-4 bg-white/50">
          {["", "Content", "Platforms", "Status", "Date", "Stats"].map((h) => (
            <span key={h} className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{h}</span>
          ))}
        </div>
        <div className="divide-y divide-gray-50">
          {loading ? (
            <div className="px-4 py-6 space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 bg-gray-50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : error && !loading ? (
            <div className="px-4 py-6">
              <ErrorState
                title="Posts couldn't load"
                description="We couldn't fetch your content library. Please try again."
                onRetry={loadPosts}
              />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<IconImage size={24} color="#1e2330" />}
              title={filter !== "all" ? "No matches found" : "No media yet"}
              description={filter !== "all"
                ? "Try a different search term or filter to find what you're looking for."
                : "Upload images and videos to keep your content organized and ready to publish."}
              actionLabel={filter !== "all" ? "Clear Filters" : "Upload Media"}
              onAction={filter !== "all" ? () => setFilter("all") : undefined}
              actionHref={filter === "all" ? "/dashboard/post" : undefined}
            />
          ) : filtered.map((post, i) => (
            <motion.div key={post.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedPost(post)}
              className="grid grid-cols-[56px_1fr_140px_100px_100px_80px] gap-0 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors items-center">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center overflow-hidden">
                {post.thumbnail ? <img src={post.thumbnail} alt="Thumbnail" className="w-full h-full object-cover" /> : <IconImage size={18} color="#9ca3af" />}
              </div>
              <div className="pr-4"><p className="text-[13px] text-gray-800 leading-snug line-clamp-2">{post.captionPreview}</p></div>
              <div className="flex gap-1.5 flex-wrap items-center">{post.platforms.map((pid) => <PlatformIcon key={pid} platform={pid} size={15} color="#6b7280" />)}</div>
              <div><span className={`text-[12px] font-medium px-2.5 py-1 rounded-full capitalize ${statusStyles[post.status]}`}>{post.status}</span></div>
              <div className="text-[12px] text-gray-500">{new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</div>
              <div className="text-[12px] text-gray-500">{post.status === "posted" ? `${(post.reach / 1000).toFixed(1)}K` : "—"}</div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedPost && <PostDetailSheet post={selectedPost} onClose={() => setSelectedPost(null)} />}
      </AnimatePresence>
    </div>
  );
}
