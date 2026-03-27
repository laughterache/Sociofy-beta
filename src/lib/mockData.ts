// ─────────────────────────────────────────────
// Sociofy Mock Data Library
// ─────────────────────────────────────────────

import thumb1 from "../assets/70dfc28c27679f12575ffb74506aa5d8ccebc2b1.png";
import thumb2 from "../assets/ea55cb910bb9b78f5d59787483f5ec27325fd792.png";

export const currentUser = {
  id: "usr_001",
  name: "Alex Rivera",
  niche: "Travel & Lifestyle Creator",
  email: "alex@sociofy.bio",
  plan: "pro" as const,
  avatar: null as string | null,
  username: "alexrivera",
  joinDate: "2025-10-01",
};

export const platforms = [
  { id: "instagram", name: "Instagram", color: "#E1306C", icon: "📸", connected: true },
  { id: "youtube", name: "YouTube", color: "#FF0000", icon: "▶️", connected: true },
  { id: "tiktok", name: "TikTok", color: "#010101", icon: "🎵", connected: true },
  { id: "pinterest", name: "Pinterest", color: "#E60023", icon: "📌", connected: false },
  { id: "facebook", name: "Facebook", color: "#1877F2", icon: "💙", connected: false },
  { id: "linkedin", name: "LinkedIn", color: "#0A66C2", icon: "💼", connected: false },
];

export const analyticsData = {
  totalReach: 2_840_000,
  totalFollowers: 124_300,
  totalEngagement: 48_200,
  autoMdsSent: 4_218,
  hoursSaved: 147,
  weekly: {
    dates: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    reach: [18000, 22000, 19500, 31000, 26000, 38000, 35000],
    followers: [200, 350, 180, 420, 310, 580, 460],
    engagement: [1200, 1800, 1400, 2100, 1900, 2800, 2400],
  },
  monthly: {
    dates: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].slice(0, 10),
    reach: [120000, 145000, 132000, 180000, 165000, 220000, 210000, 280000, 260000, 320000],
    followers: [1200, 1800, 1500, 2400, 2100, 3200, 2800, 4100, 3600, 4800],
    engagement: [8000, 11000, 9500, 14000, 12000, 18000, 16000, 22000, 19000, 26000],
  },
};

export const platformLeaderboard = [
  { platform: "Instagram", reach: 1_420_000, change: +12.4, color: "#E1306C" },
  { platform: "YouTube", reach: 890_000, change: +8.2, color: "#FF0000" },
  { platform: "TikTok", reach: 530_000, change: -3.1, color: "#010101" },
];

export type PostStatus = "posted" | "processing" | "failed" | "scheduled";

export interface Post {
  id: string;
  thumbnail: string | null;
  captionPreview: string;
  platforms: string[];
  status: PostStatus;
  date: string;
  reach: number;
  likes: number;
  comments: number;
  automationActive: boolean;
  captions: Record<string, string>;
}

export const posts: Post[] = [
  {
    id: "post_001",
    thumbnail: thumb1,
    captionPreview: "Exploring the hidden gems of Santorini 🌊 Dropped my whole heart on this island.",
    platforms: ["instagram", "youtube", "tiktok"],
    status: "posted",
    date: "2026-03-20T14:30:00Z",
    reach: 48_200,
    likes: 3_840,
    comments: 412,
    automationActive: true,
    captions: {
      instagram: "Exploring the hidden gems of Santorini 🌊 Dropped my whole heart on this island. Which spot is your favourite? Drop it below 👇 #Santorini #TravelLife #CreatorLife",
      youtube: "SANTORINI HIDDEN GEMS 2026 | Complete Guide to the Places Nobody Talks About\n\nIn this video, I'm taking you through the spots that didn't make it into any major travel guide. These are the places locals actually go — and they're breathtaking.\n\n#Santorini #TravelVlog #HiddenGems",
      tiktok: "POV: You found Santorini's best kept secrets 🤯 #Santorini #Travel #TravelTok",
    },
  },
  {
    id: "post_002",
    thumbnail: thumb2,
    captionPreview: "New morning routine that changed everything for my content output ✨",
    platforms: ["instagram", "tiktok"],
    status: "posted",
    date: "2026-03-18T08:00:00Z",
    reach: 22_100,
    likes: 1_920,
    comments: 287,
    automationActive: false,
    captions: {
      instagram: "New morning routine that changed everything for my content output ✨ I was burnt out for months — here's what shifted. #MorningRoutine #CreatorLife",
      tiktok: "The morning routine that 10x'd my output 📈 #MorningRoutine #CreatorTips",
    },
  },
  {
    id: "post_003",
    thumbnail: null,
    captionPreview: "Review: The $12 camera bag that outperforms $200 alternatives",
    platforms: ["youtube"],
    status: "posted",
    date: "2026-03-15T16:00:00Z",
    reach: 18_400,
    likes: 1_240,
    comments: 198,
    automationActive: true,
    captions: {
      youtube: "I've tested 7 camera bags under $15, and this is the one I actually use. Full review, stress tests, and comparison to Lowepro, Peak Design, and Shimoda.\n\n#CameraGear #BudgetPhotography #ContentCreator",
    },
  },
  {
    id: "post_004",
    thumbnail: null,
    captionPreview: "Behind the scenes: How I shot 30 days of content in 4 days 📸",
    platforms: ["instagram", "youtube", "tiktok"],
    status: "processing",
    date: "2026-03-23T09:00:00Z",
    reach: 0,
    likes: 0,
    comments: 0,
    automationActive: false,
    captions: {
      instagram: "Behind the scenes: How I shot 30 days of content in 4 days 📸 No burnout, no compromise on quality — here's the system.",
      youtube: "HOW I BATCH SHOOT 30 DAYS OF CONTENT IN ONE TRIP | Full System Revealed",
      tiktok: "30 days of content in 4 days? Here's exactly how 🎬 #BatchContent #CreatorSystem",
    },
  },
  {
    id: "post_005",
    thumbnail: null,
    captionPreview: "The travel gear list I wish I had when I started",
    platforms: ["instagram"],
    status: "failed",
    date: "2026-03-22T12:00:00Z",
    reach: 0,
    likes: 0,
    comments: 0,
    automationActive: false,
    captions: {
      instagram: "The travel gear list I wish I had when I started. Mistakes were made. Expensive ones.",
    },
  },
];

export interface Automation {
  id: string;
  postId: string | null;
  trigger: "comment" | "story_reply" | "incoming_dm" | "live_comment";
  keyword: string | null;
  dmMessage: string;
  buttonText: string | null;
  buttonUrl: string | null;
  status: "active" | "paused" | "stopped";
  dmsSent: number;
  createdAt: string;
}

export const automations: Automation[] = [
  {
    id: "auto_001",
    postId: "post_001",
    trigger: "comment",
    keyword: "link",
    dmMessage: "Hey! Here's the full Santorini guide with every spot I mentioned 👇\n\nLet me know which one you visit!",
    buttonText: "View Santorini Guide",
    buttonUrl: "https://sociofy.bio/@alexrivera",
    status: "active",
    dmsSent: 2_840,
    createdAt: "2026-03-20T15:00:00Z",
  },
  {
    id: "auto_002",
    postId: "post_003",
    trigger: "comment",
    keyword: "bag",
    dmMessage: "Here's the exact bag link + my full review 📦\nAffiliate link inside (helps support the channel 🙏)",
    buttonText: "See the Bag",
    buttonUrl: "https://sociofy.bio/@alexrivera",
    status: "active",
    dmsSent: 1_378,
    createdAt: "2026-03-15T17:00:00Z",
  },
  {
    id: "auto_003",
    postId: null,
    trigger: "incoming_dm",
    keyword: "collab",
    dmMessage: "Thanks for reaching out! I review all collab requests weekly. Please fill in this quick form and I'll get back to you.",
    buttonText: "Collab Form",
    buttonUrl: "https://sociofy.bio/@alexrivera",
    status: "paused",
    dmsSent: 0,
    createdAt: "2026-03-01T10:00:00Z",
  },
];

export const notifications = [
  {
    id: "notif_001",
    type: "automation",
    title: "AutoDM Milestone",
    message: "Your automation on 'Santorini hidden gems' just hit 2,800+ DMs sent!",
    read: false,
    createdAt: "2026-03-23T08:00:00Z",
  },
  {
    id: "notif_002",
    type: "post_failed",
    title: "Post Failed",
    message: "Instagram publishing failed for 'The travel gear list...' — tap to retry.",
    read: false,
    createdAt: "2026-03-22T12:05:00Z",
  },
  {
    id: "notif_003",
    type: "system",
    title: "Pinterest Connected",
    message: "Your Pinterest account is ready. Start publishing today!",
    read: true,
    createdAt: "2026-03-19T09:00:00Z",
  },
  {
    id: "notif_004",
    type: "upgrade",
    title: "You're on Pro 🎉",
    message: "Welcome to Sociofy Pro. Unlimited publishing, unlimited automations.",
    read: true,
    createdAt: "2026-03-01T10:00:00Z",
  },
];

export const bioLinks = [
  { id: "link_001", label: "My Full Santorini Guide", url: "https://sociofy.bio/@alexrivera/santorini", clicks: 1840 },
  { id: "link_002", label: "YouTube Channel", url: "https://youtube.com/@alexrivera", clicks: 3200 },
  { id: "link_003", label: "Camera Gear | My Kit", url: "https://sociofy.bio/@alexrivera/gear", clicks: 980 },
  { id: "link_004", label: "Newsletter", url: "https://sociofy.bio/@alexrivera/newsletter", clicks: 560 },
];

export const onboardingTasks = [
  { id: 1, label: "Connect your first social account", done: true },
  { id: 2, label: "Publish your first post", done: true },
  { id: 3, label: "Set up your first AutoDM", done: true },
  { id: 4, label: "View your analytics", done: false },
  { id: 5, label: "Customize your Link in Bio", done: false },
];
