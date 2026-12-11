import React, { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { AP_LOCATIONS, PLANT_PARTS } from '../utils/sampleData';

const EMPTY_FORM = {
  plantName: '',
  botanicalName: '',
  description: '',
  plantPart: 'Root',
  condition: 'Dried',
  availableQuantity: '',
  pricePerUnit: '',
  minOrderQuantity: '',
  location: AP_LOCATIONS[0],
  availability: 'In Stock',
  imageUrl: '',
};

const NEXT_ORDER_STATUS = {
  Confirmed: 'Packed',
  Packed: 'Dispatched',
  Dispatched: 'Delivered',
};

export default function SupplierDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [listingsRes, requestsRes, ordersRes] = await Promise.all([
        api.get('/listings/mine'),
        api.get('/requests/supplier'),
        api.get('/orders/supplier'),
      ]);
      setListings(listingsRes.data.listings || []);
      setRequests(requestsRes.data.requests || []);
      setOrders(ordersRes.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load supplier dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        availableQuantity: Number(form.availableQuantity),
        pricePerUnit: Number(form.pricePerUnit),
        minOrderQuantity: Number(form.minOrderQuantity),
      };

      if (editingId) {
        const { data } = await api.put(`/listings/${editingId}`, payload);
        setListings((prev) => prev.map((item) => (item._id === editingId ? data.listing : item)));
      } else {
        const { data } = await api.post('/listings', payload);
        setListings((prev) => [data.listing, ...prev]);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save listing.');
    }
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setForm({
      plantName: item.plantName,
      botanicalName: item.botanicalName || '',
      description: item.description,
      plantPart: item.plantPart,
      condition: item.condition,
      availableQuantity: item.availableQuantity,
      pricePerUnit: item.pricePerUnit,
      minOrderQuantity: item.minOrderQuantity,
      location: item.location,
      availability: item.availability,
      imageUrl: item.imageUrl || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/listings/${id}`);
      setListings((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete listing.');
    }
  };

  const handleRespondRequest = async (requestId, action) => {
    setError('');
    try {
      await api.put(`/requests/${requestId}/respond`, { action });
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update purchase request.');
    }
  };

  const handleAdvanceOrder = async (orderId, nextStatus) => {
    setError('');
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status: nextStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update order status.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Supplier Dashboard</h1>
          <p className="text-sm text-stone-600">
            Welcome, {user?.name}. Manage your medicinal plant listings, requests, and orders.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setShowForm((s) => !s);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Close Form' : 'Add Plant Listing'}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-stone-200 p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Plant Name *</label>
            <input
              type="text"
              required
              value={form.plantName}
              onChange={(e) => setForm({ ...form, plantName: e.target.value })}
              placeholder="e.g., Ashwagandha"
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Botanical Name (Optional)
            </label>
            <input
              type="text"
              value={form.botanicalName}
              onChange={(e) => setForm({ ...form, botanicalName: e.target.value })}
              placeholder="e.g., Withania somnifera"
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Plant Part *</label>
            <select
              value={form.plantPart}
              onChange={(e) => setForm({ ...form, plantPart: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
            >
              {PLANT_PARTS.map((part) => (
                <option key={part} value={part}>
                  {part}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Fresh or Dried *
            </label>
            <select
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
            >
              <option value="Dried">Dried</option>
              <option value="Fresh">Fresh</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Available Quantity (kg) *
            </label>
            <input
              type="number"
              min="0"
              required
              value={form.availableQuantity}
              onChange={(e) => setForm({ ...form, availableQuantity: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Price per kg (₹) *
            </label>
            <input
              type="number"
              min="1"
              required
              value={form.pricePerUnit}
              onChange={(e) => setForm({ ...form, pricePerUnit: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Minimum Order Qty (kg) *
            </label>
            <input
              type="number"
              min="1"
              required
              value={form.minOrderQuantity}
              onChange={(e) => setForm({ ...form, minOrderQuantity: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Location *</label>
            <select
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
            >
              {AP_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Availability</label>
            <select
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
            >
              <option value="In Stock">In Stock</option>
              <option value="Limited">Limited</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Image URL (Optional)
            </label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://example.com/plant.jpg"
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-stone-700 mb-1">Description *</label>
            <textarea
              rows="2"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Harvest method, drying process, packing details..."
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              {editingId ? 'Update Listing' : 'Save Listing'}
            </button>
          </div>
        </form>
      )}

      {/* Own Listings */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-bold text-stone-900">Your Plant Listings</h2>
          <span className="text-xs text-stone-500">{listings.length} items</span>
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500">Loading your listings...</div>
        ) : listings.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            You have not added any plant listings yet. Click &ldquo;Add Plant Listing&rdquo; above!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-6 py-3">Plant</th>
                  <th className="px-6 py-3">Location</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Stock / MOQ</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {listings.map((item) => (
                  <tr key={item._id}>
                    <td className="px-6 py-4 font-semibold text-stone-900">
                      {item.plantName}
                      <span className="block text-xs font-normal text-stone-500">
                        {item.plantPart} • {item.condition}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-stone-600">{item.location}</td>
                    <td className="px-6 py-4 font-semibold text-emerald-800">
                      ₹{item.pricePerUnit}/kg
                    </td>
                    <td className="px-6 py-4 text-stone-600">
                      {item.availableQuantity} kg (MOQ {item.minOrderQuantity})
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                        {item.availability}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button
                        onClick={() => startEdit(item)}
                        className="text-stone-600 hover:text-emerald-800 p-1.5 rounded-lg hover:bg-stone-100 cursor-pointer"
                        title="Edit listing"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="text-rose-600 hover:text-rose-800 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                        title="Delete listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Incoming Purchase Requests */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-bold text-stone-900">Incoming Buyer Purchase Requests</h2>
          <span className="text-xs text-stone-500">{requests.length} requests</span>
        </div>
        {requests.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            No buyer purchase requests yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-6 py-3">Buyer</th>
                  <th className="px-6 py-3">Plant</th>
                  <th className="px-6 py-3">Quantity</th>
                  <th className="px-6 py-3">Message</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-stone-900">{req.buyer?.name}</p>
                      <p className="text-xs text-stone-500">{req.buyer?.location}</p>
                    </td>
                    <td className="px-6 py-4 font-medium text-stone-800">
                      {req.listing?.plantName}
                    </td>
                    <td className="px-6 py-4">{req.quantity} kg</td>
                    <td className="px-6 py-4 text-xs text-stone-600 max-w-xs">
                      {req.message || '—'}
                    </td>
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
                    <td className="px-6 py-4 text-right space-x-2">
                      {req.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleRespondRequest(req._id, 'accept')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Accept
                          </button>
                          <button
                            onClick={() => handleRespondRequest(req._id, 'reject')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Orders */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-bold text-stone-900">Confirmed Orders</h2>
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
                  <th className="px-6 py-3">Buyer</th>
                  <th className="px-6 py-3">Plant</th>
                  <th className="px-6 py-3">Qty / Total</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((order) => {
                  const nextStatus = NEXT_ORDER_STATUS[order.status];
                  return (
                    <tr key={order._id}>
                      <td className="px-6 py-4 font-semibold text-stone-900">
                        {order.buyer?.name}
                      </td>
                      <td className="px-6 py-4">{order.plantName}</td>
                      <td className="px-6 py-4">
                        {order.quantity} kg • <strong>₹{order.totalPrice}</strong>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {nextStatus ? (
                          <button
                            onClick={() => handleAdvanceOrder(order._id, nextStatus)}
                            className="px-3 py-1 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                          >
                            Mark as {nextStatus}
                          </button>
                        ) : (
                          <span className="text-xs text-stone-400">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
