import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { doctorService } from '../../services/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SPECS = ['General Physician', 'Cardiologist', 'Dermatologist', 'Orthopedic', 'Neurologist', 'Pediatrician', 'Gynecologist', 'ENT Specialist', 'Ophthalmologist', 'Psychiatrist', 'Dentist', 'Radiologist'];

export default function DoctorProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    doctorService.getProfile()
      .then((res) => {
        const d = res.data.doctor;
        setProfile(d);
        setForm({ specialization: d.specialization, qualifications: d.qualifications, experience: d.experience, phone: d.phone, consultationFee: d.consultationFee, bio: d.bio });
        // Build availability with all 7 days
        const avail = DAYS.map((day) => {
          const existing = d.availability?.find((a) => a.day === day);
          return existing || { day, startTime: '09:00', endTime: '17:00', isAvailable: false };
        });
        setAvailability(avail);
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await doctorService.updateProfile(form);
      setProfile(res.data.doctor);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleAvailability = async () => {
    try {
      await doctorService.updateAvailability({ availability });
      toast.success('Availability updated!');
    } catch {
      toast.error('Failed to update availability');
    }
  };

  const toggleDay = (i) => {
    const updated = [...availability];
    updated[i] = { ...updated[i], isAvailable: !updated[i].isAvailable };
    setAvailability(updated);
  };

  const updateSlot = (i, field, value) => {
    const updated = [...availability];
    updated[i] = { ...updated[i], [field]: value };
    setAvailability(updated);
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>My Profile</h1>

      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-2xl p-6 text-white flex items-center gap-4">
        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-3xl">🩺</div>
        <div>
          <div className="text-xl font-bold">Dr. {profile?.userId?.username}</div>
          <div className="text-emerald-100">{profile?.userId?.email}</div>
          <div className="text-sm text-emerald-200 mt-0.5">{profile?.specialization}</div>
        </div>
      </div>

      {/* Profile form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-gray-800 mb-4">Professional Information</h2>
        <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-600 block mb-1">Specialization</label>
            <select value={form.specialization || ''} onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
              {SPECS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Experience (years)</label>
            <input type="number" value={form.experience || ''} onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Consultation Fee (₹)</label>
            <input type="number" value={form.consultationFee || ''} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Phone</label>
            <input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Qualifications</label>
            <input value={form.qualifications || ''} onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
              placeholder="MBBS, MD..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
          </div>
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-600 block mb-1">Bio</label>
            <textarea value={form.bio || ''} onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={3} placeholder="About yourself..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" />
          </div>
          <div className="col-span-2">
            <button type="submit" disabled={saving}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-2.5 rounded-xl font-semibold text-sm hover:from-emerald-700 hover:to-teal-600 transition-all disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Availability */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-gray-800 mb-4">Weekly Availability</h2>
        <div className="space-y-2">
          {availability.map((slot, i) => (
            <div key={slot.day} className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${slot.isAvailable ? 'border-emerald-200 bg-emerald-50' : 'border-gray-100 bg-gray-50'}`}>
              <input type="checkbox" checked={slot.isAvailable} onChange={() => toggleDay(i)}
                className="w-4 h-4 accent-emerald-600 cursor-pointer" />
              <span className="font-medium text-sm text-gray-700 w-24">{slot.day}</span>
              {slot.isAvailable && (
                <div className="flex items-center gap-2 ml-auto">
                  <input type="time" value={slot.startTime} onChange={(e) => updateSlot(i, 'startTime', e.target.value)}
                    className="px-2 py-1 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-400" />
                  <span className="text-gray-400 text-xs">to</span>
                  <input type="time" value={slot.endTime} onChange={(e) => updateSlot(i, 'endTime', e.target.value)}
                    className="px-2 py-1 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-400" />
                </div>
              )}
            </div>
          ))}
        </div>
        <button onClick={handleAvailability}
          className="w-full mt-4 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-2.5 rounded-xl font-semibold text-sm hover:from-emerald-700 hover:to-teal-600 transition-all">
          Update Availability
        </button>
      </div>
    </div>
  );
}
