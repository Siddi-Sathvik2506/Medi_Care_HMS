import React from 'react';

export default function StatCard({ icon, label, value, color = 'sky', trend }) {
  const colors = {
    sky: 'bg-sky-50 border-sky-100 text-sky-600',
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-600',
    violet: 'bg-violet-50 border-violet-100 text-violet-600',
    amber: 'bg-amber-50 border-amber-100 text-amber-600',
    rose: 'bg-rose-50 border-rose-100 text-rose-600',
    teal: 'bg-teal-50 border-teal-100 text-teal-600',
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-900">{value ?? '—'}</div>
        <div className="text-sm text-gray-500">{label}</div>
        {trend && <div className="text-xs text-emerald-600 font-medium mt-0.5">{trend}</div>}
      </div>
    </div>
  );
}
