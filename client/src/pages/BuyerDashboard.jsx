import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBuyerData = async () => {
      try {
        setLoading(true);
        const [reqRes, ordRes] = await Promise.all([
          api.get('/requests/buyer'),
          api.get('/orders/buyer'),
        ]);
        setRequests(reqRes.data.requests || []);
        setOrders(ordRes.data.orders || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load your requests and orders.');
      } finally {
        setLoading(false);
      }
    };

    loadBuyerData();
  }, []);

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

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
          Loading your dashboard...
        </div>
      ) : (
        <div className="space-y-8">
          {/* Sent Purchase Requests */}
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h2 className="font-bold text-stone-900">Sent Purchase Requests</h2>
              <span className="text-xs text-stone-500">{requests.length} requests</span>
            </div>
            {requests.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">
                You have not sent any purchase requests yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="px-6 py-3">Plant</th>
                      <th className="px-6 py-3">Supplier</th>
                      <th className="px-6 py-3">Quantity</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {requests.map((req) => (
                      <tr key={req._id}>
                        <td className="px-6 py-4 font-semibold text-stone-900">
                          {req.listing?.plantName || 'Listing'}
                        </td>
                        <td className="px-6 py-4 text-stone-600">{req.supplier?.name}</td>
                        <td className="px-6 py-4">{req.quantity} kg</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                              req.status === 'accepted'
                                ? 'bg-emerald-100 text-emerald-800'
                                : req.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Order History */}
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h2 className="font-bold text-stone-900">Order History</h2>
              <span className="text-xs text-stone-500">{orders.length} orders</span>
            </div>
            {orders.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">
                Accepted purchase requests will appear here as orders.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="px-6 py-3">Plant</th>
                      <th className="px-6 py-3">Supplier</th>
                      <th className="px-6 py-3">Qty / Total</th>
                      <th className="px-6 py-3">Order Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td className="px-6 py-4 font-semibold text-stone-900">{order.plantName}</td>
                        <td className="px-6 py-4 text-stone-600">{order.supplier?.name}</td>
                        <td className="px-6 py-4">
                          {order.quantity} kg • <strong>₹{order.totalPrice}</strong>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
