import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { appointmentService, billingService, prescriptionService } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import { format } from 'date-fns';

const statusColors = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-sky-100 text-sky-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [apptRes, billRes, presRes] = await Promise.all([
          appointmentService.getMyAppointments(),
          billingService.getMyBills(),
          prescriptionService.getMyPrescriptions(),
        ]);
        setAppointments(apptRes.data.appointments || []);
        setBills(billRes.data.bills || []);
        setPrescriptions(presRes.data.prescriptions || []);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const upcomingAppts = appointments.filter((a) => ['pending', 'confirmed'].includes(a.status));
  const pendingBills = bills.filter((b) => b.paymentStatus === 'pending');

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>My Health Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your healthcare activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon="📅" label="Upcoming Appts" value={upcomingAppts.length} color="sky" />
        <StatCard icon="💊" label="Prescriptions" value={prescriptions.length} color="emerald" />
        <StatCard icon="💳" label="Pending Bills" value={pendingBills.length} color="amber" />
        <StatCard icon="✅" label="Completed Visits" value={appointments.filter((a) => a.status === 'completed').length} color="teal" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {[
          { to: '/patient/find-doctors', icon: '🔍', label: 'Find a Doctor', color: 'bg-sky-500' },
          { to: '/patient/appointments', icon: '📅', label: 'My Appointments', color: 'bg-cyan-500' },
          { to: '/patient/prescriptions', icon: '💊', label: 'Prescriptions', color: 'bg-emerald-500' },
          { to: '/patient/reports', icon: '📁', label: 'Upload Reports', color: 'bg-violet-500' },
        ].map(({ to, icon, label, color }) => (
          <Link key={to} to={to}
            className={`${color} text-white rounded-xl p-4 text-center hover:opacity-90 transition-opacity shadow-sm`}>
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-sm font-medium">{label}</div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Appointments */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-bold text-gray-800">Upcoming Appointments</h2>
            <Link to="/patient/appointments" className="text-xs text-sky-600 hover:underline font-medium">View all →</Link>
          </div>
          <div className="divide-y">
            {upcomingAppts.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">
                No upcoming appointments.{' '}
                <Link to="/patient/find-doctors" className="text-sky-600 hover:underline">Book one now</Link>
              </div>
            ) : upcomingAppts.slice(0, 4).map((a) => (
              <div key={a._id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm text-gray-800">
                    Dr. {a.doctorId?.userId?.username}
                  </div>
                  <div className="text-xs text-gray-500">
                    {format(new Date(a.appointmentDate), 'dd MMM yyyy')} · {a.timeSlot}
                  </div>
                  <div className="text-xs text-gray-400">{a.doctorId?.specialization}</div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[a.status]}`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Bills */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-bold text-gray-800">Pending Bills</h2>
            <Link to="/patient/bills" className="text-xs text-sky-600 hover:underline font-medium">View all →</Link>
          </div>
          <div className="divide-y">
            {pendingBills.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No pending payments 🎉</div>
            ) : pendingBills.slice(0, 4).map((b) => (
              <div key={b._id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm text-gray-800">#{b.invoiceNumber}</div>
                  <div className="text-xs text-gray-500">{format(new Date(b.createdAt), 'dd MMM yyyy')}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">₹{b.amount}</div>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Pending</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
