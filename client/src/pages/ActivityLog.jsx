import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActivityLog } from '../services/alertService';

const eventIcons = {
  login: '🔐',
  failed_login: '🚫',
  logout: '👋',
  device_registered: '📱',
  app_install: '📦',
  permission_change: '🔑',
  file_scan: '🔍',
  malware_detected: '🦠',
  file_encrypted: '🔒',
  file_decrypted: '🔓',
  alert_triggered: '⚠️',
};

const ActivityLogPage = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState({ eventType: '' });
  const [error, setError] = useState('');

  const fetchLogs = async () => {
    try {
      const params = {};
      if (filter.eventType) params.eventType = filter.eventType;
      const { data } = await getActivityLog(params);
      setLogs(data);
    } catch {
      setError('Failed to load activity log');
    }
  };

  useEffect(() => { fetchLogs(); }, [filter]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">Activity Log</h1>
            <p className="text-slate-600">Chronological event timeline</p>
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
            value={filter.eventType}
            onChange={(e) => setFilter({ eventType: e.target.value })}
          >
            <option value="">All events</option>
            <option value="login">Login</option>
            <option value="failed_login">Failed Login</option>
            <option value="logout">Logout</option>
            <option value="device_registered">Device Registered</option>
            <option value="app_install">App Install</option>
            <option value="permission_change">Permission Change</option>
            <option value="file_scan">File Scan</option>
            <option value="malware_detected">Malware Detected</option>
            <option value="file_encrypted">File Encrypted</option>
            <option value="file_decrypted">File Decrypted</option>
          </select>
        </div>

        <div className="relative">
          <div className="absolute left-5 top-0 h-full w-0.5 bg-slate-200" />
          <div className="space-y-6">
            {logs.map((log) => (
              <div key={log._id} className="relative flex items-start gap-4 pl-6">
                <div className="absolute left-3.5 mt-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white">
                  <div className="h-2 w-2 rounded-full bg-brand-600" />
                </div>
                <div className="flex-1 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{eventIcons[log.eventType] || '📝'}</span>
                    <span className="text-sm font-medium text-slate-900">
                      {log.eventType.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{log.description}</p>
                  {log.device?.deviceName && (
                    <p className="mt-0.5 text-xs text-slate-400">Device: {log.device.deviceName}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          {logs.length === 0 && (
            <p className="py-8 text-center text-slate-500">No activity recorded yet.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default ActivityLogPage;
