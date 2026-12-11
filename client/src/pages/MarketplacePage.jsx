import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import PlantCard from '../components/PlantCard';
import api from '../services/api';
import { AP_LOCATIONS, SAMPLE_PLANTS } from '../utils/sampleData';

export default function MarketplacePage() {
  const [plants, setPlants] = useState([]);
  const [usingDemo, setUsingDemo] = useState(false);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/listings');
        if (data.listings && data.listings.length > 0) {
          setPlants(data.listings);
          setUsingDemo(false);
        } else {
          setPlants(SAMPLE_PLANTS);
          setUsingDemo(true);
        }
      } catch {
        setPlants(SAMPLE_PLANTS);
        setUsingDemo(true);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  const filteredPlants = useMemo(() => {
    return plants.filter((plant) => {
      const matchesName =
        !search.trim() ||
        plant.plantName.toLowerCase().includes(search.toLowerCase()) ||
        (plant.botanicalName || '').toLowerCase().includes(search.toLowerCase());
      const matchesLocation = !location || plant.location === location;
      const matchesAvailability = !availability || plant.availability === availability;
      const matchesPrice = !maxPrice || plant.pricePerUnit <= Number(maxPrice);
      return matchesName && matchesLocation && matchesAvailability && matchesPrice;
    });
  }, [plants, search, location, availability, maxPrice]);

  const resetFilters = () => {
    setSearch('');
    setLocation('');
    setAvailability('');
    setMaxPrice('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-stone-900">Medicinal Plant Marketplace</h1>
        <p className="text-sm text-stone-600 mt-1">
          Discover raw medicinal herbs directly from Andhra Pradesh suppliers.
        </p>
        {usingDemo && (
          <div className="mt-3 inline-block px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
            Showing labeled <strong>Demo Data</strong>. Real listings added by suppliers will
            appear here automatically.
          </div>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 mb-8 shadow-sm">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search plant or botanical name..."
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-3 py-2.5 text-sm rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="">All Locations (AP)</option>
            {AP_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="px-3 py-2.5 text-sm rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="">All Availability</option>
            <option value="In Stock">In Stock</option>
            <option value="Limited">Limited</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹/kg"
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-2.5 text-xs font-semibold rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 shrink-0 cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="flex items-center justify-between mb-4 text-sm text-stone-600">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="w-4 h-4" />
          Showing <strong>{filteredPlants.length}</strong> listing(s)
        </span>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-stone-500">
          Loading medicinal plant listings...
        </div>
      ) : filteredPlants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-stone-500">
          No medicinal plants matched your filters. Try clearing your search or filters.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlants.map((plant) => (
            <PlantCard key={plant._id} plant={plant} />
          ))}
        </div>
      )}
    </div>
  );
}
