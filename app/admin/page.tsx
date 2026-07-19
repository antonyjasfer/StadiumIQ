'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import DataUploadPanel from '@/components/DataUploadPanel';
import { INITIAL_ZONES } from '@/lib/stadium-data';
import { enrichZones } from '@/lib/crowd-analysis';
import type { ZoneWithDensity } from '@/types';

export default function AdminPage() {
  const [zones, setZones] = useState<ZoneWithDensity[]>([]);

  useEffect(() => {
    // In a real app this would fetch the current global state from backend/DB
    setZones(enrichZones(INITIAL_ZONES));
  }, []);

  const handleUploadComplete = () => {
    // Refresh zones
    // In a real app, fetch again from API
    alert('Data uploaded successfully! Note: For this demo, refresh your browser to see backend changes if using persistent storage.');
  };

  const resetData = async () => {
    try {
      // Typically an API call to reset
      alert('Data reset to default.');
      setZones(enrichZones(INITIAL_ZONES));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-navy-dark pb-20">
      <Header title="Admin" />
      
      <div className="p-4 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Admin Panel — Data Upload</h1>
          <p className="text-sm text-gray-400">Upload custom crowd data for testing</p>
        </div>

        <DataUploadPanel onUploadComplete={handleUploadComplete} />

        <div className="flex justify-between items-end">
          <h2 className="text-xl font-bold text-white">Current Data Summary</h2>
          <button 
            onClick={resetData}
            className="text-xs text-gold border border-gold px-3 py-1 rounded hover:bg-gold/10"
          >
            Reset to Default Data
          </button>
        </div>

        <div className="overflow-x-auto bg-navy rounded-lg border border-navy-light">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="text-xs uppercase bg-navy-light text-white">
              <tr>
                <th className="px-4 py-3">Zone ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Current</th>
                <th className="px-4 py-3">Density%</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Trend</th>
              </tr>
            </thead>
            <tbody>
              {zones.map(zone => (
                <tr key={zone.id} className="border-b border-navy-light last:border-0 hover:bg-navy-light/30">
                  <td className="px-4 py-3 font-mono text-xs">{zone.id}</td>
                  <td className="px-4 py-3 font-medium text-white">{zone.name}</td>
                  <td className="px-4 py-3">{zone.capacity}</td>
                  <td className="px-4 py-3">{zone.currentCount}</td>
                  <td className="px-4 py-3">{zone.density}%</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      zone.alertLevel === 'critical' ? 'bg-red-900/50 text-red-400' :
                      zone.alertLevel === 'warning' ? 'bg-yellow-900/50 text-yellow-400' :
                      'bg-green-900/50 text-green-400'
                    }`}>
                      {zone.alertLevel.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3">{zone.trend}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
