// ═══════════════════════════════════════════════════════════
// Mobile Bottom Navigation Bar
// Visible only on mobile (md:hidden). Sticky at bottom.
// ═══════════════════════════════════════════════════════════

import { Link, useLocation, useNavigate } from "react-router";
import {
  IconDashboard,
  IconAnalytics,
  IconContent,
  IconAutoDM,
  IconBio,
  IconSettings,
  IconUpload,
  IconClock,
} from "../ui/Icons";

const bottomNavItems = [
  { path: "/dashboard", label: "Home", Icon: IconDashboard },
  { path: "/dashboard/content", label: "Content", Icon: IconContent },
  { path: "/dashboard/post", label: "Post", Icon: IconUpload, isPrimary: true },
  { path: "/dashboard/schedule", label: "Schedule", Icon: IconClock },
  { path: "/dashboard/autodm", label: "AutoDM", Icon: IconAutoDM },
  { path: "/dashboard/settings", label: "Settings", Icon: IconSettings },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-[#1e2330] flex items-center justify-around px-2 pt-2 pb-safe-bottom"
      style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      {bottomNavItems.map(({ path, label, Icon, isPrimary }) => {
        const isActive = location.pathname === path ||
          (path === "/dashboard" && location.pathname === "/dashboard");

        if (isPrimary) {
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex flex-col items-center gap-0.5 -mt-5"
            >
              <div className="w-14 h-14 bg-[#1e2330] rounded-full flex items-center justify-center border-4 border-white shadow-[0_4px_16px_rgba(0,0,0,0.18)]">
                <Icon size={22} className="text-[#b8f53b]" color="#b8f53b" />
              </div>
              <span className="text-[10px] font-bold font-['Figtree',sans-serif] text-[#1e2330] mt-0.5">
                {label}
              </span>
            </button>
          );
        }

        return (
          <Link
            key={path}
            to={path}
            className="flex flex-col items-center gap-0.5 py-1 px-2 min-w-[48px]"
          >
            <div className={`w-6 h-6 flex items-center justify-center transition-colors ${isActive ? "text-[#1e2330]" : "text-gray-400"}`}>
              <Icon size={20} color={isActive ? "#1e2330" : "#9ca3af"} />
            </div>
            <span className={`text-[10px] font-bold font-['Figtree',sans-serif] transition-colors ${isActive ? "text-[#1e2330]" : "text-gray-400"}`}>
              {label}
            </span>
            {isActive && (
              <div className="w-1 h-1 rounded-full bg-[#b8f53b] mt-0.5" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
