import { AnimatePresence } from "framer-motion";
import { ShieldAlert } from "lucide-react";
import { Suspense, lazy } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";

import AdminShell from "./components/AdminShell";
import LayoutShell from "./components/LayoutShell";
import PageTransition from "./components/PageTransition";
import { useAuth } from "./state/AuthContext";

const AdminPage = lazy(() => import("./pages/AdminPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LogsPage = lazy(() => import("./pages/LogsPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const WorkflowPage = lazy(() => import("./pages/WorkflowPage"));

function LazyPage({ children }) {
  return <Suspense fallback={<div className="loading-screen">Loading page...</div>}>{children}</Suspense>;
}

function RootRedirect() {
  const { isAuthenticated, isOnboarded, user } = useAuth();
  if (!isAuthenticated) {
    return <LazyPage><LandingPage /></LazyPage>;
  }
  if (!isOnboarded) {
    return <Navigate to="/onboarding" replace />;
  }
  // Admin users go straight to the admin panel
  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }
  return <Navigate to="/dashboard" replace />;
}

function LegacyWorkspaceRedirect() {
  const { isAuthenticated, isOnboarded } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={`/login${location.search}`} replace />;
  }
  if (!isOnboarded) {
    return <Navigate to={`/onboarding${location.search}`} replace />;
  }
  return <Navigate to={`/home${location.search}`} replace />;
}

function ProtectedApp() {
  const { isAuthenticated, isBootstrapping, isOnboarded } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <div className="loading-screen">Warming up AutoFlow...</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isOnboarded && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }
  return <Outlet />;
}

function AdminGate() {
  const { user } = useAuth();
  if (user?.role !== "admin") {
    return (
      <PageTransition>
        <section className="panel restricted-panel">
          <ShieldAlert size={22} />
          <h2>Admin access required</h2>
          <p>This route is role-gated in the same way the PRD describes.</p>
        </section>
      </PageTransition>
    );
  }
  return <AdminPage />;
}

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/app" element={<LegacyWorkspaceRedirect />} />
        <Route path="/login" element={<LazyPage><AuthPage /></LazyPage>} />
        <Route path="/register" element={<LazyPage><AuthPage /></LazyPage>} />
        <Route path="/forgot-password" element={<LazyPage><AuthPage /></LazyPage>} />
        <Route path="/reset-password" element={<LazyPage><ResetPasswordPage /></LazyPage>} />

        <Route element={<ProtectedApp />}>
          <Route path="/onboarding" element={<LazyPage><OnboardingPage /></LazyPage>} />
          <Route element={<AdminShell />}>
            <Route path="/admin" element={<LazyPage><AdminGate /></LazyPage>} />
          </Route>
          <Route element={<LayoutShell />}>
            <Route path="/home" element={<LazyPage><HomePage /></LazyPage>} />
            <Route path="/chat" element={<LazyPage><ChatPage /></LazyPage>} />
            <Route path="/dashboard" element={<LazyPage><DashboardPage /></LazyPage>} />
            <Route path="/automation/:id" element={<LazyPage><WorkflowPage /></LazyPage>} />
            <Route path="/automation/:id/logs" element={<LazyPage><LogsPage /></LazyPage>} />
            <Route path="/profile" element={<LazyPage><ProfilePage /></LazyPage>} />
            <Route path="/settings" element={<LazyPage><SettingsPage /></LazyPage>} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
