import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AntiGravityLayout } from './components/AntiGravityLayout';
import AiChatbox from './components/AiChatbox';

// Pages
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import DonorLayout from './pages/donor/DonorLayout';
import DonorProfile from './pages/donor/Profile';
import DonorNotifications from './pages/donor/Notifications';
import DonorHistory from './pages/donor/History';

import HospitalLayout from './pages/hospital/HospitalLayout';
import HospitalSearch from './pages/hospital/Search';
import HospitalRequests from './pages/hospital/Requests';

import AdminLayout from './pages/admin/AdminLayout';
import AdminUsers from './pages/admin/Users';
import AdminRequests from './pages/admin/Requests';
import AdminLogs from './pages/admin/Logs';

import Architecture from './pages/Architecture';
import { AuthContext } from './contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = React.useContext(AuthContext);
  
  if (loading) return <div style={{ color: 'white', padding: '2rem' }}>Loading...</div>;
  if (!user) return <Navigate to="/auth" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  
  return children;
};

function App() {
  return (
    <Router>
      <AntiGravityLayout>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          
          <Route path="/donor" element={
            <ProtectedRoute allowedRoles={['Donor']}><DonorLayout /></ProtectedRoute>
          }>
            <Route index element={<DonorProfile />} />
            <Route path="notifications" element={<DonorNotifications />} />
            <Route path="history" element={<DonorHistory />} />
          </Route>

          <Route path="/hospital" element={
            <ProtectedRoute allowedRoles={['Hospital', 'Admin']}><HospitalLayout /></ProtectedRoute>
          }>
            <Route index element={<HospitalSearch />} />
            <Route path="requests" element={<HospitalRequests />} />
          </Route>

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['Admin']}><AdminLayout /></ProtectedRoute>
          }>
            <Route index element={<AdminUsers />} />
            <Route path="requests" element={<AdminRequests />} />
            <Route path="logs" element={<AdminLogs />} />
          </Route>

          <Route path="/architecture" element={<Architecture />} />
        </Routes>
        <AiChatbox />
      </AntiGravityLayout>
    </Router>
  );
}

export default App;
