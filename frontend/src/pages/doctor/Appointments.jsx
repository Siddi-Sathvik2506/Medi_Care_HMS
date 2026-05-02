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

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedAppt, setSelectedAppt] = useState(null);

  const fetchAppointments = async () => {
    try {
      const res = await appointmentService.getDoctorAppointments();
      setAppointments(res.data.appointments || []);
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleStatus = async (id, status, notes = '') => {
    try {
      await appointmentService.updateStatus(id, { status, notes });
      toast.success(`Appointment ${status}!`);
      fetchAppointments();
      setSelectedAppt(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Appointments</h1>
        <p className="text-gray-500 text-sm mt-1">{appointments.length} total appointments</p>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all border ${
              filter === s ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-200 text-gray-600 hover:border-emerald-300'
            }`}>
            {s} {s !== 'all' && `(${appointments.filter((a) => a.status === s).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">No appointments found.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <div key={a._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-11 h-11 bg-emerald-100 rounded-xl flex items-center justify-center text-xl">👤</div>
                  <div>
                    <div className="font-semibold text-gray-900">{a.patientId?.userId?.username}</div>
                    <div className="text-xs text-gray-500">{a.patientId?.userId?.email}</div>
                    <div className="text-sm text-gray-600 mt-0.5">
                      📅 {format(new Date(a.appointmentDate), 'EEE, dd MMM yyyy')} · 🕒 {a.timeSlot}
                    </div>
                    {a.reason && <div className="text-xs text-gray-400">Reason: {a.reason}</div>}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[a.status]}`}>
                    {a.status}
                  </span>
                  {a.status === 'pending' && (
                    <>
                      <button onClick={() => handleStatus(a._id, 'confirmed')}
                        className="text-xs bg-sky-600 text-white px-3 py-1.5 rounded-lg hover:bg-sky-700 font-medium">
                        Confirm
                      </button>
                      <button onClick={() => handleStatus(a._id, 'cancelled')}
                        className="text-xs text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 font-medium">
                        Decline
                      </button>
                    </>
                  )}
                  {a.status === 'confirmed' && (
                    <>
                      <button onClick={() => handleStatus(a._id, 'completed')}
                        className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 font-medium">
                        Mark Done
                      </button>
                      <Link to={`/doctor/prescriptions/add/${a._id}`}
                        className="text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700 font-medium">
                        + Prescription
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
