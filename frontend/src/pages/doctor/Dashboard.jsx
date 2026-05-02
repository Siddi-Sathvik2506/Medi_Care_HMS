import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { appointmentService, prescriptionService } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import { format } from 'date-fns';

const statusColors = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-sky-100 text-sky-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentService.getDoctorAppointments()
      .then((res) => setAppointments(res.data.appointments || []))
      .catch(() => toast.error('Failed to load appointments'))
      .finally(() => setLoading(false));
  }, []);

  const todayAppts = appointments.filter((a) => {
    const today = new Date(); const d = new Date(a.appointmentDate);
    return d.toDateString() === today.toDateString() && a.status !== 'cancelled';
  });
  const pending = appointments.filter((a) => a.status === 'pending');
  const completed = appointments.filter((a) => a.status === 'completed');

  const handleConfirm = async (id) => {
    try {
      await appointmentService.updateStatus(id, { status: 'confirmed' });
      toast.success('Appointment confirmed!');
      const res = await appointmentService.getDoctorAppointments();
      setAppointments(res.data.appointments || []);
    } catch {
      toast.error('Failed to update');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Doctor Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your appointments and patients</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon="📅" label="Today's Appointments" value={todayAppts.length} color="emerald" />
        <StatCard icon="⏳" label="Pending Requests" value={pending.length} color="amber" />
        <StatCard icon="✅" label="Completed Today" value={todayAppts.filter((a) => a.status === 'completed').length} color="teal" />
        <StatCard icon="📊" label="Total Completed" value={completed.length} color="sky" />
      </div>

      {/* Today's schedule */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-800">Today's Schedule</h2>
          <Link to="/doctor/appointments" className="text-xs text-emerald-600 hover:underline font-medium">View all →</Link>
        </div>
        <div className="divide-y">
          {todayAppts.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">No appointments scheduled for today.</div>
          ) : todayAppts.map((a) => (
            <div key={a._id} className="px-5 py-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-lg flex-shrink-0">👤</div>
              <div className="flex-1">
                <div className="font-semibold text-sm text-gray-900">{a.patientId?.userId?.username}</div>
                <div className="text-xs text-gray-500">🕒 {a.timeSlot} · {a.reason || 'No reason specified'}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[a.status]}`}>
                  {a.status}
                </span>
                {a.status === 'pending' && (
                  <button onClick={() => handleConfirm(a._id)}
                    className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors font-medium">
                    Confirm
                  </button>
                )}
                {a.status === 'confirmed' && (
                  <Link to={`/doctor/prescriptions/add/${a._id}`}
                    className="text-xs bg-sky-600 text-white px-3 py-1.5 rounded-lg hover:bg-sky-700 transition-colors font-medium">
                    + Prescription
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pending requests */}
      {pending.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <h3 className="font-bold text-amber-800 mb-3">⏳ Pending Appointment Requests ({pending.length})</h3>
          <div className="space-y-2">
            {pending.slice(0, 3).map((a) => (
              <div key={a._id} className="bg-white rounded-xl border border-amber-100 px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm text-gray-800">{a.patientId?.userId?.username}</div>
                  <div className="text-xs text-gray-500">
                    {format(new Date(a.appointmentDate), 'dd MMM yyyy')} · {a.timeSlot}
                  </div>
                </div>
                <button onClick={() => handleConfirm(a._id)}
                  className="text-xs bg-amber-500 text-white px-3 py-1.5 rounded-lg hover:bg-amber-600 font-medium">
                  Confirm
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
