import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AP_LOCATIONS, PLANT_PARTS, SAMPLE_PLANTS } from '../utils/sampleData';

export default function SupplierDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState(SAMPLE_PLANTS.slice(0, 2));
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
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
  });

  const handleAdd = (e) => {
    e.preventDefault();
    const newItem = {
      ...form,
      _id: `demo-${Date.now()}`,
      isDemo: true,
      availableQuantity: Number(form.availableQuantity),
      pricePerUnit: Number(form.pricePerUnit),
      minOrderQuantity: Number(form.minOrderQuantity),
      unit: 'kg',
      approvalStatus: 'pending',
    };
    setListings((prev) => [newItem, ...prev]);
    setShowForm(false);
    setForm({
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
    });
  };

  const handleDelete = (id) => {
    setListings((prev) => prev.filter((item) => item._id !== id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Supplier Dashboard</h1>
          <p className="text-sm text-stone-600">
            Welcome, {user?.name}. Manage your medicinal plant listings and buyer orders.
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Close Form' : 'Add Plant Listing'}
        </button>
      </div>

      {/* Add listing form */}
      {showForm && (
        <form
          onSubmit={handleAdd}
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
              min="1"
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
              Save Listing
            </button>
          </div>
        </form>
      )}

      {/* Own Listings Table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-bold text-stone-900">Your Plant Listings (Demo Preview)</h2>
          <span className="text-xs text-stone-500">{listings.length} items</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-6 py-3">Plant</th>
                <th className="px-6 py-3">Location</th>
                <th className="px-6 py-3">Price</th>
                <th className="px-6 py-3">Stock / MOQ</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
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
                  <td className="px-6 py-4 font-semibold text-emerald-800">₹{item.pricePerUnit}/kg</td>
                  <td className="px-6 py-4 text-stone-600">
                    {item.availableQuantity} kg (MOQ {item.minOrderQuantity})
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      {item.availability}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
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
      </div>

      {/* Purchase requests & Orders preview */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 mb-2">Incoming Buyer Purchase Requests</h2>
        <p className="text-sm text-stone-500">
          Real-time buyer requests and order status updates will appear here once connected to the
          backend in Milestone 5.
        </p>
      </div>
    </div>
  );
}
