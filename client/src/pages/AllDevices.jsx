import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllDevices, updateDeviceStatus } from '../services/deviceService';

const statusBadge = (status) => {
  const colors = {
    active: 'bg-green-100 text-green-800',
    flagged: 'bg-yellow-100 text-yellow-800',
    quarantined: 'bg-red-100 text-red-800',
  };
  return `rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}`;
};

const AllDevices = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [filters, setFilters] = useState({ status: '', deviceType: '' });
  const [error, setError] = useState('');

  const fetchDevices = async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.deviceType) params.deviceType = filters.deviceType;
      const { data } = await getAllDevices(params);
      setDevices(data);
    } catch {
      setError('Failed to load devices');
    }
  };

  useEffect(() => { fetchDevices(); }, [filters]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateDeviceStatus(id, status);
      await fetchDevices();
    } catch {
      setError('Failed to update status');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">All Devices</h1>
            <p className="text-slate-600">Admin view \u2014 manage all registered devices</p>
          </div>
          <button onClick={() => navigate('/dashboard')} className="text-sm text-brand-600 hover:text-brand-700">&larr; Back to Dashboard</button>
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 flex gap-4">
          <select
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="flagged">Flagged</option>
            <option value="quarantined">Quarantined</option>
          </select>
          <select
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={filters.deviceType}
            onChange={(e) => setFilters({ ...filters, deviceType: e.target.value })}
          >
            <option value="">All types</option>
            <option value="Android">Android</option>
            <option value="iOS">iOS</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700">Device</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Owner</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Type</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Status</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Last Seen</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {devices.map((device) => (
                <tr key={device._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{device.deviceName}</td>
                  <td className="px-4 py-3 text-slate-600">{device.owner?.name || 'Unknown'}</td>
                  <td className="px-4 py-3 text-slate-600">{device.deviceType}</td>
                  <td className="px-4 py-3">
                    <select
                      className={`rounded-md px-2 py-1 text-xs font-medium ${statusBadge(device.status).replace(/^.*?(bg-[\w-]+).*?(text-[\w-]+).*$/, '$1 $2')}`}
                      value={device.status}
                      onChange={(e) => handleStatusChange(device._id, e.target.value)}
                    >
                      <option value="active">Active</option>
                      <option value="flagged">Flagged</option>
                      <option value="quarantined">Quarantined</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(device.lastSeen).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-slate-400">{device._id.slice(-6)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {devices.length === 0 && (
            <p className="py-8 text-center text-slate-500">No devices found.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default AllDevices;
