'use client';

import React from 'react';
import { ZoneWithDensity } from '@/types';

interface CrowdDensityCardProps {
  zone: ZoneWithDensity;
  compact?: boolean;
  onClick?: () => void;
}

const alertColors: Record<string, string> = {
  ok: 'border-green-500',
  warning: 'border-yellow-500',
  critical: 'border-red-500',
};

const alertTextColors: Record<string, string> = {
  ok: 'text-green-500',
  warning: 'text-yellow-500',
  critical: 'text-red-500',
};

const alertBgColors: Record<string, string> = {
  ok: 'bg-green-500',
  warning: 'bg-yellow-500',
  critical: 'bg-red-500',
};

export default function CrowdDensityCard({ zone, compact, onClick }: CrowdDensityCardProps) {
  const trendDisplay = {
    rising: <span className="text-red-400 text-sm">↑ Rising</span>,
    stable: <span className="text-yellow-400 text-sm">→ Stable</span>,
    falling: <span className="text-green-400 text-sm">↓ Falling</span>,
  };

  if (compact) {
    return (
      <div
        className={`bg-[#004d8f]/50 rounded-xl p-3 border-l-4 ${alertColors[zone.alertLevel]} flex justify-between items-center cursor-pointer hover:bg-[#004d8f]/70 transition-colors`}
        onClick={onClick}
        role="button"
        tabIndex={0}
        aria-label={`${zone.name}: ${zone.density}% capacity`}
      >
        <div className="flex items-center gap-2 truncate">
          <div className={`w-2 h-2 rounded-full ${alertBgColors[zone.alertLevel]}`} />
          <span className="text-white font-medium truncate">{zone.name}</span>
        </div>
        <span className={`font-bold ${alertTextColors[zone.alertLevel]}`}>
          {zone.density}%
        </span>
      </div>
    );
  }

  return (
    <div
      className={`bg-[#004d8f]/40 rounded-xl p-4 border-l-4 ${alertColors[zone.alertLevel]} cursor-pointer hover:bg-[#004d8f]/60 transition-all shadow-lg`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`${zone.name}: ${zone.density}% capacity, trend ${zone.trend}`}
    >
      <div className="flex justify-between items-start">
        <h3 className="text-white font-semibold">{zone.name}</h3>
        <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${alertBgColors[zone.alertLevel]} text-[#002a4f] uppercase tracking-wider`}>
          {zone.alertLevel}
        </div>
      </div>

      <div className="flex items-baseline gap-2 mt-3">
        <span className={`text-3xl font-bold ${alertTextColors[zone.alertLevel]}`}>
          {zone.density}%
        </span>
        {trendDisplay[zone.trend]}
      </div>

      <div className="text-white/60 text-sm mt-1">
        {zone.currentCount.toLocaleString()} / {zone.capacity.toLocaleString()}
      </div>

      <div className="w-full bg-[#002a4f] h-1.5 rounded-full mt-3 overflow-hidden">
        <div
          className={`h-full ${alertBgColors[zone.alertLevel]} transition-all duration-700 ease-out`}
          style={{ width: `${Math.min(zone.density, 100)}%` }}
        />
      </div>
    </div>
  );
}
