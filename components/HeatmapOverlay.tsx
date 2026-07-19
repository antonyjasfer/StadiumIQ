import { ZoneWithDensity, AlertLevel } from '@/types';

export function getHeatmapPoints(zones: ZoneWithDensity[]): Array<{ lat: number; lng: number; weight: number }> {
  return zones.map(zone => ({
    lat: zone.lat,
    lng: zone.lng,
    weight: Math.min(zone.density / 100, 1.2),
  }));
}

export function getZoneColor(alertLevel: AlertLevel): string {
  switch (alertLevel) {
    case 'ok':
      return '#22c55e';
    case 'warning':
      return '#eab308';
    case 'critical':
      return '#ef4444';
    default:
      return '#22c55e';
  }
}
