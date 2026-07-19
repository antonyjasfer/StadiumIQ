'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { ZoneWithDensity } from '@/types';
import LoadingSkeleton from './LoadingSkeleton';
import { getHeatmapPoints, getZoneColor } from './HeatmapOverlay';

interface Props {
  zones: ZoneWithDensity[];
  onZoneClick?: (zone: ZoneWithDensity) => void;
  selectedZoneId?: string;
}

export default function StadiumMap({ zones, onZoneClick }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const heatmapRef = useRef<google.maps.visualization.HeatmapLayer | null>(null);

  const initMap = useCallback(async () => {
    if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
      setError('Google Maps API key is missing.');
      setLoading(false);
      return;
    }

    try {
      const loader = new Loader({
        apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
        version: 'weekly',
        libraries: ['visualization', 'places', 'geometry'],
      });

      await loader.load();

      if (typeof google === 'undefined') {
        setError('Google Maps failed to load.');
        setLoading(false);
        return;
      }

      if (mapRef.current && !mapInstanceRef.current) {
        const mapInstance = new google.maps.Map(mapRef.current, {
          center: { lat: 40.8135, lng: -74.0745 },
          zoom: 16,
          disableDefaultUI: true,
          zoomControl: true,
          styles: [
            { elementType: 'geometry', stylers: [{ color: '#002a4f' }] },
            { elementType: 'labels.text.stroke', stylers: [{ color: '#002a4f' }] },
            { elementType: 'labels.text.fill', stylers: [{ color: '#ffffff' }] },
            { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#004d8f' }] },
            { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#001a33' }] },
          ],
        });
        mapInstanceRef.current = mapInstance;
      }
      setLoading(false);
    } catch (err) {
      console.error('Error loading Google Maps:', err);
      setError('Failed to load Google Maps.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initMap();

    return () => {
      if (heatmapRef.current) {
        heatmapRef.current.setMap(null);
        heatmapRef.current = null;
      }
      markersRef.current.forEach(marker => marker.setMap(null));
      markersRef.current = [];
    };
  }, [initMap]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || typeof google === 'undefined') return;

    // Clear old markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // Add new markers
    zones.forEach(zone => {
      const color = getZoneColor(zone.alertLevel);

      const marker = new google.maps.Marker({
        position: { lat: zone.lat, lng: zone.lng },
        map,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: color,
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#ffffff',
          scale: 10,
        },
        label: {
          text: `${Math.round(zone.density)}%`,
          color: '#ffffff',
          fontSize: '10px',
          fontWeight: 'bold',
        },
        title: zone.name,
      });

      if (onZoneClick) {
        marker.addListener('click', () => {
          const infoWindow = new google.maps.InfoWindow({
            content: `<div style="color:#002a4f;padding:8px;">
              <strong>${zone.name}</strong><br/>
              Density: ${zone.density}%<br/>
              Count: ${zone.currentCount}/${zone.capacity}<br/>
              Trend: ${zone.trend}<br/>
              Status: <strong>${zone.alertLevel.toUpperCase()}</strong>
            </div>`,
          });
          infoWindow.open(map, marker);
          onZoneClick(zone);
        });
      }

      markersRef.current.push(marker);
    });

    // Handle Heatmap
    if (heatmapRef.current) {
      heatmapRef.current.setMap(null);
    }

    const heatmapData = getHeatmapPoints(zones).map(point => ({
      location: new google.maps.LatLng(point.lat, point.lng),
      weight: point.weight,
    }));

    const heatmapLayer = new google.maps.visualization.HeatmapLayer();
    heatmapLayer.setData(heatmapData);
    heatmapLayer.set('radius', 50);
    heatmapLayer.set('gradient', [
      'rgba(0,255,0,0)',
      'rgba(0,255,0,1)',
      'rgba(255,165,0,1)',
      'rgba(255,0,0,1)',
    ]);
    heatmapLayer.setMap(map);
    heatmapRef.current = heatmapLayer;
  }, [zones, onZoneClick]);

  if (error) {
    return (
      <div className="w-full h-full min-h-[300px] bg-[#002a4f] rounded-xl flex items-center justify-center border border-red-500/30 p-6">
        <div className="text-center">
          <p className="text-red-400 font-bold mb-2">Map Unavailable</p>
          <p className="text-white/60 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[300px] rounded-xl overflow-hidden shadow-lg border border-[#004d8f]/30">
      {loading && (
        <div className="absolute inset-0 z-10">
          <LoadingSkeleton type="map" />
        </div>
      )}
      <div ref={mapRef} className="w-full h-full absolute inset-0" />
    </div>
  );
}
