import React, { useEffect, useState } from 'react';
import { Check, Flag, ShieldCheck, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/overview');
      setUsers(data.users || []);
      setListings(data.listings || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const updateApproval = async (id, approvalStatus) => {
    setError('');
    try {
      const { data } = await api.put(`/admin/listings/${id}/approval`, { approvalStatus });
      setListings((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, approvalStatus: data.listing.approvalStatus } : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update approval status.');
    }
  };

  const dismissReport = async (id) => {
    setError('');
    try {
      await api.put(`/admin/listings/${id}/dismiss-report`);
      setListings((prev) =>
        prev.map((item) => (item._id === id ? { ...item, reported: false, reportReason: '' } : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dismiss report.');
    }
  };

  const reportedListings = listings.filter((l) => l.reported);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Admin Dashboard</h1>
        <p className="text-sm text-stone-600">
          Signed in as {user?.name}. Review supplier listings, registered users, and reports.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-stone-500">Registered Users</p>
            <p className="text-2xl font-bold text-stone-900">{users.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-stone-500">Total Listings</p>
            <p className="text-2xl font-bold text-stone-900">{listings.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Flag className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-stone-500">Reported Listings</p>
            <p className="text-2xl font-bold text-stone-900">{reportedListings.length}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
          Loading admin data...
        </div>
      ) : (
        <>
          {/* Reported Listings */}
          {reportedListings.length > 0 && (
            <div className="bg-white rounded-2xl border border-amber-300 overflow-hidden">
              <div className="px-6 py-4 border-b border-amber-200 bg-amber-50">
                <h2 className="font-bold text-amber-900">Reported Listings Requiring Review</h2>
              </div>
              <div className="divide-y divide-stone-100">
                {reportedListings.map((item) => (
                  <div
                    key={item._id}
                    className="p-4 px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-stone-900">{item.plantName}</p>
                      <p className="text-xs text-rose-700">Reason: {item.reportReason}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => dismissReport(item._id)}
                        className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold hover:bg-stone-100 cursor-pointer"
                      >
                        Dismiss Report
                      </button>
                      <button
                        onClick={() => updateApproval(item._id, 'rejected')}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                      >
                        Reject Listing
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Listings */}
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200">
              <h2 className="font-bold text-stone-900">Listing Moderation</h2>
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
                          onClick={() => updateApproval(item._id, 'approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => updateApproval(item._id, 'rejected')}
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

          {/* Registered Users */}
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200">
              <h2 className="font-bold text-stone-900">Registered Users</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="px-6 py-4 font-semibold text-stone-900">{u.name}</td>
                      <td className="px-6 py-4 text-stone-600">{u.email}</td>
                      <td className="px-6 py-4 uppercase text-xs font-semibold text-emerald-800">
                        {u.role}
                      </td>
                      <td className="px-6 py-4 text-stone-600">{u.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
