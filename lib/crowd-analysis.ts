import { AlertLevel, ZoneData, ZoneWithDensity, CrowdSummary } from '@/types';

export function calculateDensity(currentCount: number, capacity: number): number {
  if (capacity <= 0) return 0;
  return parseFloat(((currentCount / capacity) * 100).toFixed(2));
}

export function getAlertLevel(density: number): AlertLevel {
  if (density >= 80) return 'critical';
  if (density >= 60) return 'warning';
  return 'ok';
}

export function enrichZones(zones: ZoneData[]): ZoneWithDensity[] {
  return zones.map(zone => {
    const density = calculateDensity(zone.currentCount, zone.capacity);
    return {
      ...zone,
      density,
      alertLevel: getAlertLevel(density),
    };
  });
}

export function getZoneLookup(zones: ZoneData[]): Map<string, ZoneWithDensity> {
  const enriched = enrichZones(zones);
  const map = new Map<string, ZoneWithDensity>();
  for (let i = 0; i < enriched.length; i++) {
    map.set(enriched[i].id, enriched[i]);
  }
  return map;
}

export function getAllCriticalZones(zones: ZoneData[]): ZoneWithDensity[] {
  const enriched = enrichZones(zones);
  const critical: ZoneWithDensity[] = [];
  for (let i = 0; i < enriched.length; i++) {
    if (enriched[i].alertLevel === 'critical') {
      critical.push(enriched[i]);
    }
  }
  return critical;
}

export function getCrowdSummary(zones: ZoneData[]): CrowdSummary {
  const enriched = enrichZones(zones);
  let totalCapacity = 0;
  let totalCurrent = 0;
  let criticalCount = 0;
  let warningCount = 0;
  let okCount = 0;

  for (let i = 0; i < enriched.length; i++) {
    totalCapacity += enriched[i].capacity;
    totalCurrent += enriched[i].currentCount;
    if (enriched[i].alertLevel === 'critical') criticalCount++;
    else if (enriched[i].alertLevel === 'warning') warningCount++;
    else okCount++;
  }

  return {
    totalCapacity,
    totalCurrent,
    overallDensity: totalCapacity > 0 ? parseFloat(((totalCurrent / totalCapacity) * 100).toFixed(2)) : 0,
    criticalCount,
    warningCount,
    okCount,
  };
}

export function getZoneSummary(zones: ZoneData[]): string {
  const enriched = enrichZones(zones);
  let summary = 'Current Stadium Zone Status:\n';
  for (let i = 0; i < enriched.length; i++) {
    const z = enriched[i];
    summary += `- ${z.name}: ${z.density}% full (${z.currentCount}/${z.capacity}), Trend: ${z.trend}, Status: ${z.alertLevel}\n`;
  }
  return summary;
}

// Keep backward compat alias
export const getCriticalZones = getAllCriticalZones;
