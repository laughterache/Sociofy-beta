import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router";
import DashboardLayout from "./layouts/DashboardLayout";
import { AuthProvider, RequireAuth } from "../lib/auth/AuthContext";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import AppLoading from "./components/ui/AppLoading";
import { ToastProvider } from "../lib/toast/ToastContext";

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
const Schedule = lazy(() => import("./pages/dashboard/Schedule"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Public Bio page
const PublicBioPage = lazy(() => import("./pages/PublicBioPage"));

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
      <ErrorBoundary>
      <div className="w-full h-full bg-[#eff0ec] overflow-auto">
        <Suspense fallback={<AppLoading />}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Onboarding routes — must be logged in */}
            <Route path="/onboarding/username" element={<RequireAuth><UsernameClaim /></RequireAuth>} />
            <Route path="/onboarding/tour" element={<RequireAuth><OnboardingSlides /></RequireAuth>} />
            <Route path="/onboarding/connect" element={<RequireAuth><PlatformConnect /></RequireAuth>} />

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
              <Route path="schedule" element={<Schedule />} />
            </Route>

            {/* Public Link In Bio Route */}
            <Route path="/u/:username" element={<PublicBioPage />} />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
      </ErrorBoundary>
      </ToastProvider>
    </AuthProvider>
  );
}