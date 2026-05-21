import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { usePageMeta } from "../../../lib/usePageMeta";
import { postsService } from "../../../lib/api/posts.service";
import type { Post } from "../../../lib/api/types";
import EmptyState from "../../components/ui/EmptyState";
import PageSkeleton from "../../components/ui/PageSkeleton";
import {
  IconClock,
  IconImage,
  IconEdit,
  IconTrash,
  IconZap,
} from "../../components/ui/Icons";

function timeUntil(dateStr: string): string {
  const diff = new Date(dateStr).getTime() - Date.now();
  if (diff <= 0) return "Posting now...";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (days > 0) return `In ${days} day${days > 1 ? "s" : ""}`;
  if (hours > 0) return `In ${hours} hour${hours > 1 ? "s" : ""}`;
  const mins = Math.floor(diff / (1000 * 60));
  return `In ${mins} min${mins > 1 ? "s" : ""}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Schedule() {
  usePageMeta("Schedule — Sociofy", "View and manage your upcoming scheduled posts.");
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    postsService
      .listPosts(1, 100)
      .then((res) => {
        // Filter scheduled posts (pending + have scheduled_at in future)
        const scheduled = (res.data || []).filter(
          (p) =>
            p.status === "pending" &&
            p.scheduled_at &&
            new Date(p.scheduled_at) > new Date()
        );
        // Sort by scheduled_at ascending
        scheduled.sort(
          (a, b) =>
            new Date(a.scheduled_at!).getTime() - new Date(b.scheduled_at!).getTime()
        );
        setPosts(scheduled);
        setLoading(false);
      })
      .catch((err) => {
        console.error("[Schedule] failed to load posts:", err);
        setError(true);
        setLoading(false);
      });
  }, []);

  const handleCancel = async (postId: string) => {
    if (!confirm("Cancel this scheduled post? It will be removed from the queue.")) return;
    try {
      // In a real implementation, call postsService.cancelPost(postId)
      // For now, just remove from local state
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      console.error("[Schedule] cancel failed:", err);
      alert("Failed to cancel post. Please try again.");
    }
  };

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-4 sm:p-6 max-w-3xl mx-auto">
        <EmptyState
          icon={<IconClock size={24} color="#1e2330" />}
          title="Could not load schedule"
          description="Something went wrong fetching your scheduled posts. Try refreshing the page."
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-bold text-[#1e2330]"
>Upcoming Posts</h1>
          <p className="text-[13px] text-gray-500 mt-1"
>Scheduled to go live across your connected platforms.</p>
        </div>
        <button
          onClick={() => navigate("/dashboard/post")}
          className="hidden sm:flex items-center gap-2 bg-[#1e2330] text-white px-4 py-2.5 rounded-xl text-[13px] font-semibold hover:bg-black transition-colors"
        >
          <IconZap size={16} color="#b8f53b" />
          Schedule New
        </button>
      </div>

      {/* Empty state */}
      {posts.length === 0 && (
        <EmptyState
          icon={<IconClock size={24} color="#1e2330" />}
          title="Nothing scheduled yet"
          description="Plan your content ahead of time and never miss a posting window. Your scheduled posts will appear here."
          action={
            <button
              onClick={() => navigate("/dashboard/post")}
              className="flex items-center gap-2 bg-[#1e2330] text-white px-5 py-3 rounded-xl text-[14px] font-semibold hover:bg-black transition-colors"
            >
              <IconZap size={16} color="#b8f53b" />
              Create a Post
            </button>
          }
        />
      )}

      {/* Post list */}
      <div className="space-y-3">
        {posts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl p-4 border border-gray-100 hover:border-gray-200 transition-all"
          >
            <div className="flex items-start gap-4">
              {/* Thumbnail or media indicator */}
              <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {post.thumbnail ? (
                  <img
                    src={post.thumbnail}
                    alt="Post thumbnail"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <IconImage size={20} color="#9ca3af" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-[#1e2330] line-clamp-1"
>
                  {post.content || "Untitled Post"}
                </p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  {/* Scheduled time */}
                  <span className="flex items-center gap-1 bg-[#eefee5] text-[#1e2330] text-[11px] px-2 py-0.5 rounded-md font-medium"
>
                    <IconClock size={12} />
                    {timeUntil(post.scheduled_at!)}
                  </span>
                  {/* Exact date */}
                  <span className="text-[12px] text-gray-400"
>
                    {formatDate(post.scheduled_at!)}
                  </span>
                  {/* Platforms */}
                  {post.platforms && post.platforms.length > 0 && (
                    <span className="flex items-center gap-1 text-[11px] text-gray-500"
>
                      <IconClock size={12} />
                      {post.platforms.join(", ")}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => navigate(`/dashboard/post?edit=${post.id}`)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  title="Edit"
                >
                  <IconEdit size={16} color="#6b7280" />
                </button>
                <button
                  onClick={() => handleCancel(post.id)}
                  className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                  title="Cancel"
                >
                  <IconTrash size={16} color="#ef4444" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Mobile CTA */}
      <div className="sm:hidden mt-6">
        <button
          onClick={() => navigate("/dashboard/post")}
          className="w-full flex items-center justify-center gap-2 bg-[#1e2330] text-white px-4 py-3 rounded-xl text-[14px] font-semibold"
        >
          <IconZap size={16} color="#b8f53b" />
          Schedule New Post
        </button>
      </div>
    </div>
  );
}
