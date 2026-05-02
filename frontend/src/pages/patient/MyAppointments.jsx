import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { appointmentService } from '../../services/api';
import { format } from 'date-fns';

const statusColors = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-sky-100 text-sky-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchAppointments = async () => {
    try {
      const res = await appointmentService.getMyAppointments();
      setAppointments(res.data.appointments || []);
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await appointmentService.cancel(id);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>My Appointments</h1>
        <p className="text-gray-500 text-sm mt-1">{appointments.length} total appointments</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all border ${
              filter === s ? 'bg-sky-600 text-white border-sky-600' : 'border-gray-200 text-gray-600 hover:border-sky-300'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
          <div className="text-5xl mb-3">📅</div>
          <p className="text-gray-500">No appointments found.</p>
          <Link to="/patient/find-doctors" className="mt-3 inline-block text-sky-600 hover:underline text-sm font-medium">
            Book an appointment →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <div key={a._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🩺</div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">Dr. {a.doctorId?.userId?.username}</div>
                <div className="text-sm text-sky-600">{a.doctorId?.specialization}</div>
                <div className="text-sm text-gray-500 mt-1">
                  📅 {format(new Date(a.appointmentDate), 'EEE, dd MMM yyyy')} · 🕒 {a.timeSlot}
                </div>
                {a.reason && <div className="text-xs text-gray-400 mt-0.5">Reason: {a.reason}</div>}
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[a.status]}`}>
                  {a.status}
                </span>
                {['pending', 'confirmed'].includes(a.status) && (
                  <button onClick={() => handleCancel(a._id)}
                    className="text-xs text-red-500 hover:text-red-700 font-medium px-3 py-1 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
