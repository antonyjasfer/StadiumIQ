'use client';

import { Alert } from '@/types';

interface Props {
  alert: Alert;
}

export default function AlertBanner({ alert }: Props) {
  const isCritical = alert.alertLevel === 'critical';
  
  const styles = isCritical
    ? 'bg-red-900/40 border-red-500/50 relative overflow-hidden'
    : 'bg-yellow-900/40 border-yellow-500/50';
    
  const icon = isCritical ? '🚨' : '⚠️';
  const color = isCritical ? 'text-red-400' : 'text-yellow-400';

  return (
    <div className={`w-full border-y md:border md:rounded-lg p-4 flex flex-col md:flex-row gap-3 ${styles}`} role="alert">
      {isCritical && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite] pointer-events-none" />
      )}
      <div className="flex items-start gap-3 flex-1 relative z-10">
        <span className="text-2xl shrink-0">{icon}</span>
        <div className="flex flex-col">
          <div className="flex flex-wrap items-baseline gap-2">
            <h4 className={`font-bold text-lg ${color}`}>{alert.zoneName}</h4>
            <span className="text-white/80 font-mono bg-black/20 px-2 py-0.5 rounded text-sm">
              {alert.density.toFixed(0)}% Density
            </span>
          </div>
          <p className="text-white/90 text-sm mt-1 leading-relaxed">
            {alert.recommendation}
          </p>
        </div>
      </div>
    </div>
  );
}
