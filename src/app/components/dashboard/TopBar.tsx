import { useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { currentUser, notifications } from "../../../lib/mockData";
import { IconNotification, IconUser } from "../ui/Icons";

interface TopBarProps {
  title: string;
  onOpenMenu: () => void;
}

export default function TopBar({ title, onOpenMenu }: TopBarProps) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const unread = notifications.filter((n) => !n.read);

  return (
    <div className="h-16 sm:h-20 flex items-center justify-between px-4 sm:px-8 bg-transparent flex-shrink-0">
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onOpenMenu}
          className="md:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-white hover:bg-gray-50 transition-colors text-gray-700 shadow-sm"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <h1 className="text-[18px] sm:text-[24px] font-[900] text-[#1e2330] font-['Figtree',sans-serif] tracking-tight">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <div className="relative">
          <motion.button
            whileHover={{ y: -2, x: -2, boxShadow: "3px 3px 0px 0px #b8f53b" }}
            whileTap={{ y: 0, x: 0, boxShadow: "0px 0px 0px 0px #b8f53b" }}
            onClick={() => setShowNotifDropdown((s) => !s)}
            className="relative w-11 h-11 flex items-center justify-center rounded-2xl bg-white transition-all text-[#1e2330]"
          >
            <IconNotification size={20} />
            {unread.length > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-[#b8f53b] rounded-full border-2 border-white"
              />
            )}
          </motion.button>

          <AnimatePresence>
            {showNotifDropdown && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowNotifDropdown(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="fixed sm:absolute right-2 sm:right-0 top-auto sm:top-12 left-2 sm:left-auto w-auto sm:w-80 mt-16 sm:mt-0 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-[60]"
                >
                  <div className="p-4 border-b border-gray-50 flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-[#1e2330] font-['Figtree',sans-serif]">
                      Notifications
                    </span>
                    {unread.length > 0 && (
                      <span className="text-[11px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                        {unread.length} new
                      </span>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        className={`px-4 py-3 border-b border-gray-50 last:border-0 ${
                          !n.read ? "bg-blue-50/40" : ""
                        }`}
                      >
                        <p className="text-[13px] font-medium text-[#1e2330] font-['Figtree',sans-serif]">
                          {n.title}
                        </p>
                        <p className="text-[12px] text-gray-500 font-['Figtree',sans-serif] mt-0.5 leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-3">
                    <Link
                      to="/dashboard/notifications"
                      className="text-[13px] text-blue-600 hover:underline font-['Figtree',sans-serif]"
                      onClick={() => setShowNotifDropdown(false)}
                    >
                      View all notifications
                    </Link>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar */}
        <Link to="/dashboard/settings">
          <motion.div
            whileHover={{ y: -2, x: -2, boxShadow: "3px 3px 0px 0px #1e2330" }}
            whileTap={{ y: 0, x: 0, boxShadow: "0px 0px 0px 0px #1e2330" }}
            className="w-11 h-11 bg-[#1e2330] rounded-2xl flex items-center justify-center cursor-pointer transition-all"
          >
            <span className="text-white text-[15px] font-bold font-['Figtree',sans-serif]">
              {currentUser.name.charAt(0)}
            </span>
          </motion.div>
        </Link>
      </div>
    </div>
  );
}
