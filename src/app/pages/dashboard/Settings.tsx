import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { platforms } from "../../../lib/mockData"; // Keep for platform icons and static info
import { authService } from "../../../lib/api/auth.service";
import { billingService } from "../../../lib/api/billing.service";
import { platformsService, type ConnectedPlatform } from "../../../lib/api/platforms.service";
import { useAuth } from "../../../lib/auth/AuthContext";
import type { User, BillingStatusResponse, PlanTier } from "../../../lib/api/types";
import {
  PlatformIcon,
  IconUser,
  IconMail,
  IconLogOut,
  IconCreditCard,
  IconCheck,
  IconLock,
} from "../../components/ui/Icons";
import { usePageMeta } from "../../../lib/usePageMeta";
import { useNavigate } from "react-router";
import EmptyState from "../../components/ui/EmptyState";

const TABS = ["Profile", "Social Accounts", "Billing", "Sessions"] as const;
type Tab = (typeof TABS)[number];

const PLANS = [
  { id: "free", label: "Free Forever", price: "$0", features: ["12 posts/month", "20 AI captions", "1 AutoDM", "Link in Bio (with branding)"] },
  { id: "plus", label: "Plus", price: "$4.99/mo", features: ["60 posts/month", "200 AI captions", "Multiple automations", "No branding"] },
  { id: "pro", label: "Pro", price: "$14.99/mo", features: ["Unlimited posts", "Unlimited AI captions", "Unlimited AutoDMs", "No branding", "Priority publishing"] },
];

function DeviceIcon({ type }: { type: string }) {
  if (type === "phone") return <IconSmartphone size={20} color="#6b7280" />;
  if (type === "tablet") return <IconTablet size={20} color="#6b7280" />;
  return <IconMonitor size={20} color="#6b7280" />;
}

export default function Settings() {
  usePageMeta("Settings — Sociofy", "Manage your Sociofy profile, connected social accounts, billing, and active sessions.");
  const navigate = useNavigate();
  const { user: authUser, logout, logoutAll, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("Profile");
  
  const [user, setUser] = useState<Partial<User> | null>(null);
  const [billing, setBilling] = useState<BillingStatusResponse | null>(null);
  
  const [name, setName] = useState("");
  const [niche, setNiche] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [connectedPlatforms, setConnectedPlatforms] = useState<ConnectedPlatform[]>([]);
  const [sessions, setSessions] = useState<Array<{ id: string; device: string; type: string; location: string; loginAt: string; active: boolean }>>([]);

  useEffect(() => {
    if (authUser) {
      setUser(authUser);
      setName(authUser.name || "");
      setNiche(authUser.niche || "");
    }
  }, [authUser]);

  useEffect(() => {
    billingService.getBillingStatus().then(b => {
      if (b) setBilling(b);
    }).catch(console.error);

    platformsService.getConnectedPlatforms().then(p => {
      if (p) setConnectedPlatforms(p);
    }).catch(console.error);

    authService.getSessions().then(s => {
      if (s) setSessions(s);
    }).catch(console.error);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleLogoutAll = async () => {
    await logoutAll();
    navigate("/");
  };

  const handleConnectPlatform = async (platformId: string) => {
    try {
      const { url } = await platformsService.getConnectUrl(platformId as any);
      if (url) {
        window.location.href = url;
      }
    } catch (e) {
      console.error(e);
      alert("Failed to start connection flow.");
    }
  };

  const handlePlanChange = async (plan: PlanTier) => {
    setIsUpdating(true);
    try {
      if (plan === "free") {
        await billingService.cancelSubscription();
      } else {
        await billingService.mockUpgrade(plan);
      }
      const updatedBilling = await billingService.getBillingStatus();
      setBilling(updatedBilling);
      
      await refreshUser();
      
      const updatedUser = await authService.getCurrentUser();
      if (updatedUser) setUser(updatedUser);
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!user || !billing) return (
    <div className="p-6 max-w-3xl mx-auto flex justify-center py-20">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1e2330]"></div>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      {/* Tab bar */}
      <div className="flex gap-1 bg-white border border-gray-100 rounded-2xl p-1 mb-6">
        {TABS.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`relative flex-1 py-2.5 px-3 rounded-xl text-[13px] font-medium transition-all ${activeTab === tab ? "text-white" : "text-gray-500 hover:text-gray-800"}`}>
            {activeTab === tab && <motion.div layoutId="settingsTab" className="absolute inset-0 bg-[#1e2330] rounded-xl" />}
            <span className="relative z-10">{tab}</span>
          </button>
        ))}
      </div>

      {/* Profile */}
      {activeTab === "Profile" && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-6 border border-gray-100 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#1e2330] rounded-2xl flex items-center justify-center">
              <span className="text-white text-2xl font-bold">{name.charAt(0)}</span>
            </div>
            <button className="text-[13px] text-blue-600 hover:underline">Change photo</button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-[12px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                <span className="flex items-center gap-1.5"><IconUser size={12} color="#9ca3af" /> Display Name</span>
              </label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-gray-50 rounded-xl px-4 py-3 text-[14px] text-[#1e2330] outline-none border border-gray-100 focus:border-gray-300" />
            </div>
            <div>
              <label className="text-[12px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Creator Niche</label>
              <input value={niche} onChange={(e) => setNiche(e.target.value)} className="w-full bg-gray-50 rounded-xl px-4 py-3 text-[14px] text-[#1e2330] outline-none border border-gray-100 focus:border-gray-300" />
            </div>
            <div>
              <label className="text-[12px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">
                <span className="flex items-center gap-1.5"><IconMail size={12} color="#9ca3af" /> Email</span>
              </label>
              <input value={user.email} disabled className="w-full bg-gray-50 rounded-xl px-4 py-3 text-[14px] text-gray-400 outline-none border border-gray-100 cursor-not-allowed" />
            </div>
          </div>
          <button className="bg-[#1e2330] text-white px-6 py-3 rounded-xl font-medium text-[14px] hover:bg-black transition-colors">Save Changes</button>
        </motion.div>
      )}

      {/* Social Accounts */}
      {activeTab === "Social Accounts" && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          {platforms.map((p) => {
            const connectedInstance = connectedPlatforms.find(cp => cp.platform === p.id);
            const isConnected = !!connectedInstance && connectedInstance.status === 'connected';

            return (
              <div key={p.id} className="bg-white rounded-2xl p-5 border border-gray-100 flex items-center gap-4">
                <PlatformIcon platform={p.id} size={22} color="#1e2330" />
                <div className="flex-1">
                  <p className="text-[14px] font-semibold text-[#1e2330]">{p.name}</p>
                  <p className={`text-[12px] mt-0.5 flex items-center gap-1 ${isConnected ? "text-emerald-600" : "text-gray-400"}`}>
                    {isConnected && <IconCheck size={11} />}
                    {isConnected ? "Connected" : "Not connected"}
                  </p>
                </div>
                {p.id === 'youtube' ? (
                  <button 
                    onClick={() => handleConnectPlatform(p.id as any)}
                    className={`px-4 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                      isConnected ? "bg-red-50 text-red-500 hover:bg-red-100" : "bg-[#b8f53b] text-[#1e2330] hover:bg-lime-300"
                    }`}
                  >
                    {isConnected ? "Disconnect" : "Connect"}
                  </button>
                ) : (
                  <button disabled className="px-4 py-2 rounded-xl text-[13px] font-medium bg-gray-100 text-gray-400 cursor-not-allowed">
                    Coming Soon
                  </button>
                )}
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Billing */}
      {activeTab === "Billing" && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="bg-[#1e2330] rounded-2xl p-5 text-white flex items-center gap-4">
            <IconCreditCard size={24} color="#b8f53b" />
            <div>
              <p className="text-[12px] text-gray-400">Current Plan</p>
              <p className="text-[22px] font-bold text-[#b8f53b] capitalize">{billing.plan_tier}</p>
              {billing.plan_tier !== "free" && billing.current_period_end && (
                <p className="text-[13px] text-gray-400">Renews {new Date(billing.current_period_end).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
              )}
            </div>
            {billing.plan_tier !== "free" && (
              <button className="ml-auto bg-white/10 text-white px-4 py-2 rounded-xl text-[13px] font-medium hover:bg-white/20">Manage</button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {PLANS.map((plan) => (
              <div key={plan.id} className={`bg-white rounded-2xl p-4 border-2 transition-all ${billing.plan_tier === plan.id ? "border-[#1e2330]" : "border-gray-100"}`}>
                <p className="text-[15px] font-bold text-[#1e2330] mb-0.5">{plan.label}</p>
                <p className="text-[13px] text-gray-500 mb-3">{plan.price}</p>
                <ul className="space-y-1.5">
                  {plan.features.map((f) => (
                    <li key={f} className="text-[12px] text-gray-600 flex items-start gap-1.5">
                      <IconCheck size={11} color="#10b981" className="mt-0.5 flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                {billing.plan_tier !== plan.id ? (
                  <button onClick={() => handlePlanChange(plan.id as PlanTier)} disabled={isUpdating} className="mt-4 w-full bg-gray-100 text-gray-700 py-2 rounded-xl text-[12px] font-medium hover:bg-gray-200 transition-colors disabled:opacity-50">
                    {plan.id === "pro" || (plan.id === "plus" && billing.plan_tier === "free") ? "Upgrade" : "Downgrade"}
                  </button>
                ) : (
                  <div className="mt-4 w-full text-center text-[12px] font-bold text-[#1e2330]">Current Plan</div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Sessions */}
      {activeTab === "Sessions" && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {sessions.length === 0 ? (
            <EmptyState
              icon={<IconLock size={24} color="#1e2330" />}
              title="No active sessions"
              description="You're not currently logged in on any devices."
            />
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <div key={session.id} className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                    <DeviceIcon type={session.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#1e2330] truncate">{session.device}</p>
                    <p className="text-[11px] text-gray-400">
                      {session.location} • {new Date(session.loginAt).toLocaleDateString()}
                      {session.active && <span className="ml-2 text-emerald-500 font-medium">Active now</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-2xl text-[14px] font-medium hover:bg-gray-200 transition-colors mt-2">
            <IconLogOut size={16} /> Logout this device
          </button>
          <button onClick={handleLogoutAll} className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-500 py-3 rounded-2xl text-[14px] font-medium hover:bg-red-100 transition-colors mt-2">
            <IconLogOut size={16} /> Logout from all devices
          </button>
        </motion.div>
      )}
    </div>
  );
}
