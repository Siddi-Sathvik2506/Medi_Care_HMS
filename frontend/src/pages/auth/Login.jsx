import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(form.email, form.password);
    setLoading(false);
    if (result.success) {
      toast.success('Login successful!');
      if (result.role === 'admin') navigate('/admin/dashboard');
      else if (result.role === 'doctor') navigate('/doctor/dashboard');
      else navigate('/patient/dashboard');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-cyan-50 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-sky-100 rounded-full opacity-50 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-100 rounded-full opacity-50 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl shadow-sky-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-sky-600 to-cyan-500 px-8 py-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🏥</div>
              <div className="text-white font-bold text-lg" style={{ fontFamily: 'Syne, sans-serif' }}>MediCare HMS</div>
            </div>
            <h1 className="text-white text-2xl font-bold">Welcome back</h1>
            <p className="text-sky-100 text-sm mt-1">Sign in to your account to continue</p>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                <input
                  type="email" name="email" value={form.email} onChange={handleChange} required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <input
                  type="password" name="password" value={form.password} onChange={handleChange} required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit" disabled={loading}
                className="w-full bg-gradient-to-r from-sky-600 to-cyan-500 text-white py-2.5 rounded-xl font-semibold text-sm hover:from-sky-700 hover:to-cyan-600 transition-all duration-200 shadow-md shadow-sky-200 disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-sky-600 font-semibold hover:underline">
                Create one
              </Link>
            </p>

            {/* Demo credentials */}
            <div className="mt-5 p-3 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs text-gray-500 font-medium mb-2">Demo Credentials:</p>
              <div className="text-xs text-gray-600 space-y-1">
                <p>👤 Patient: patient@demo.com / demo123</p>
                <p>🩺 Doctor: doctor@demo.com / demo123</p>
                <p>⚙️ Admin: admin@demo.com / demo123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
