import React from 'react';

function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-emerald-50 p-6">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm border border-emerald-100 p-8 text-center">
        <span className="inline-block px-3 py-1 text-xs font-semibold text-emerald-800 bg-emerald-100 rounded-full mb-4">
          VanaVeda MERN Stack
        </span>
        <h1 className="text-3xl font-bold text-stone-900 mb-2">
          VanaVeda Medicinal Plant Marketplace
        </h1>
        <p className="text-stone-600 text-sm">
          Connecting Andhra Pradesh farmers &amp; suppliers with Ayurvedic buyers.
        </p>
      </div>
    </div>
  );
}

export default App;
