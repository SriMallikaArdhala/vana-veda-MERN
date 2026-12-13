import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Flag, MapPin, Package, User } from 'lucide-react';
import api from '../services/api';
import { SAMPLE_PLANTS } from '../utils/sampleData';
import { useAuth } from '../context/AuthContext';
import PlantVisual from '../components/PlantVisual';

export default function PlantDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);

  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportNotice, setReportNotice] = useState('');

  useEffect(() => {
    const fetchPlant = async () => {
      try {
        setLoading(true);
        if (id.startsWith('demo-')) {
          const demo = SAMPLE_PLANTS.find((p) => p._id === id) || null;
          setPlant(demo);
          if (demo) setQuantity(demo.minOrderQuantity);
          return;
        }
        const { data } = await api.get(`/listings/${id}`);
        setPlant(data.listing);
        setQuantity(data.listing.minOrderQuantity);
      } catch {
        setPlant(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPlant();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-stone-500">
        Loading plant details...
      </div>
    );
  }

  if (!plant) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-stone-900 mb-2">Plant Listing Not Found</h1>
        <Link to="/marketplace" className="text-emerald-700 font-semibold hover:underline">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('Please login as a Buyer to send a purchase request.');
      return;
    }
    if (user.role !== 'buyer') {
      setError('Only Buyer accounts can send purchase requests.');
      return;
    }
    const qty = Number(quantity);
    if (!qty || qty < plant.minOrderQuantity) {
      setError(`Minimum order quantity is ${plant.minOrderQuantity} ${plant.unit || 'kg'}.`);
      return;
    }
    if (qty > plant.availableQuantity) {
      setError(`Only ${plant.availableQuantity} ${plant.unit || 'kg'} available.`);
      return;
    }

    if (plant.isDemo) {
      setError('This is Demo Data. Register/login as a Supplier to create a live listing first.');
      return;
    }

    try {
      await api.post('/requests', {
        listingId: plant._id,
        quantity: qty,
        message,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send purchase request.');
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!user || plant.isDemo) return;
    try {
      await api.post(`/listings/${plant._id}/report`, { reason: reportReason });
      setReportNotice('Listing reported to Admin for review.');
      setReportOpen(false);
      setReportReason('');
    } catch {
      setReportNotice('Could not submit report.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-emerald-800 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Marketplace
      </Link>

      <div className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-3 bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
          <div className="rounded-xl overflow-hidden relative">
            <PlantVisual
              imageUrl={plant.imageUrl}
              plantName={plant.plantName}
              plantPart={plant.plantPart}
              heightClass="h-56"
            />
            {plant.isDemo && (
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-500 text-white">
                Demo Data
              </span>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                {plant.availability}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
                {plant.condition} • {plant.plantPart}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-stone-900">{plant.plantName}</h1>
            {plant.botanicalName && (
              <p className="text-sm italic text-stone-500">{plant.botanicalName}</p>
            )}
          </div>

          <p className="text-sm text-stone-700 leading-relaxed">{plant.description}</p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-100 text-sm">
            <div>
              <p className="text-xs text-stone-500">Price per Unit</p>
              <p className="text-xl font-bold text-emerald-800">
                ₹{plant.pricePerUnit} / {plant.unit || 'kg'}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Available Stock</p>
              <p className="font-semibold text-stone-900">
                {plant.availableQuantity} {plant.unit || 'kg'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-stone-700">
              <Package className="w-4 h-4 text-emerald-700" />
              MOQ: {plant.minOrderQuantity} {plant.unit || 'kg'}
            </div>
            <div className="flex items-center gap-1.5 text-stone-700">
              <MapPin className="w-4 h-4 text-emerald-700" />
              {plant.location}
            </div>
          </div>

          <div className="bg-stone-50 rounded-xl p-4 border border-stone-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Supplier
                </p>
                <p className="font-semibold text-stone-900">{plant.supplier?.name}</p>
                <p className="text-xs text-stone-600">{plant.supplier?.location}</p>
              </div>
            </div>

            {user && !plant.isDemo && (
              <button
                type="button"
                onClick={() => setReportOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-rose-700 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" /> Report
              </button>
            )}
          </div>

          {reportNotice && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
              {reportNotice}
            </div>
          )}

          {reportOpen && (
            <form onSubmit={handleReportSubmit} className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
              <label className="block text-xs font-semibold text-stone-700">
                Reason for reporting this listing
              </label>
              <input
                type="text"
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="e.g., Incorrect pricing or misleading plant details"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Submit Report
              </button>
            </form>
          )}
        </div>

        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24">
            <h2 className="text-lg font-bold text-stone-900 mb-1">Send Purchase Request</h2>
            <p className="text-xs text-stone-500 mb-4">
              Request bulk supply directly from the grower.
            </p>

            {submitted ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm space-y-2">
                <p className="font-semibold">Purchase request sent!</p>
                <p className="text-xs">
                  Requested {quantity} {plant.unit || 'kg'} of {plant.plantName}. Track its
                  status from your Buyer Dashboard.
                </p>
                <Link
                  to="/buyer"
                  className="inline-block text-xs font-semibold text-emerald-800 underline"
                >
                  Go to Buyer Dashboard
                </Link>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Quantity ({plant.unit || 'kg'})
                  </label>
                  <input
                    type="number"
                    min={plant.minOrderQuantity}
                    max={plant.availableQuantity || undefined}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Message to Supplier
                  </label>
                  <textarea
                    rows="3"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Mention delivery district, packaging preference, or quality questions..."
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-sm">
                  <span className="text-stone-600">Estimated Total</span>
                  <span className="font-bold text-emerald-800">
                    ₹{(Number(quantity) || 0) * plant.pricePerUnit}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={plant.availability === 'Out of Stock'}
                  className="w-full py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 disabled:bg-stone-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {plant.availability === 'Out of Stock' ? 'Out of Stock' : 'Send Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
