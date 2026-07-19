'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import AlertBanner from '@/components/AlertBanner';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import ErrorBoundary from '@/components/ErrorBoundary';
import type { AlertsResponse } from '@/types';

export default function AlertsPage() {
  const [alertsResponse, setAlertsResponse] = useState<AlertsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [secondsAgo, setSecondsAgo] = useState(0);

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      if (res.ok) {
        const data = await res.json();
        setAlertsResponse(data);
        setLastUpdated(new Date().toISOString());
        setSecondsAgo(0);
      }
    } catch (err) {
      console.error('Error fetching alerts', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000); // 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsAgo(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [lastUpdated]);

  return (
    <div className="flex flex-col min-h-screen bg-navy-dark pb-20">
      <Header title="Live Alerts" />
      
      <ErrorBoundary>
        <div className="p-4">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-white">Stadium Alerts</h1>
            <span className="text-xs text-gray-400">
              {lastUpdated ? `Updated ${secondsAgo}s ago` : 'Updating...'}
            </span>
          </div>

          {isLoading && !alertsResponse ? (
            <LoadingSkeleton type="alert" />
          ) : alertsResponse ? (
            <>
              <div className="bg-navy p-4 rounded-lg border border-navy-light mb-6">
                <p className="text-white text-sm">{alertsResponse.summary}</p>
                {alertsResponse.criticalZones.length > 0 && (
                  <div className="mt-3 flex gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-red-400">Critical:</span>
                    {alertsResponse.criticalZones.map(zone => (
                      <span key={zone} className="px-2 py-1 bg-red-900/50 text-red-200 rounded text-xs border border-red-800">
                        {zone}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {alertsResponse.alerts.length > 0 ? (
                  alertsResponse.alerts.map((alert, i) => (
                    <AlertBanner key={i} alert={alert} />
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-400 bg-navy/50 rounded-lg">
                    No active alerts. All systems normal.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-red-400 text-center py-8">Failed to load alerts.</div>
          )}
        </div>
      </ErrorBoundary>

      <BottomNav />
    </div>
  );
}
