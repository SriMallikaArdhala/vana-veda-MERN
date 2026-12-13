import React, { useState } from 'react';
import { Flower2, Leaf, Sprout, TreeDeciduous, Wheat } from 'lucide-react';

const PART_STYLES = {
  Root: {
    bg: 'from-amber-50 via-stone-100 to-emerald-50',
    accent: 'text-amber-800',
    Icon: Wheat,
  },
  Leaf: {
    bg: 'from-emerald-50 via-green-100 to-teal-50',
    accent: 'text-emerald-700',
    Icon: Leaf,
  },
  Bark: {
    bg: 'from-stone-100 via-amber-50 to-orange-50',
    accent: 'text-stone-700',
    Icon: TreeDeciduous,
  },
  Fruit: {
    bg: 'from-lime-50 via-emerald-50 to-amber-50',
    accent: 'text-lime-700',
    Icon: Flower2,
  },
  Seed: {
    bg: 'from-yellow-50 via-amber-50 to-stone-100',
    accent: 'text-amber-700',
    Icon: Wheat,
  },
  'Whole Plant': {
    bg: 'from-teal-50 via-emerald-50 to-green-100',
    accent: 'text-teal-700',
    Icon: Sprout,
  },
};

export default function PlantVisual({ imageUrl, plantName, plantPart, heightClass = 'h-44' }) {
  const [imgError, setImgError] = useState(false);
  const style = PART_STYLES[plantPart] || PART_STYLES['Whole Plant'];
  const Icon = style.Icon;

  if (imageUrl && !imgError) {
    return (
      <div className={`${heightClass} w-full bg-stone-100 overflow-hidden`}>
        <img
          src={imageUrl}
          alt={plantName}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${heightClass} w-full bg-gradient-to-br ${style.bg} flex flex-col items-center justify-center px-4 text-center`}
    >
      <div className={`w-14 h-14 rounded-2xl bg-white/80 shadow-sm flex items-center justify-center mb-2 ${style.accent}`}>
        <Icon className="w-8 h-8" />
      </div>
      <span className="text-xs font-semibold text-stone-700">{plantPart || 'Medicinal Herb'}</span>
    </div>
  );
}
