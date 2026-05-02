import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { appointmentService, prescriptionService } from '../../services/api';
import { format } from 'date-fns';

const emptyMedicine = { name: '', dosage: '', frequency: '', duration: '', instructions: '' };

export default function AddPrescription() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [form, setForm] = useState({ diagnosis: '', notes: '', followUpDate: '', medicines: [{ ...emptyMedicine }] });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    appointmentService.getById(appointmentId)
      .then((res) => setAppointment(res.data.appointment))
      .catch(() => toast.error('Appointment not found'))
      .finally(() => setLoading(false));
  }, [appointmentId]);

  const addMedicine = () => setForm({ ...form, medicines: [...form.medicines, { ...emptyMedicine }] });
  const removeMedicine = (i) => setForm({ ...form, medicines: form.medicines.filter((_, idx) => idx !== i) });
  const updateMedicine = (i, field, value) => {
    const updated = [...form.medicines];
    updated[i] = { ...updated[i], [field]: value };
    setForm({ ...form, medicines: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validMeds = form.medicines.filter((m) => m.name.trim());
    if (validMeds.length === 0) return toast.error('Add at least one medicine');

    setSubmitting(true);
    try {
      await prescriptionService.add({
        patientId: appointment.patientId._id,
        appointmentId,
        ...form,
        medicines: validMeds,
      });
      // Mark appointment as completed
      await appointmentService.updateStatus(appointmentId, { status: 'completed' });
      toast.success('Prescription added and appointment completed!');
      navigate('/doctor/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add prescription');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div></div>;
  if (!appointment) return <div className="text-center text-red-500 py-10">Appointment not found.</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Add Prescription</h1>
      </div>

      {/* Patient info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-xl">👤</div>
        <div>
          <div className="font-bold">{appointment.patientId?.userId?.username}</div>
          <div className="text-sm text-gray-500">{appointment.patientId?.userId?.email}</div>
          <div className="text-xs text-gray-400">
            {format(new Date(appointment.appointmentDate), 'dd MMM yyyy')} · {appointment.timeSlot}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Diagnosis */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Diagnosis & Notes</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Diagnosis *</label>
              <input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} required
                placeholder="e.g. Acute Viral Fever"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Clinical Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3} placeholder="Additional observations..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Follow-up Date</label>
              <input type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
            </div>
          </div>
        </div>

        {/* Medicines */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800">Medications</h3>
            <button type="button" onClick={addMedicine}
              className="text-sm text-emerald-600 font-medium hover:underline">+ Add Medicine</button>
          </div>
          <div className="space-y-4">
            {form.medicines.map((med, i) => (
              <div key={i} className="border border-gray-100 rounded-xl p-4 relative">
                {form.medicines.length > 1 && (
                  <button type="button" onClick={() => removeMedicine(i)}
                    className="absolute top-2 right-2 text-red-400 hover:text-red-600 text-sm">✕</button>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs text-gray-500 block mb-1">Medicine Name *</label>
                    <input value={med.name} onChange={(e) => updateMedicine(i, 'name', e.target.value)}
                      placeholder="e.g. Paracetamol 500mg"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Dosage</label>
                    <input value={med.dosage} onChange={(e) => updateMedicine(i, 'dosage', e.target.value)}
                      placeholder="1 tablet"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Frequency</label>
                    <input value={med.frequency} onChange={(e) => updateMedicine(i, 'frequency', e.target.value)}
                      placeholder="Twice daily"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Duration</label>
                    <input value={med.duration} onChange={(e) => updateMedicine(i, 'duration', e.target.value)}
                      placeholder="5 days"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Instructions</label>
                    <input value={med.instructions} onChange={(e) => updateMedicine(i, 'instructions', e.target.value)}
                      placeholder="After food"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" disabled={submitting}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl font-bold hover:from-emerald-700 hover:to-teal-600 transition-all shadow-md disabled:opacity-60">
          {submitting ? 'Submitting...' : 'Submit Prescription & Complete Appointment'}
        </button>
      </form>
    </div>
  );
}
