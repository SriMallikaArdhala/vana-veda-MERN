import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Leaf, ShieldCheck, Sprout } from 'lucide-react';
import PlantCard from '../components/PlantCard';
import api from '../services/api';
import { SAMPLE_PLANTS } from '../utils/sampleData';

export default function LandingPage() {
  const [featured, setFeatured] = useState(SAMPLE_PLANTS.slice(0, 3));
  const [isDemo, setIsDemo] = useState(true);

  useEffect(() => {
    api
      .get('/listings')
      .then(({ data }) => {
        if (data.listings && data.listings.length > 0) {
          setFeatured(data.listings.slice(0, 3));
          setIsDemo(false);
        }
      })
      .catch(() => {
        // Keep labeled demo data when backend/DB is not connected
      });
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-stone-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/60 border border-emerald-500/40 text-xs font-semibold text-emerald-100 mb-4">
              <Leaf className="w-3.5 h-3.5" />
              Andhra Pradesh Medicinal Plant Network
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight mb-4">
              Direct Sourcing for Authentic Medicinal Plants
            </h1>
            <p className="text-emerald-100/90 text-base md:text-lg mb-8 max-w-xl">
              VanaVeda connects farmers, forest collectors, and wholesale growers across Andhra
              Pradesh directly with Ayurvedic clinics, herbal manufacturers, and small businesses.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-emerald-900 font-semibold text-sm hover:bg-emerald-50 transition-colors"
              >
                Explore Marketplace
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 text-white font-semibold text-sm border border-emerald-500 hover:bg-emerald-600 transition-colors"
              >
                Join as Supplier or Buyer
              </Link>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">How VanaVeda Works</h2>
            <div className="space-y-3 text-sm text-emerald-50">
              <div className="flex items-start gap-3">
                <Sprout className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">1. Suppliers List Harvests</p>
                  <p className="text-emerald-100/80 text-xs">
                    Publish plant part, fresh/dried status, MOQ, available kg, and district.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">2. Buyers Send Purchase Requests</p>
                  <p className="text-emerald-100/80 text-xs">
                    Filter by price, location, and availability, then request required quantities.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">3. Order Confirmation &amp; Tracking</p>
                  <p className="text-emerald-100/80 text-xs">
                    Suppliers accept requests into orders and update status with live notifications.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Featured Medicinal Plants</h2>
            <p className="text-sm text-stone-600">
              {isDemo
                ? 'Sample listings from Andhra Pradesh growers (labeled as Demo Data).'
                : 'Live medicinal plant listings from verified Andhra Pradesh suppliers.'}
            </p>
          </div>
          <Link
            to="/marketplace"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
          >
            View all listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((plant) => (
            <PlantCard key={plant._id} plant={plant} />
          ))}
        </div>
      </section>
    </div>
  );
}
