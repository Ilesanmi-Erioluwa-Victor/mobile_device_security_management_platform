import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  addPermission,
  getPermissionsByDevice,
  updatePermission,
  deletePermission,
} from '../services/permissionService';

const ALL_PERMISSIONS = ['camera', 'location', 'contacts', 'storage', 'microphone'];

const riskBadge = (level) => {
  const colors = { low: 'bg-green-100 text-green-800', medium: 'bg-yellow-100 text-yellow-800', high: 'bg-red-100 text-red-800' };
  return `rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[level] || 'bg-gray-100 text-gray-800'}`;
};

const DevicePermissions = () => {
  const { deviceId } = useParams();
  const [permissions, setPermissions] = useState([]);
  const [form, setForm] = useState({ appName: '', perms: [] });
  const [error, setError] = useState('');

  const fetchPermissions = async () => {
    try {
      const { data } = await getPermissionsByDevice(deviceId);
      setPermissions(data);
    } catch {
      setError('Failed to load permissions');
    }
  };

  useEffect(() => { fetchPermissions(); }, [deviceId]);

  const togglePerm = (perm) => {
    setForm((prev) => ({
      ...prev,
      perms: prev.perms.includes(perm)
        ? prev.perms.filter((p) => p !== perm)
        : [...prev.perms, perm],
    }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await addPermission({ device: deviceId, appName: form.appName, permissions: form.perms });
      setForm({ appName: '', perms: [] });
      await fetchPermissions();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add app');
    }
  };

  const handleToggleRisk = async (id, currentPerms) => {
    if (currentPerms.length < 2) {
      const all = [...currentPerms, 'camera', 'location', 'microphone'].slice(0, 3);
      try {
        await updatePermission(id, { permissions: all });
        await fetchPermissions();
      } catch {
        setError('Failed to update');
      }
    } else {
      try {
        await updatePermission(id, { permissions: ['storage'] });
        await fetchPermissions();
      } catch {
        setError('Failed to update');
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this permission record?')) return;
    try {
      await deletePermission(id);
      await fetchPermissions();
    } catch {
      setError('Failed to delete');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-950">App Permissions</h1>
          <Link to="/devices" className="text-sm text-brand-600 hover:text-brand-700">
            &larr; Back to Devices
          </Link>
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleAdd} className="mb-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Add App</h2>
          <input
            className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-brand-600"
            placeholder="App name"
            value={form.appName}
            onChange={(e) => setForm({ ...form, appName: e.target.value })}
            required
          />
          <div className="mb-4 flex flex-wrap gap-3">
            {ALL_PERMISSIONS.map((perm) => (
              <label key={perm} className="flex items-center gap-1.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.perms.includes(perm)}
                  onChange={() => togglePerm(perm)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                {perm.charAt(0).toUpperCase() + perm.slice(1)}
              </label>
            ))}
          </div>
          <button
            type="submit"
            className="rounded-md bg-brand-600 px-6 py-2 font-semibold text-white transition hover:bg-brand-700"
          >
            Add App
          </button>
        </form>

        <div className="space-y-3">
          {permissions.map((perm) => (
            <div key={perm._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900">{perm.appName}</span>
                    <span className={riskBadge(perm.riskLevel)}>{perm.riskLevel} risk</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {perm.permissions.map((p) => (
                      <span key={p} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleRisk(perm._id, perm.permissions)}
                    className="rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                  >
                    Toggle Risk
                  </button>
                  <button
                    onClick={() => handleDelete(perm._id)}
                    className="rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
          {permissions.length === 0 && (
            <p className="py-8 text-center text-slate-500">No apps registered for this device.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default DevicePermissions;
