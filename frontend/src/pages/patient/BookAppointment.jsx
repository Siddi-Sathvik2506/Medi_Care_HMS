import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { doctorService, appointmentService } from '../../services/api';
import { format, addDays } from 'date-fns';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [form, setForm] = useState({ appointmentDate: '', timeSlot: '', reason: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Generate next 14 days
  const availableDates = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(new Date(), i + 1);
    return { value: format(d, 'yyyy-MM-dd'), label: format(d, 'EEE, dd MMM') };
  });

  useEffect(() => {
    doctorService.getById(doctorId)
      .then((res) => setDoctor(res.data.doctor))
      .catch(() => toast.error('Doctor not found'))
      .finally(() => setLoading(false));
  }, [doctorId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.appointmentDate || !form.timeSlot) {
      return toast.error('Please select a date and time slot');
    }
    setSubmitting(true);
    try {
      await appointmentService.book({ doctorId, ...form });
      toast.success('Appointment booked successfully!');
      navigate('/patient/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div></div>;
  if (!doctor) return <div className="text-center text-red-500 py-10">Doctor not found.</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Book Appointment</h1>
        <p className="text-gray-500 text-sm mt-1">Select your preferred date and time</p>
      </div>

      {/* Doctor Info Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6 flex items-center gap-4">
        <div className="w-14 h-14 bg-sky-100 rounded-full flex items-center justify-center text-2xl">🩺</div>
        <div>
          <h2 className="font-bold text-gray-900">Dr. {doctor.userId?.username}</h2>
          <div className="text-sm text-sky-600">{doctor.specialization}</div>
          <div className="text-xs text-gray-500">{doctor.qualifications} · {doctor.experience} yrs exp</div>
        </div>
        <div className="ml-auto text-right">
          <div className="text-xl font-bold text-gray-900">₹{doctor.consultationFee}</div>
          <div className="text-xs text-gray-400">Consultation fee</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Date Selection */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Select Date</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {availableDates.map((d) => (
              <button key={d.value} type="button"
                onClick={() => setForm({ ...form, appointmentDate: d.value })}
                className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all ${
                  form.appointmentDate === d.value
                    ? 'bg-sky-600 text-white border-sky-600 shadow-md'
                    : 'border-gray-200 text-gray-600 hover:border-sky-300 hover:bg-sky-50'
                }`}>
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Time Slot */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Select Time Slot</h3>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {TIME_SLOTS.map((slot) => (
              <button key={slot} type="button"
                onClick={() => setForm({ ...form, timeSlot: slot })}
                className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all ${
                  form.timeSlot === slot
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'border-gray-200 text-gray-600 hover:border-sky-300 hover:bg-sky-50'
                }`}>
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Reason */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Reason for Visit</h3>
          <textarea
            name="reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
            rows={3} placeholder="Describe your symptoms or reason for consultation..."
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none"
          />
        </div>

        <button type="submit" disabled={submitting}
          className="w-full bg-gradient-to-r from-sky-600 to-cyan-500 text-white py-3 rounded-xl font-bold hover:from-sky-700 hover:to-cyan-600 transition-all shadow-md shadow-sky-200 disabled:opacity-60">
          {submitting ? 'Booking...' : `Confirm Appointment — ₹${doctor.consultationFee}`}
        </button>
      </form>
    </div>
  );
}
