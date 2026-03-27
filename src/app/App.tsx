import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router";
import DashboardLayout from "./layouts/DashboardLayout";
import { AuthProvider, RequireAuth } from "../lib/auth/AuthContext";

// Lazily loaded pages
const LandingPage = lazy(() => import("./pages/LandingPage"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));

// Lazily loaded onboarding pages
const UsernameClaim = lazy(() => import("./pages/onboarding/UsernameClaim"));
const OnboardingSlides = lazy(() => import("./pages/onboarding/OnboardingSlides"));
const PlatformConnect = lazy(() => import("./pages/onboarding/PlatformConnect"));

// Lazily loaded dashboard pages
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const PostEverywhere = lazy(() => import("./pages/dashboard/PostEverywhere"));
const ContentLibrary = lazy(() => import("./pages/dashboard/ContentLibrary"));
const AutoDMInsights = lazy(() => import("./pages/dashboard/AutoDMInsights"));
const AutoDMBuilder = lazy(() => import("./pages/dashboard/AutoDMBuilder"));
const Analytics = lazy(() => import("./pages/dashboard/Analytics"));
const LinkInBio = lazy(() => import("./pages/dashboard/LinkInBio"));
const Settings = lazy(() => import("./pages/dashboard/Settings"));
const Notifications = lazy(() => import("./pages/dashboard/Notifications"));
const NotFound = lazy(() => import("./pages/NotFound"));

export default function App() {
  return (
    <AuthProvider>
      <div className="w-full h-full bg-[#eff0ec] overflow-auto">
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#eff0ec]">
              <div className="w-8 h-8 rounded-full border-4 border-[#1e2330] border-t-transparent animate-spin" />
            </div>
          }
        >
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Onboarding routes */}
            <Route path="/onboarding/username" element={<UsernameClaim />} />
            <Route path="/onboarding/tour" element={<OnboardingSlides />} />
            <Route path="/onboarding/connect" element={<PlatformConnect />} />

            {/* Dashboard — protected by RequireAuth */}
            <Route path="/dashboard" element={<RequireAuth><DashboardLayout /></RequireAuth>}>
              <Route index element={<Dashboard />} />
              <Route path="post" element={<PostEverywhere />} />
              <Route path="content" element={<ContentLibrary />} />
              <Route path="autodm" element={<AutoDMInsights />} />
              <Route path="autodm/new" element={<AutoDMBuilder />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="bio" element={<LinkInBio />} />
              <Route path="settings" element={<Settings />} />
              <Route path="notifications" element={<Notifications />} />
            </Route>

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </AuthProvider>
  );
}