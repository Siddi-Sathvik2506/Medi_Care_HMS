import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doctorService } from '../../services/api';
import { toast } from 'react-toastify';

export default function FindDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docRes, specRes] = await Promise.all([
          doctorService.getAll(),
          doctorService.getSpecializations(),
        ]);
        setDoctors(docRes.data.doctors || []);
        setSpecializations(specRes.data.specializations || []);
      } catch {
        toast.error('Failed to load doctors');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = doctors.filter((d) => {
    const nameMatch = d.userId?.username?.toLowerCase().includes(search.toLowerCase());
    const specMatch = d.specialization?.toLowerCase().includes(search.toLowerCase());
    const filterSpec = selectedSpec ? d.specialization === selectedSpec : true;
    return (nameMatch || specMatch) && filterSpec;
  });

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-500"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Find a Doctor</h1>
        <p className="text-gray-500 text-sm mt-1">Search and book appointments with our specialists</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6 flex flex-col sm:flex-row gap-3">
        <input
          type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or specialization..."
          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
        />
        <select
          value={selectedSpec} onChange={(e) => setSelectedSpec(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 min-w-48"
        >
          <option value="">All Specializations</option>
          {specializations.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Doctor Grid */}
      {filtered.length === 0 ? (
        <div className="text-center text-gray-400 py-16">No doctors found matching your search.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((doctor) => (
            <div key={doctor._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              {/* Card header */}
              <div className="bg-gradient-to-r from-sky-500 to-cyan-400 p-5">
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-3xl mx-auto">
                  🩺
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-gray-900 text-center">Dr. {doctor.userId?.username}</h3>
                <div className="text-sm text-sky-600 text-center font-medium mb-3">{doctor.specialization}</div>

                <div className="space-y-1.5 mb-4">
                  {doctor.experience > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>⭐</span> {doctor.experience} years experience
                    </div>
                  )}
                  {doctor.qualifications && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>🎓</span> {doctor.qualifications}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>💳</span> ₹{doctor.consultationFee} consultation fee
                  </div>
                </div>

                {/* Availability days */}
                {doctor.availability?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {doctor.availability.filter((a) => a.isAvailable).map((a) => (
                      <span key={a.day} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                        {a.day?.slice(0, 3)}
                      </span>
                    ))}
                  </div>
                )}

                <Link to={`/patient/book/${doctor._id}`}
                  className="block w-full text-center bg-gradient-to-r from-sky-600 to-cyan-500 text-white py-2 rounded-xl text-sm font-semibold hover:from-sky-700 hover:to-cyan-600 transition-all">
                  Book Appointment
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
