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

const paymentMethods = [
  { value: 'upi', label: '📱 UPI' },
  { value: 'card', label: '💳 Card' },
  { value: 'cash', label: '💵 Cash' },
  { value: 'mock', label: '🧪 Mock Pay' },
];

export default function MyBills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);
  const [payMethod, setPayMethod] = useState('mock');

  const fetchBills = async () => {
    try {
      const res = await billingService.getMyBills();
      setBills(res.data.bills || []);
    } catch {
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBills(); }, []);

  const handlePay = async (billId) => {
    try {
      await billingService.processPayment(billId, { paymentMethod: payMethod });
      toast.success('Payment successful! 🎉');
      setPaying(null);
      fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div></div>;

  const totalPending = bills.filter((b) => b.paymentStatus === 'pending').reduce((sum, b) => sum + b.amount, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>My Bills</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your payment history</p>
      </div>

      {totalPending > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <div className="font-semibold text-amber-800">Outstanding Balance: ₹{totalPending}</div>
            <div className="text-sm text-amber-600">You have pending bills to clear</div>
          </div>
        </div>
      )}

      {bills.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
          <div className="text-5xl mb-3">💳</div>
          <p className="text-gray-500">No bills generated yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bills.map((b) => (
            <div key={b._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">{b.invoiceNumber}</span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusColors[b.paymentStatus]}`}>
                      {b.paymentStatus}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Doctor: Dr. {b.appointmentId?.doctorId?.userId?.username}
                  </div>
                  <div className="text-xs text-gray-400">
                    {format(new Date(b.createdAt), 'dd MMM yyyy')}
                    {b.paymentDate && ` · Paid on ${format(new Date(b.paymentDate), 'dd MMM yyyy')}`}
                  </div>

                  {/* Bill items */}
                  <div className="mt-3 space-y-1">
                    {b.items?.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="text-gray-600">{item.description}</span>
                        <span className="text-gray-700">₹{item.amount}</span>
                      </div>
                    ))}
                    {b.tax > 0 && (
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Tax (5%)</span><span>₹{b.tax}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-gray-900 border-t pt-1 mt-1">
                      <span>Total</span><span>₹{b.amount}</span>
                    </div>
                  </div>
                </div>

                {b.paymentStatus === 'pending' && (
                  <div className="sm:w-44">
                    {paying === b._id ? (
                      <div className="space-y-2">
                        <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400">
                          {paymentMethods.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                        </select>
                        <button onClick={() => handlePay(b._id)}
                          className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors">
                          Pay ₹{b.amount}
                        </button>
                        <button onClick={() => setPaying(null)}
                          className="w-full text-xs text-gray-400 hover:text-gray-600">
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => setPaying(b._id)}
                        className="w-full bg-gradient-to-r from-sky-600 to-cyan-500 text-white py-2 rounded-xl text-sm font-semibold hover:from-sky-700 hover:to-cyan-600 transition-all shadow-sm">
                        Pay Now
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
