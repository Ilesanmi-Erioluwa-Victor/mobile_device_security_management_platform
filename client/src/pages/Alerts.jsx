import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyAlerts, markAsRead } from '../services/alertService';

const severityColors = {
  low: 'bg-blue-100 text-blue-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

const typeLabels = {
  malware_detected: 'Malware Detected',
  unauthorized_access: 'Unauthorized Access',
  risky_permission: 'Risky Permission',
  suspicious_activity: 'Suspicious Activity',
};

const Alerts = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState({ severity: '' });
  const [error, setError] = useState('');

  const fetchAlerts = async () => {
    try {
      const params = {};
      if (filter.severity) params.severity = filter.severity;
      const { data } = await getMyAlerts(params);
      setAlerts(data);
    } catch {
      setError('Failed to load alerts');
    }
  };

  useEffect(() => { fetchAlerts(); }, [filter]);

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id);
      await fetchAlerts();
    } catch {
      setError('Failed to mark as read');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">Security Alerts</h1>
            <p className="text-slate-600">Real-time security event notifications</p>
          </div>
          <button onClick={() => navigate('/dashboard')} className="text-sm text-brand-600 hover:text-brand-700">&larr; Back to Dashboard</button>
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6">
          <select
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={filter.severity}
            onChange={(e) => setFilter({ severity: e.target.value })}
          >
            <option value="">All severities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert._id}
              className={`rounded-lg border p-4 shadow-sm ${
                alert.isRead ? 'bg-white border-slate-200' : 'bg-brand-50 border-brand-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${severityColors[alert.severity] || ''}`}>
                      {alert.severity}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {typeLabels[alert.type] || alert.type}
                    </span>
                    {!alert.isRead && (
                      <span className="h-2 w-2 rounded-full bg-brand-600" />
                    )}
                  </div>
                  <p className="text-sm text-slate-800">{alert.message}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {alert.device?.deviceName && `${alert.device.deviceName} \u00b7 `}
                    {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </div>
                {!alert.isRead && (
                  <button
                    onClick={() => handleMarkRead(alert._id)}
                    className="ml-4 shrink-0 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-brand-600 transition hover:bg-brand-50"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
          {alerts.length === 0 && (
            <p className="py-8 text-center text-slate-500">No alerts yet.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default Alerts;
