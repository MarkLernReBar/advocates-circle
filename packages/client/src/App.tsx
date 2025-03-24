import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated, isAdmin } from './services/auth';
import { Layout } from './components/layouts';
import { HomeRedirect } from './components/shared';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdvocateDashboard from './pages/advocate/Dashboard';
import ChallengesPage from './pages/advocate/Challenges';
import ChallengeDetailPage from './pages/advocate/ChallengeDetail';
import ProfilePage from './pages/advocate/Profile';
import AdminDashboard from './pages/admin/Dashboard';
import AdminChallengesPage from './pages/admin/Challenges';
import AdminUsersPage from './pages/admin/Users';
import AdminApprovalsPage from './pages/admin/Approvals';
import OnboardingSettingsPage from './pages/admin/OnboardingSettings';
import TierSettingsPage from './pages/admin/TierSettings';
import RewardSettingsPage from './pages/admin/RewardSettings';
import SettingsPage from './pages/admin/Settings';
import UserProfilePage from './pages/admin/UserProfile';
import NotFoundPage from './pages/NotFoundPage';
import SubmissionsPage from './pages/advocate/Submissions';
import AdminLayout from './layouts/AdminLayout';

// Protected route component for advocate routes
const ProtectedRoute = () => {
  // Check if user is authenticated
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

// Admin route component that checks for admin role
const AdminRoute = () => {
  // Check if user is authenticated and has admin role
  if (!isAuthenticated() || !isAdmin()) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

// Route with dashboard layout for advocates
const AdvocateLayoutRoute = () => {
  return (
    <Layout variant="dashboard">
      <Outlet />
    </Layout>
  );
};

// Route with dashboard layout for admins
const AdminLayoutRoute = () => {
  return (
    <Layout variant="dashboard">
      <Outlet />
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected advocate routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdvocateLayoutRoute />}>
            <Route path="/advocate" element={<AdvocateDashboard />} />
            <Route path="/advocate/challenges" element={<ChallengesPage />} />
            <Route path="/advocate/challenges/:id" element={<ChallengeDetailPage />} />
            <Route path="/advocate/profile" element={<ProfilePage />} />
            <Route path="/advocate/submissions" element={<SubmissionsPage />} />
          </Route>
        </Route>

        {/* Protected admin routes */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/challenges" element={<AdminChallengesPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/users/:userId" element={<UserProfilePage />} />
            <Route path="/admin/approvals" element={<AdminApprovalsPage />} />
            <Route path="/admin/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Redirect from root to appropriate dashboard or login */}
        <Route path="/" element={<HomeRedirect />} />

        {/* 404 route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
};

export default App; 