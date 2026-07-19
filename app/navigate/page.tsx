'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import CrowdDensityCard from '@/components/CrowdDensityCard';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import ErrorBoundary from '@/components/ErrorBoundary';
import { enrichZones } from '@/lib/crowd-analysis';
import { INITIAL_ZONES } from '@/lib/stadium-data';
import type { ZoneWithDensity, NavigateResponse } from '@/types';

const StadiumMap = dynamic(() => import('@/components/StadiumMap'), {
  ssr: false,
  loading: () => <LoadingSkeleton type="map" />
});

export default function NavigatePage() {
  const [zones, setZones] = useState<ZoneWithDensity[]>([]);
  const [fromZone, setFromZone] = useState('');
  const [toZone, setToZone] = useState('');
  const [routeResult, setRouteResult] = useState<NavigateResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedZone, setSelectedZone] = useState<ZoneWithDensity | null>(null);
  const [currentLanguage, setCurrentLanguage] = useState('en');

  useEffect(() => {
    // In a real app, this might fetch from an API
    setZones(enrichZones(INITIAL_ZONES));
  }, []);

  const handleGetRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromZone || !toZone) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/navigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: fromZone, to: toZone })
      });
      if (res.ok) {
        const data = await res.json();
        setRouteResult(data);
      } else {
        console.error('Failed to fetch route');
      }
    } catch (error) {
      console.error('Error routing:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-navy-dark pb-20">
      <Header title="Navigate" />
      
      <ErrorBoundary>
        <div className="p-4 md:h-1/2">
          <StadiumMap zones={zones} onZoneClick={setSelectedZone} selectedZoneId={selectedZone?.id} />
        </div>
      </ErrorBoundary>

      <div className="p-4">
        <form onSubmit={handleGetRoute} className="flex flex-col sm:flex-row gap-4 mb-6">
          <select 
            value={fromZone} 
            onChange={e => setFromZone(e.target.value)}
            className="flex-1 p-2 bg-navy text-white rounded border border-navy-light focus:border-gold outline-none"
          >
            <option value="">From...</option>
            {zones.map(z => <option key={`from-${z.id}`} value={z.id}>{z.name}</option>)}
          </select>
          <select 
            value={toZone} 
            onChange={e => setToZone(e.target.value)}
            className="flex-1 p-2 bg-navy text-white rounded border border-navy-light focus:border-gold outline-none"
          >
            <option value="">To...</option>
            {zones.map(z => <option key={`to-${z.id}`} value={z.id}>{z.name}</option>)}
          </select>
          <button 
            type="submit" 
            disabled={isLoading || !fromZone || !toZone}
            className="bg-gold text-navy-dark font-semibold py-2 px-6 rounded hover:bg-gold-light disabled:opacity-50 transition-colors"
          >
            {isLoading ? 'Routing...' : 'Get Route'}
          </button>
        </form>

        {routeResult && (
          <div className="bg-navy rounded-lg p-4 mb-8">
            <h2 className="text-xl font-bold text-gold mb-2">Suggested Route</h2>
            <p className="text-sm text-gray-300 mb-4">{routeResult.reasoning}</p>
            <p className="text-sm font-semibold mb-4">Est. Time: {routeResult.estimatedMinutes} mins</p>
            
            {routeResult.avoidedZones.length > 0 && (
              <div className="mb-4 flex gap-2 flex-wrap">
                <span className="text-sm">Avoided:</span>
                {routeResult.avoidedZones.map(z => (
                  <span key={z} className="px-2 py-1 bg-red-900 text-red-200 rounded text-xs">{z}</span>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {routeResult.route.map((step, idx) => (
                <div key={idx} className="border-l-2 border-gold pl-4 py-2">
                  <p className="font-semibold">{step.instruction}</p>
                  <p className="text-xs text-gray-400 mt-1">{step.reason}</p>
                  <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${
                    step.crowdLevel === 'critical' ? 'bg-red-900 text-red-200' :
                    step.crowdLevel === 'warning' ? 'bg-yellow-900 text-yellow-200' :
                    'bg-green-900 text-green-200'
                  }`}>
                    {step.crowdLevel.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <h2 className="text-xl font-bold text-white mb-4 mt-8">Live Crowd Conditions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {zones.map(zone => (
            <CrowdDensityCard key={zone.id} zone={zone} onClick={() => setSelectedZone(zone)} />
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
