import React, { useState } from "react";
import { Link, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import sociofyLogo from "../../../assets/sociofy-full-logo.svg";
import { platforms } from "../../../lib/mockData";
import {
  IconDashboard,
  IconAnalytics,
  IconContent,
  IconAutoDM,
  IconBio,
  IconSettings,
  IconUpload,
  IconZap,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  PlatformIcon,
  IconClose,
} from "../ui/Icons";

const navItems = [
  { path: "/dashboard", label: "Dashboard", Icon: IconDashboard },
  { path: "/dashboard/analytics", label: "Analytics", Icon: IconAnalytics },
  { path: "/dashboard/content", label: "Content", Icon: IconContent },
  { path: "/dashboard/schedule", label: "Schedule", Icon: IconClock },
  { path: "/dashboard/autodm", label: "AutoDM Insights", Icon: IconAutoDM },
  { path: "/dashboard/bio", label: "Link in Bio", Icon: IconBio },
  { path: "/dashboard/settings", label: "Settings", Icon: IconSettings },
];

interface SidebarProps {
  onPostClick: () => void;
  onAutoDMClick: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function Sidebar({ onPostClick, onAutoDMClick, mobileOpen, setMobileOpen, collapsed, setCollapsed }: SidebarProps) {
  const location = useLocation();

  const connectedPlatforms = platforms.filter((p) => p.connected);

  return (
    <motion.aside
      className={`fixed left-0 top-0 h-full bg-white shadow-[4px_0_24px_-10px_rgba(0,0,0,0.02)] flex flex-col z-50 transition-all duration-300 transform md:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      } ${collapsed ? "md:w-[72px] w-[260px]" : "w-[260px]"}`}
    >
      {/* Logo area */}
      <div className="flex items-center justify-between px-6 pt-8 pb-6 flex-shrink-0">
        <AnimatePresence>
          {!collapsed && (
            <motion.img
              src={sociofyLogo}
              alt="Sociofy"
              className="h-8 w-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          )}
        </AnimatePresence>
        <button
          onClick={() => {
            if (window.innerWidth < 768) {
              setMobileOpen(false);
            } else {
              setCollapsed((c) => !c);
            }
          }}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors text-gray-400 flex-shrink-0"
        >
          <span className="md:hidden"><IconClose size={16} /></span>
          <span className="hidden md:block">
            {collapsed ? <IconChevronRight size={16} /> : <IconChevronLeft size={16} />}
          </span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} className="block">
                <div className="relative">
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute inset-0 bg-[#1e2330] rounded-xl"
                      transition={{ type: "spring", stiffness: 380, damping: 35 }}
                    />
                  )}
                  <div
                    className={`relative flex items-center gap-3 px-3 py-[10px] rounded-xl transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                    }`}
                  >
                    <item.Icon size={17} className="flex-shrink-0" />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-[14px] font-medium font-['Figtree',sans-serif] whitespace-nowrap"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Connected platforms */}
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 px-1"
          >
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">
              Connected
            </p>
            <div className="space-y-1">
              {connectedPlatforms.map((p) => (
                <div key={p.id} className="flex items-center gap-2.5 px-2 py-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                  <PlatformIcon platform={p.id} size={14} color="#6b7280" />
                  <span className="text-[13px] text-gray-600 font-['Figtree',sans-serif]">
                    {p.name}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </nav>

      {/* Persistent FABs */}
      <div
        className={`p-5 pt-0 flex flex-col gap-3 flex-shrink-0 ${
          collapsed ? "items-center" : ""
        }`}
      >
        <motion.button
          whileHover={{ y: -2, x: -2, boxShadow: "4px 4px 0px 0px #b8f53b" }}
          whileTap={{ y: 0, x: 0, boxShadow: "0px 0px 0px 0px #b8f53b" }}
          onClick={onPostClick}
          className={`flex items-center gap-2.5 bg-[#1e2330] text-white rounded-xl font-['Figtree',sans-serif] font-bold text-[14px] transition-all ${
            collapsed ? "w-11 h-11 justify-center p-0" : "px-5 py-3.5 w-full"
          }`}
        >
          <IconUpload size={16} />
          {!collapsed && <span>Post Everywhere</span>}
        </motion.button>
        <motion.button
          whileHover={{ y: -2, x: -2, boxShadow: "4px 4px 0px 0px #1e2330" }}
          whileTap={{ y: 0, x: 0, boxShadow: "0px 0px 0px 0px #1e2330" }}
          onClick={onAutoDMClick}
          className={`flex items-center gap-2.5 bg-[#b8f53b] text-[#1e2330] rounded-xl font-['Figtree',sans-serif] font-bold text-[14px] transition-all ${
            collapsed ? "w-11 h-11 justify-center p-0" : "px-5 py-3.5 w-full"
          }`}
        >
          <IconZap size={16} />
          {!collapsed && <span>New AutoDM</span>}
        </motion.button>
      </div>
    </motion.aside>
  );
}
