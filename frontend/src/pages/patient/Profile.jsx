import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { patientService } from '../../services/api';

export default function PatientProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyForm, setHistoryForm] = useState({ condition: '', diagnosis: '', notes: '' });

  useEffect(() => {
    patientService.getProfile()
      .then((res) => {
        setProfile(res.data.patient);
        const p = res.data.patient;
        setForm({ age: p.age, gender: p.gender, phone: p.phone, address: p.address, bloodGroup: p.bloodGroup });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await patientService.updateProfile(form);
      setProfile(res.data.patient);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddHistory = async (e) => {
    e.preventDefault();
    try {
      await patientService.addHistory(historyForm);
      toast.success('Medical history added!');
      setHistoryForm({ condition: '', diagnosis: '', notes: '' });
      setShowHistory(false);
      const res = await patientService.getProfile();
      setProfile(res.data.patient);
    } catch {
      toast.error('Failed to add history');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>My Profile</h1>
      </div>

      {/* User info card */}
      <div className="bg-gradient-to-r from-sky-600 to-cyan-500 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-3xl">👤</div>
          <div>
            <div className="text-xl font-bold">{profile?.userId?.username}</div>
            <div className="text-sky-100">{profile?.userId?.email}</div>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-gray-800 mb-4">Personal Information</h2>
        <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Age</label>
            <input type="number" value={form.age || ''} onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
            <select value={form.gender || ''} onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400">
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
            <input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Blood Group</label>
            <select value={form.bloodGroup || ''} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400">
              {['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b} value={b}>{b || 'Unknown'}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
            <textarea value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })}
              rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
          </div>
          <div className="col-span-2">
            <button type="submit" disabled={saving}
              className="w-full bg-gradient-to-r from-sky-600 to-cyan-500 text-white py-2.5 rounded-xl font-semibold text-sm hover:from-sky-700 hover:to-cyan-600 transition-all disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Medical History */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-800">Medical History</h2>
          <button onClick={() => setShowHistory(!showHistory)}
            className="text-sm text-sky-600 hover:underline font-medium">
            {showHistory ? 'Cancel' : '+ Add Entry'}
          </button>
        </div>
        {showHistory && (
          <form onSubmit={handleAddHistory} className="p-5 border-b bg-sky-50 space-y-3">
            <input value={historyForm.condition} onChange={(e) => setHistoryForm({ ...historyForm, condition: e.target.value })}
              placeholder="Condition (e.g. Diabetes, Hypertension)"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
            <input value={historyForm.diagnosis} onChange={(e) => setHistoryForm({ ...historyForm, diagnosis: e.target.value })}
              placeholder="Diagnosis"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
            <textarea value={historyForm.notes} onChange={(e) => setHistoryForm({ ...historyForm, notes: e.target.value })}
              placeholder="Additional notes" rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
            <button type="submit" className="bg-sky-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-sky-700">Add</button>
          </form>
        )}
        <div className="divide-y">
          {(!profile?.medicalHistory || profile.medicalHistory.length === 0) ? (
            <div className="p-6 text-center text-gray-400 text-sm">No medical history recorded.</div>
          ) : profile.medicalHistory.map((h, i) => (
            <div key={i} className="px-5 py-3">
              <div className="font-medium text-sm text-gray-800">{h.condition}</div>
              {h.diagnosis && <div className="text-xs text-gray-500">Diagnosis: {h.diagnosis}</div>}
              {h.notes && <div className="text-xs text-gray-400 italic">{h.notes}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
