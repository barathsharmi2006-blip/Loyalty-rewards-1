import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';

import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Forbidden from './pages/Forbidden';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMembers from './pages/admin/AdminMembers';
import AdminProgrammes from './pages/admin/AdminProgrammes';
import AdminCatalogue from './pages/admin/AdminCatalogue';
import AdminChallenges from './pages/admin/AdminChallenges';
import AdminTiers from './pages/admin/AdminTiers';
import AdminFraud from './pages/admin/AdminFraud';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminCoalition from './pages/admin/AdminCoalition';

// Member
import MemberDashboard from './pages/member/MemberDashboard';
import MemberBalance from './pages/member/MemberBalance';
import MemberLedger from './pages/member/MemberLedger';
import MemberCatalogue from './pages/member/MemberCatalogue';
import MemberRedemptions from './pages/member/MemberRedemptions';
import MemberChallenges from './pages/member/MemberChallenges';
import MemberTds from './pages/member/MemberTds';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<Login defaultRole="ADMIN" />} />
          <Route path="/403" element={<Forbidden />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Admin */}
          <Route element={<ProtectedRoute roles={['ADMIN']}><MainLayout /></ProtectedRoute>}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/members" element={<AdminMembers />} />
            <Route path="/admin/programmes" element={<AdminProgrammes />} />
            <Route path="/admin/catalogue" element={<AdminCatalogue />} />
            <Route path="/admin/challenges" element={<AdminChallenges />} />
            <Route path="/admin/tiers" element={<AdminTiers />} />
            <Route path="/admin/fraud" element={<AdminFraud />} />
            <Route path="/admin/analytics" element={<AdminAnalytics />} />
            <Route path="/admin/coalition" element={<AdminCoalition />} />
          </Route>

          {/* Member */}
          <Route element={<ProtectedRoute roles={['MEMBER']}><MainLayout /></ProtectedRoute>}>
            <Route path="/member" element={<MemberDashboard />} />
            <Route path="/member/balance" element={<MemberBalance />} />
            <Route path="/member/ledger" element={<MemberLedger />} />
            <Route path="/member/catalogue" element={<MemberCatalogue />} />
            <Route path="/member/redemptions" element={<MemberRedemptions />} />
            <Route path="/member/challenges" element={<MemberChallenges />} />
            <Route path="/member/tds" element={<MemberTds />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
