import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { scanFile, getScanHistory } from '../services/scanService';

const ScanFile = () => {
  const { deviceId } = useParams();
  const [file, setFile] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    try {
      const { data } = await getScanHistory(deviceId);
      setHistory(data);
    } catch {
      setError('Failed to load scan history');
    }
  };

  useEffect(() => { fetchHistory(); }, [deviceId]);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setError('');
    setScanResult(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('device', deviceId);
      const { data } = await scanFile(formData);
      setScanResult(data);
      await fetchHistory();
    } catch (err) {
      setError(err.response?.data?.message || 'Scan failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-950">File Scan</h1>
          <Link to="/devices" className="text-sm text-brand-600 hover:text-brand-700">
            &larr; Back to Devices
          </Link>
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleScan} className="mb-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Upload File to Scan</h2>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="mb-4 w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
            required
          />
          <button
            type="submit"
            disabled={loading || !file}
            className="rounded-md bg-brand-600 px-6 py-2 font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Scanning...' : 'Scan File'}
          </button>
        </form>

        {scanResult && (
          <div className={`mb-8 rounded-lg border p-4 ${scanResult.threat ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
            <p className={`text-lg font-semibold ${scanResult.threat ? 'text-red-700' : 'text-green-700'}`}>
              {scanResult.threat ? `Threat detected: ${scanResult.threat.name}` : 'File is clean'}
            </p>
            {scanResult.threat && (
              <p className="mt-1 text-sm text-red-600">Severity: {scanResult.threat.severity}</p>
            )}
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700">File</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Result</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Threat</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{log.fileName}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      log.result === 'malicious' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {log.result}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {log.matchedSignature?.threatName || '\u2014'}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {history.length === 0 && (
            <p className="py-8 text-center text-slate-500">No scan history yet.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default ScanFile;
