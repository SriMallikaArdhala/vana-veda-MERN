import React from 'react';
import { AP_LOCATIONS, PLANT_PARTS } from '../utils/sampleData';

export default function PlantForm({ form, onFieldChange, onSubmit, isEditing }) {
  const handleChange = (field) => (event) => onFieldChange(field, event.target.value);

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl border border-stone-200 p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1">Plant Name *</label>
        <input
          type="text"
          required
          value={form.plantName}
          onChange={handleChange('plantName')}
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
          onChange={handleChange('botanicalName')}
          placeholder="e.g., Withania somnifera"
          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1">Plant Part *</label>
        <select
          value={form.plantPart}
          onChange={handleChange('plantPart')}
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
        <label className="block text-xs font-semibold text-stone-700 mb-1">Fresh or Dried *</label>
        <select
          value={form.condition}
          onChange={handleChange('condition')}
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
          onChange={handleChange('availableQuantity')}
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
          onChange={handleChange('pricePerUnit')}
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
          onChange={handleChange('minOrderQuantity')}
          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1">Location *</label>
        <select
          value={form.location}
          onChange={handleChange('location')}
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
          onChange={handleChange('availability')}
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
          onChange={handleChange('imageUrl')}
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
          onChange={handleChange('description')}
          placeholder="Harvest method, drying process, packing details..."
          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
        />
      </div>

      <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
        >
          {isEditing ? 'Update Listing' : 'Save Listing'}
        </button>
      </div>
    </form>
  );
}
