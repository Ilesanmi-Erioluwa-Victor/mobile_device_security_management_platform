import React, { useState, useEffect } from 'react';
import { registerDevice, getMyDevices, deleteDevice, pingDevice } from '../services/deviceService';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const statusBadge = (status) => {
  const colors = {
    active: 'bg-green-100 text-green-800',
    flagged: 'bg-yellow-100 text-yellow-800',
    quarantined: 'bg-red-100 text-red-800',
  };
  return `rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}`;
};

const MyDevices = () => {
  const { user } = useAuth();
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState({ deviceName: '', deviceType: 'Android', osVersion: '' });
  const [error, setError] = useState('');

  const fetchDevices = async () => {
    try {
      const { data } = await getMyDevices();
      setDevices(data);
    } catch {
      setError('Failed to load devices');
    }
  };

  useEffect(() => { fetchDevices(); }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await registerDevice(form);
      setForm({ deviceName: '', deviceType: 'Android', osVersion: '' });
      await fetchDevices();
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this device?')) return;
    try {
      await deleteDevice(id);
      await fetchDevices();
    } catch {
      setError('Failed to delete device');
    }
  };

  const handlePing = async (id) => {
    try {
      await pingDevice(id);
      await fetchDevices();
    } catch {
      setError('Failed to ping device');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">My Devices</h1>
            <p className="mt-1 text-slate-600">Register and manage your mobile devices</p>
          </div>
          <Link to="/dashboard" className="text-sm text-brand-600 hover:text-brand-700">
            &larr; Back to Dashboard
          </Link>
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="mb-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Register New Device</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              className="rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600"
              placeholder="Device name"
              value={form.deviceName}
              onChange={(e) => setForm({ ...form, deviceName: e.target.value })}
              required
            />
            <select
              className="rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600"
              value={form.deviceType}
              onChange={(e) => setForm({ ...form, deviceType: e.target.value })}
            >
              <option value="Android">Android</option>
              <option value="iOS">iOS</option>
            </select>
            <input
              className="rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600"
              placeholder="OS version (optional)"
              value={form.osVersion}
              onChange={(e) => setForm({ ...form, osVersion: e.target.value })}
            />
          </div>
          <button
            type="submit"
            className="mt-4 rounded-md bg-brand-600 px-6 py-2 font-semibold text-white transition hover:bg-brand-700"
          >
            Register Device
          </button>
        </form>

        <div className="space-y-3">
          {devices.map((device) => (
            <div key={device._id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">{device.deviceName}</span>
                  <span className={statusBadge(device.status)}>{device.status}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {device.deviceType}{device.osVersion ? ` \u00b7 OS ${device.osVersion}` : ''}
                  {' '}\u00b7 Last seen: {new Date(device.lastSeen).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/devices/${device._id}/permissions`}
                  className="rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  Permissions
                </Link>
                <Link
                  to={`/devices/${device._id}/scan`}
                  className="rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  Scan
                </Link>
                <button
                  onClick={() => handlePing(device._id)}
                  className="rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  Ping
                </button>
                <button
                  onClick={() => handleDelete(device._id)}
                  className="rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {devices.length === 0 && (
            <p className="py-8 text-center text-slate-500">No devices registered yet.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default MyDevices;
