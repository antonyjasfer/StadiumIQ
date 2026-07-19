import { ZoneData } from '@/types';

function makeTimestamp(): string {
  return new Date(Date.now() - Math.floor(Math.random() * 30 * 60 * 1000)).toISOString();
}

let initialZonesGenerated = false;
let cachedInitialZones: ZoneData[] = [];

function getInitialZonesOnce(): ZoneData[] {
  if (initialZonesGenerated) return cachedInitialZones;
  initialZonesGenerated = true;
  cachedInitialZones = [
    { id: 'gate-a', name: 'Gate A Main Entry', capacity: 3000, currentCount: 2450, lat: 40.8128, lng: -74.0738, timestamp: makeTimestamp(), trend: 'rising' },
    { id: 'gate-b', name: 'Gate B North Entry', capacity: 2500, currentCount: 1200, lat: 40.8142, lng: -74.0741, timestamp: makeTimestamp(), trend: 'stable' },
    { id: 'gate-c', name: 'Gate C South Entry', capacity: 2500, currentCount: 1875, lat: 40.8118, lng: -74.0745, timestamp: makeTimestamp(), trend: 'rising' },
    { id: 'gate-d', name: 'Gate D East Entry', capacity: 2000, currentCount: 600, lat: 40.8135, lng: -74.0728, timestamp: makeTimestamp(), trend: 'falling' },
    { id: 'gate-e', name: 'Gate E VIP Entry', capacity: 800, currentCount: 720, lat: 40.8130, lng: -74.0752, timestamp: makeTimestamp(), trend: 'stable' },
    { id: 'gate-f', name: 'Gate F Press Entry', capacity: 400, currentCount: 80, lat: 40.8138, lng: -74.0755, timestamp: makeTimestamp(), trend: 'falling' },
    { id: 'concourse-n', name: 'North Concourse', capacity: 5000, currentCount: 4100, lat: 40.8145, lng: -74.0743, timestamp: makeTimestamp(), trend: 'rising' },
    { id: 'concourse-s', name: 'South Concourse', capacity: 5000, currentCount: 2750, lat: 40.8122, lng: -74.0743, timestamp: makeTimestamp(), trend: 'stable' },
    { id: 'food-1', name: 'Food Court Alpha', capacity: 1500, currentCount: 1350, lat: 40.8132, lng: -74.0736, timestamp: makeTimestamp(), trend: 'rising' },
    { id: 'food-2', name: 'Food Court Beta', capacity: 1500, currentCount: 600, lat: 40.8140, lng: -74.0750, timestamp: makeTimestamp(), trend: 'falling' },
    { id: 'food-3', name: 'Food Court Gamma', capacity: 1500, currentCount: 975, lat: 40.8125, lng: -74.0749, timestamp: makeTimestamp(), trend: 'stable' },
    { id: 'medical', name: 'Medical Bay', capacity: 200, currentCount: 30, lat: 40.8135, lng: -74.0760, timestamp: makeTimestamp(), trend: 'stable' },
  ];
  return cachedInitialZones;
}

export const INITIAL_ZONES: ZoneData[] = getInitialZonesOnce();

let currentZones: ZoneData[] = [...INITIAL_ZONES];

export function getCurrentZones(): ZoneData[] {
  return currentZones;
}

export function updateZones(zones: ZoneData[]): void {
  currentZones = zones;
}

export function getZoneMap(): Map<string, ZoneData> {
  const map = new Map<string, ZoneData>();
  for (const zone of currentZones) {
    map.set(zone.id, zone);
  }
  return map;
}

export function generateSampleCsv(): string {
  const headers = 'zone_id,zone_name,capacity,current_count,timestamp';
  const rows = INITIAL_ZONES.map(z =>
    `${z.id},"${z.name}",${z.capacity},${z.currentCount},${z.timestamp}`
  );
  return [headers, ...rows].join('\n');
}
