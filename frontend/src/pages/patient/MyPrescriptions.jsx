import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { prescriptionService } from '../../services/api';
import { format } from 'date-fns';

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    prescriptionService.getMyPrescriptions()
      .then((res) => setPrescriptions(res.data.prescriptions || []))
      .catch(() => toast.error('Failed to load prescriptions'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>My Prescriptions</h1>
        <p className="text-gray-500 text-sm mt-1">{prescriptions.length} prescriptions issued</p>
      </div>

      {prescriptions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
          <div className="text-5xl mb-3">💊</div>
          <p className="text-gray-500">No prescriptions yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((p) => (
            <div key={p._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-5 cursor-pointer" onClick={() => setExpanded(expanded === p._id ? null : p._id)}>
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-emerald-100 rounded-xl flex items-center justify-center text-xl">💊</div>
                  <div>
                    <div className="font-semibold text-gray-900">Dr. {p.doctorId?.userId?.username}</div>
                    <div className="text-sm text-emerald-600">{p.doctorId?.specialization}</div>
                    <div className="text-xs text-gray-400">{format(new Date(p.createdAt), 'dd MMM yyyy')}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium">
                    {p.medicines?.length} medicine{p.medicines?.length !== 1 ? 's' : ''}
                  </span>
                  <span className="text-gray-400">{expanded === p._id ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Expanded details */}
              {expanded === p._id && (
                <div className="border-t px-5 py-4 bg-gray-50">
                  {p.diagnosis && (
                    <div className="mb-3">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Diagnosis</div>
                      <div className="text-sm text-gray-700">{p.diagnosis}</div>
                    </div>
                  )}
                  <div className="mb-3">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Medications</div>
                    <div className="space-y-2">
                      {p.medicines?.map((m, i) => (
                        <div key={i} className="bg-white rounded-xl border border-gray-100 p-3">
                          <div className="font-semibold text-sm text-gray-800">{m.name}</div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {m.dosage && `Dosage: ${m.dosage}`}
                            {m.frequency && ` · ${m.frequency}`}
                            {m.duration && ` · ${m.duration}`}
                          </div>
                          {m.instructions && <div className="text-xs text-gray-400 mt-0.5 italic">{m.instructions}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                  {p.notes && (
                    <div className="mb-3">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Notes</div>
                      <div className="text-sm text-gray-600 italic">{p.notes}</div>
                    </div>
                  )}
                  {p.followUpDate && (
                    <div className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
                      📅 Follow-up: {format(new Date(p.followUpDate), 'dd MMM yyyy')}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
