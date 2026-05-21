import { useState, useEffect, Suspense } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import Sidebar from "../components/dashboard/Sidebar";
import TopBar from "../components/dashboard/TopBar";
import MobileBottomNav from "../components/dashboard/MobileBottomNav";
import PageSkeleton from "../components/ui/PageSkeleton";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/analytics": "Analytics",
  "/dashboard/content": "Content Library",
  "/dashboard/schedule": "Schedule",
  "/dashboard/autodm": "AutoDM Insights",
  "/dashboard/autodm/new": "New AutoDM",
  "/dashboard/bio": "Link in Bio",
  "/dashboard/settings": "Settings",
  "/dashboard/notifications": "Notifications",
  "/dashboard/post": "Post Everywhere",
};

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const title = pageTitles[location.pathname] || "Sociofy";

  return (
    <div className="flex h-screen bg-[#f5f5f2] font-['Figtree',sans-serif] overflow-hidden relative">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden fixed inset-0 z-[45] bg-black/50 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <Sidebar
        onPostClick={() => navigate("/dashboard/post")}
        onAutoDMClick={() => navigate("/dashboard/autodm/new")}
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* Main content area */}
      <div
        className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${collapsed ? "md:ml-[72px]" : "md:ml-[260px]"}`}
      >
        <TopBar title={title} onOpenMenu={() => setMobileMenuOpen(true)} />

        {/* Add bottom padding on mobile to account for the bottom nav bar */}
        <main className="flex-1 overflow-y-auto w-full pb-[72px] md:pb-0">
          <Suspense fallback={<PageSkeleton />}>
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="h-full"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <MobileBottomNav />
    </div>
  );
}
