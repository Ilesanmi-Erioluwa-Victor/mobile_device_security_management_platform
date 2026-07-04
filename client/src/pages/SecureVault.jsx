import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  uploadAndEncrypt,
  listMyFiles,
  downloadAndDecrypt,
  deleteFile,
} from '../services/vaultService';

const SecureVault = () => {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const fetchFiles = async () => {
    try {
      const { data } = await listMyFiles();
      setFiles(data);
    } catch {
      setError('Failed to load files');
    }
  };

  useEffect(() => { fetchFiles(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      await uploadAndEncrypt(formData);
      await fetchFiles();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDownload = async (id, name) => {
    try {
      const { data } = await downloadAndDecrypt(id);
      const url = URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Download failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this file permanently?')) return;
    try {
      await deleteFile(id);
      await fetchFiles();
    } catch {
      setError('Delete failed');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">Secure Vault</h1>
            <p className="text-slate-600">Files are encrypted with AES-256-CBC before storage and decrypted on download.</p>
          </div>
          <button onClick={() => navigate('/dashboard')} className="text-sm text-brand-600 hover:text-brand-700">&larr; Back to Dashboard</button>
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Upload &amp; Encrypt</h2>
          <input
            type="file"
            onChange={handleUpload}
            disabled={uploading}
            className="w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100 disabled:opacity-50"
          />
          {uploading && <p className="mt-2 text-sm text-brand-600">Encrypting &amp; uploading...</p>}
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700">Original Name</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Algorithm</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Uploaded</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {files.map((file) => (
                <tr key={file._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{file.originalName}</td>
                  <td className="px-4 py-3 text-slate-600">{file.algorithm}</td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(file.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownload(file._id, file.originalName)}
                        className="rounded-md bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 transition hover:bg-brand-100"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => handleDelete(file._id)}
                        className="rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {files.length === 0 && (
            <p className="py-8 text-center text-slate-500">No files in vault yet.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default SecureVault;
