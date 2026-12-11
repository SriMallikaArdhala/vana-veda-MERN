import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SAMPLE_PLANTS } from '../utils/sampleData';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState(
    SAMPLE_PLANTS.slice(0, 4).map((p, idx) => ({
      ...p,
      approvalStatus: idx === 0 ? 'pending' : 'approved',
    }))
  );

  const updateStatus = (id, status) => {
    setListings((prev) =>
      prev.map((item) => (item._id === id ? { ...item, approvalStatus: status } : item))
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Admin Dashboard</h1>
        <p className="text-sm text-stone-600">
          Signed in as {user?.name}. Review supplier listings, users, and reported items.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200">
          <h2 className="font-bold text-stone-900">Listing Moderation (Demo Preview)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-6 py-3">Plant</th>
                <th className="px-6 py-3">Supplier</th>
                <th className="px-6 py-3">Location</th>
                <th className="px-6 py-3">Approval</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {listings.map((item) => (
                <tr key={item._id}>
                  <td className="px-6 py-4 font-semibold text-stone-900">{item.plantName}</td>
                  <td className="px-6 py-4 text-stone-600">{item.supplier?.name}</td>
                  <td className="px-6 py-4 text-stone-600">{item.location}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                        item.approvalStatus === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.approvalStatus === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.approvalStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => updateStatus(item._id, 'approved')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => updateStatus(item._id, 'rejected')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
