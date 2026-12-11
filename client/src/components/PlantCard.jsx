import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Package, Sprout } from 'lucide-react';

export default function PlantCard({ plant }) {
  const availabilityColors = {
    'In Stock': 'bg-emerald-100 text-emerald-800',
    Limited: 'bg-amber-100 text-amber-800',
    'Out of Stock': 'bg-rose-100 text-rose-800',
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
      {/* Image or clean botanical placeholder */}
      <div className="relative h-44 bg-gradient-to-br from-emerald-50 to-stone-100 flex items-center justify-center">
        {plant.imageUrl ? (
          <img
            src={plant.imageUrl}
            alt={plant.plantName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center text-emerald-700/70">
            <Sprout className="w-12 h-12 mb-1" />
            <span className="text-xs font-medium">{plant.plantPart}</span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex gap-1.5">
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              availabilityColors[plant.availability] || 'bg-stone-100 text-stone-700'
            }`}
          >
            {plant.availability}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/90 text-stone-700 border border-stone-200">
            {plant.condition}
          </span>
        </div>

        {plant.isDemo && (
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-white">
            Demo Data
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-2">
          <h3 className="text-lg font-bold text-stone-900">{plant.plantName}</h3>
          {plant.botanicalName && (
            <p className="text-xs italic text-stone-500">{plant.botanicalName}</p>
          )}
        </div>

        <p className="text-sm text-stone-600 line-clamp-2 mb-4">{plant.description}</p>

        <div className="mt-auto space-y-2 text-xs text-stone-600">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              {plant.location}
            </span>
            <span className="flex items-center gap-1">
              <Package className="w-3.5 h-3.5 text-emerald-700" />
              MOQ: {plant.minOrderQuantity} {plant.unit || 'kg'}
            </span>
          </div>

          <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
            <div>
              <span className="text-lg font-bold text-emerald-800">
                ₹{plant.pricePerUnit}
              </span>
              <span className="text-xs text-stone-500"> / {plant.unit || 'kg'}</span>
            </div>
            <Link
              to={`/plants/${plant._id}`}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 transition-colors"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
