import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDeviceStats, getAlertStats, getScanStats, getTopRiskyApps } from '../services/analyticsService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#22c55e', '#eab308', '#ef4444', '#3b82f6'];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [deviceStats, setDeviceStats] = useState(null);
  const [alertStats, setAlertStats] = useState(null);
  const [scanStats, setScanStats] = useState(null);
  const [riskyApps, setRiskyApps] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [d, a, s, r] = await Promise.all([
          getDeviceStats(),
          getAlertStats(),
          getScanStats(),
          getTopRiskyApps(),
        ]);
        setDeviceStats(d.data);
        setAlertStats(a.data);
        setScanStats(s.data);
        setRiskyApps(r.data);
      } catch {
        setError('Failed to load analytics');
      }
    };
    fetchStats();
  }, []);

  const deviceChartData = deviceStats
    ? Object.entries(deviceStats.byStatus).map(([name, value]) => ({ name, value }))
    : [];

  const alertChartData = alertStats?.byDay || [];

  const scanPieData = scanStats
    ? scanStats.map((s) => ({ name: s._id, value: s.count }))
    : [];

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Admin Dashboard</p>
            <h1 className="text-xl font-bold text-slate-950">Welcome, {user?.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/admin/devices" className="rounded-md bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
              All Devices
            </Link>
            <Link to="/alerts" className="rounded-md bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
              Alerts
            </Link>
            <Link to="/activity" className="rounded-md bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
              Activity
            </Link>
            <button
              onClick={logout}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="mx-auto mt-6 max-w-7xl px-4">
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        </div>
      )}

      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total Devices</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{deviceStats?.total || 0}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Active</p>
            <p className="mt-1 text-3xl font-bold text-green-600">{deviceStats?.byStatus?.active || 0}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Flagged / Quarantined</p>
            <p className="mt-1 text-3xl font-bold text-red-600">
              {(deviceStats?.byStatus?.flagged || 0) + (deviceStats?.byStatus?.quarantined || 0)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total Alerts</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              {alertStats?.bySeverity?.reduce((a, s) => a + s.count, 0) || 0}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Alerts Over Time (30 days)</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={alertChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Scan Results</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={scanPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {scanPieData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {riskyApps.length > 0 && (
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Top Risky Apps</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-slate-700">App Name</th>
                    <th className="px-4 py-3 font-semibold text-slate-700">Risk Level</th>
                    <th className="px-4 py-3 font-semibold text-slate-700">Installations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {riskyApps.map((app, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{app._id}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          app.riskLevel === 'high' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {app.riskLevel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{app.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};

export default AdminDashboard;
