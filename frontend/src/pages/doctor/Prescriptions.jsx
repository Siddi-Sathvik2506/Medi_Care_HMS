import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { prescriptionService } from '../../services/api';
import { format } from 'date-fns';

export default function DoctorPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    prescriptionService.getDoctorPrescriptions()
      .then((res) => setPrescriptions(res.data.prescriptions || []))
      .catch(() => toast.error('Failed to load prescriptions'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Issued Prescriptions</h1>
        <p className="text-gray-500 text-sm mt-1">{prescriptions.length} total</p>
      </div>

      {prescriptions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">No prescriptions issued yet.</div>
      ) : (
        <div className="space-y-3">
          {prescriptions.map((p) => (
            <div key={p._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between p-5 cursor-pointer" onClick={() => setExpanded(expanded === p._id ? null : p._id)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">👤</div>
                  <div>
                    <div className="font-semibold text-gray-900">{p.patientId?.userId?.username}</div>
                    <div className="text-xs text-gray-500">{format(new Date(p.createdAt), 'dd MMM yyyy')}</div>
                    {p.diagnosis && <div className="text-xs text-emerald-600">{p.diagnosis}</div>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
                    {p.medicines?.length} med(s)
                  </span>
                  <span className="text-gray-400">{expanded === p._id ? '▲' : '▼'}</span>
                </div>
              </div>
              {expanded === p._id && (
                <div className="border-t px-5 py-4 bg-gray-50 space-y-2">
                  {p.medicines?.map((m, i) => (
                    <div key={i} className="bg-white rounded-xl border border-gray-100 p-3 text-sm">
                      <div className="font-medium text-gray-800">{m.name}</div>
                      <div className="text-xs text-gray-500">{[m.dosage, m.frequency, m.duration].filter(Boolean).join(' · ')}</div>
                    </div>
                  ))}
                  {p.notes && <div className="text-xs text-gray-500 italic">Notes: {p.notes}</div>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
