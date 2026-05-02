import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { adminService } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PIE_COLORS = ['#0ea5e9', '#14b8a6', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then((res) => setStats(res.data.stats))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-500"></div></div>;

  const trendData = stats?.appointmentTrend?.map((t) => ({
    name: `${MONTHS[t._id.month - 1]} ${t._id.year}`,
    appointments: t.count,
  })) || [];

  const statusData = [
    { name: 'Pending', value: stats?.pendingAppointments || 0 },
    { name: 'Completed', value: stats?.completedAppointments || 0 },
    { name: 'Others', value: Math.max(0, (stats?.totalAppointments || 0) - (stats?.pendingAppointments || 0) - (stats?.completedAppointments || 0)) },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">System-wide overview and analytics</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard icon="👥" label="Total Patients" value={stats?.totalPatients} color="sky" />
        <StatCard icon="🩺" label="Active Doctors" value={stats?.totalDoctors} color="emerald" />
        <StatCard icon="📅" label="Total Appts" value={stats?.totalAppointments} color="violet" />
        <StatCard icon="⏳" label="Pending" value={stats?.pendingAppointments} color="amber" />
        <StatCard icon="✅" label="Completed" value={stats?.completedAppointments} color="teal" />
        <StatCard icon="💰" label="Revenue (₹)" value={stats?.totalRevenue?.toLocaleString('en-IN')} color="rose" />
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Appointment trend */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-bold text-gray-800 mb-4">Appointment Trend (6 months)</h2>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="appointments" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Not enough data yet</div>
          )}
        </div>

        {/* Status breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-bold text-gray-800 mb-4">Appointment Status Breakdown</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No appointment data</div>
          )}
        </div>
      </div>

      {/* Revenue card */}
      <div className="mt-6 bg-gradient-to-r from-violet-600 to-purple-500 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-violet-200 text-sm font-medium mb-1">Total Revenue Collected</div>
            <div className="text-4xl font-bold">₹{stats?.totalRevenue?.toLocaleString('en-IN') || 0}</div>
            <div className="text-violet-200 text-sm mt-1">From {stats?.completedAppointments} completed consultations</div>
          </div>
          <div className="text-6xl opacity-20">💰</div>
        </div>
      </div>
    </div>
  );
}
