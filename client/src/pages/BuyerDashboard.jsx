import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function BuyerDashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Buyer Dashboard</h1>
          <p className="text-sm text-stone-600">
            Welcome, {user?.name}. Track your purchase requests and order history.
          </p>
        </div>
        <Link
          to="/marketplace"
          className="px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 w-fit"
        >
          Browse Medicinal Plants
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-900 mb-2">Sent Purchase Requests</h2>
          <p className="text-sm text-stone-500">
            Your submitted requests to Andhra Pradesh suppliers will be listed here with live
            Pending / Accepted / Rejected status in Milestone 5.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-900 mb-2">Order History</h2>
          <p className="text-sm text-stone-500">
            Accepted purchase requests automatically become orders. You will see Confirmed,
            Packed, Dispatched, and Delivered updates here.
          </p>
        </div>
      </div>
    </div>
  );
}
