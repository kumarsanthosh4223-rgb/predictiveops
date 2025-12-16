import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { UserLayout } from "./components/UserLayout";
import { AdminLayout } from "./components/AdminLayout";
import { AuthProvider } from "./lib/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LoginPage } from "./pages/LoginPage";
import { LandingPage } from "./pages/LandingPage";

// Lazy load pages
const PortalPage = lazy(() => import("./pages/PortalPage").then(module => ({ default: module.PortalPage })));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard").then(module => ({ default: module.AdminDashboard })));
const KnowledgeBasePage = lazy(() => import("./pages/KnowledgeBasePage").then(module => ({ default: module.KnowledgeBasePage })));
const TicketListPage = lazy(() => import("./pages/TicketListPage").then(module => ({ default: module.TicketListPage })));
const SettingsPage = lazy(() => import("./pages/SettingsPage").then(module => ({ default: module.SettingsPage })));

function LoadingFallback() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-4 text-slate-400">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-sap-blue"></div>
        <p className="text-sm font-medium animate-pulse">Initializing V2 Core...</p>
      </div>
    </div>
  )
}

function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* User Routes */}
          <Route path="/portal" element={<UserLayout />}>
            <Route index element={<PortalPage />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="kb" element={<KnowledgeBasePage />} />
            <Route path="tickets" element={<TicketListPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Suspense>
  )
}

export default App
