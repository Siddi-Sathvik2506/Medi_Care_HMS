import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { billingService } from '../../services/api';
import { format } from 'date-fns';

const statusColors = {
  pending: 'bg-amber-100 text-amber-700',
  paid: 'bg-emerald-100 text-emerald-700',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-gray-100 text-gray-600',
};

export default function ManageBilling() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 15;

  const fetchBills = async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (filter !== 'all') params.status = filter;
      const res = await billingService.getAll(params);
      setBills(res.data.bills || []);
      setTotal(res.data.total || 0);
      setTotalRevenue(res.data.totalRevenue || 0);
    } catch {
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBills(); }, [filter, page]);

  const totalPages = Math.ceil(total / LIMIT);
  const pendingCount = bills.filter((b) => b.paymentStatus === 'pending').length;
  const pendingAmount = bills.filter((b) => b.paymentStatus === 'pending').reduce((s, b) => s + b.amount, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Billing Management</h1>
        <p className="text-gray-500 text-sm mt-1">Monitor payments and invoices</p>
      </div>

      {/* Revenue summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded-2xl p-5">
          <div className="text-emerald-100 text-xs font-medium mb-1">Total Revenue</div>
          <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="text-gray-500 text-xs font-medium mb-1">Pending Bills</div>
          <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
          <div className="text-xs text-gray-400">₹{pendingAmount.toLocaleString('en-IN')} outstanding</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="text-gray-500 text-xs font-medium mb-1">Total Invoices</div>
          <div className="text-2xl font-bold text-gray-900">{total}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['all', 'pending', 'paid', 'failed', 'refunded'].map((s) => (
          <button key={s} onClick={() => { setFilter(s); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all border ${
              filter === s ? 'bg-violet-600 text-white border-violet-600' : 'border-gray-200 text-gray-600 hover:border-violet-300'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-500"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {['Invoice', 'Patient', 'Doctor', 'Amount', 'Status', 'Payment Date', 'Method'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bills.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-gray-400">No bills found</td></tr>
                ) : bills.map((b) => (
                  <tr key={b._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">{b.invoiceNumber}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{format(new Date(b.createdAt), 'dd MMM yyyy')}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800">
                      {b.patientId?.userId?.username}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      Dr. {b.appointmentId?.doctorId?.userId?.username}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-gray-900">₹{b.amount.toLocaleString('en-IN')}</div>
                      {b.tax > 0 && <div className="text-xs text-gray-400">incl. ₹{b.tax} tax</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[b.paymentStatus]}`}>
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {b.paymentDate ? format(new Date(b.paymentDate), 'dd MMM yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 capitalize">
                      {b.paymentMethod || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t bg-gray-50">
            <div className="text-xs text-gray-500">Page {page} of {totalPages}</div>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-white disabled:opacity-50">← Prev</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-white disabled:opacity-50">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
