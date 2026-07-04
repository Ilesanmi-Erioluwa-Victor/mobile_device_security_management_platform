import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import MyDevices from './pages/MyDevices';
import AllDevices from './pages/AllDevices';
import DevicePermissions from './pages/DevicePermissions';
import ScanFile from './pages/ScanFile';
import SecureVault from './pages/SecureVault';
import Alerts from './pages/Alerts';
import ActivityLogPage from './pages/ActivityLog';
import { useAuth } from './context/AuthContext';

const DashboardRedirect = () => {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return <AdminDashboard />;
  }

  return <UserDashboard />;
};

const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/devices" element={<MyDevices />} />
      <Route path="/devices/:deviceId/permissions" element={<DevicePermissions />} />
      <Route path="/devices/:deviceId/scan" element={<ScanFile />} />
      <Route path="/vault" element={<SecureVault />} />
      <Route path="/alerts" element={<Alerts />} />
      <Route path="/activity" element={<ActivityLogPage />} />
    </Route>
    <Route element={<ProtectedRoute adminOnly />}>
      <Route path="/admin/devices" element={<AllDevices />} />
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

export default App;
