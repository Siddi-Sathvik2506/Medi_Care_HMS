import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const SPECIALIZATIONS = ['General Physician', 'Cardiologist', 'Dermatologist', 'Orthopedic', 'Neurologist', 'Pediatrician', 'Gynecologist', 'ENT Specialist', 'Ophthalmologist', 'Psychiatrist', 'Dentist', 'Radiologist'];

export default function Register() {
  const [role, setRole] = useState('patient');
  const [form, setForm] = useState({ username: '', email: '', password: '', age: '', gender: '', phone: '', specialization: '', qualifications: '', experience: '', consultationFee: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await register({ ...form, role });
    setLoading(false);
    if (result.success) {
      toast.success('Account created successfully!');
      if (result.role === 'doctor') navigate('/doctor/dashboard');
      else navigate('/patient/dashboard');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-sky-100 rounded-full opacity-50 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-100 rounded-full opacity-50 blur-3xl" />
      </div>

      <div className="relative w-full max-w-lg">
        <div className="bg-white rounded-2xl shadow-2xl shadow-sky-100 overflow-hidden">
          <div className="bg-gradient-to-r from-sky-600 to-cyan-500 px-8 py-7">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center text-lg">🏥</div>
              <div className="text-white font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>MediCare HMS</div>
            </div>
            <h1 className="text-white text-2xl font-bold">Create Account</h1>
            <p className="text-sky-100 text-sm mt-1">Join the healthcare platform</p>
          </div>

          <div className="p-8">
            {/* Role toggle */}
            <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
              {['patient', 'doctor'].map((r) => (
                <button key={r} type="button" onClick={() => setRole(r)}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${role === r ? 'bg-white shadow text-sky-600' : 'text-gray-500 hover:text-gray-700'}`}>
                  {r === 'patient' ? '👤 Patient' : '🩺 Doctor'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Username *</label>
                  <input name="username" value={form.username} onChange={handleChange} required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="johndoe" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="you@example.com" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Password *</label>
                  <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="Minimum 6 characters" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                  <input name="phone" value={form.phone} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="+91 XXXXX XXXXX" />
                </div>

                {role === 'patient' ? (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Age</label>
                      <input type="number" name="age" value={form.age} onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        placeholder="25" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
                      <select name="gender" value={form.gender} onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400">
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Experience (years)</label>
                      <input type="number" name="experience" value={form.experience} onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        placeholder="5" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Specialization *</label>
                      <select name="specialization" value={form.specialization} onChange={handleChange} required={role === 'doctor'}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400">
                        <option value="">Select specialization</option>
                        {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Consultation Fee (₹)</label>
                      <input type="number" name="consultationFee" value={form.consultationFee} onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                        placeholder="500" />
                    </div>
                  </>
                )}
              </div>

              <button type="submit" disabled={loading}
                className="w-full bg-gradient-to-r from-sky-600 to-cyan-500 text-white py-2.5 rounded-xl font-semibold text-sm hover:from-sky-700 hover:to-cyan-600 transition-all shadow-md shadow-sky-200 disabled:opacity-60 mt-2">
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-sky-600 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
