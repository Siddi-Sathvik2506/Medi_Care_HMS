import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { patientService } from '../../services/api';
import { format } from 'date-fns';

export default function MedicalReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await patientService.getReports();
      setReports(res.data.reports || []);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('report', file);
      formData.append('description', description);
      await patientService.uploadReport(formData);
      toast.success('Report uploaded!');
      setFile(null);
      setDescription('');
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const getIcon = (name = '') => {
    if (name.match(/\.(jpg|jpeg|png)$/i)) return '🖼️';
    if (name.match(/\.pdf$/i)) return '📄';
    return '📁';
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Medical Reports</h1>
        <p className="text-gray-500 text-sm mt-1">Upload and manage your medical reports</p>
      </div>

      {/* Upload form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="font-bold text-gray-800 mb-4">Upload New Report</h2>
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Select File</label>
            <div className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${file ? 'border-sky-400 bg-sky-50' : 'border-gray-200 hover:border-sky-300'}`}
              onClick={() => document.getElementById('fileInput').click()}>
              <input id="fileInput" type="file" className="hidden"
                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])} />
              {file ? (
                <div>
                  <div className="text-3xl mb-1">{getIcon(file.name)}</div>
                  <div className="text-sm font-medium text-sky-600">{file.name}</div>
                  <div className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
              ) : (
                <div>
                  <div className="text-3xl mb-2">📤</div>
                  <div className="text-sm text-gray-500">Click to upload a report</div>
                  <div className="text-xs text-gray-400 mt-1">PDF, JPG, PNG, DOC — max 10MB</div>
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Description (optional)</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Blood test report - Jan 2025"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
          </div>
          <button type="submit" disabled={uploading || !file}
            className="w-full bg-gradient-to-r from-sky-600 to-cyan-500 text-white py-2.5 rounded-xl font-semibold text-sm hover:from-sky-700 hover:to-cyan-600 transition-all shadow-md shadow-sky-200 disabled:opacity-50">
            {uploading ? 'Uploading...' : 'Upload Report'}
          </button>
        </form>
      </div>

      {/* Reports list */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="p-5 border-b">
          <h2 className="font-bold text-gray-800">Uploaded Reports ({reports.length})</h2>
        </div>
        {reports.length === 0 ? (
          <div className="p-12 text-center text-gray-400">No reports uploaded yet.</div>
        ) : (
          <div className="divide-y">
            {reports.map((r) => (
              <div key={r._id} className="px-5 py-4 flex items-center gap-4">
                <div className="text-2xl">{getIcon(r.originalName)}</div>
                <div className="flex-1">
                  <div className="font-medium text-sm text-gray-800">{r.originalName}</div>
                  {r.description && <div className="text-xs text-gray-500">{r.description}</div>}
                  <div className="text-xs text-gray-400">{format(new Date(r.uploadedAt), 'dd MMM yyyy')}</div>
                </div>
                <a href={`/uploads/${r.filename}`} target="_blank" rel="noopener noreferrer"
                  className="text-xs text-sky-600 hover:underline font-medium px-3 py-1.5 border border-sky-200 rounded-lg hover:bg-sky-50 transition-colors">
                  View
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
