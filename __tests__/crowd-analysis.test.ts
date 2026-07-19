import { calculateDensity, getAlertLevel, getZoneLookup, getAllCriticalZones, getCrowdSummary, enrichZones } from '@/lib/crowd-analysis';
import type { ZoneData } from '@/types';

const makeZone = (id: string, name: string, capacity: number, currentCount: number): ZoneData => ({
  id,
  name,
  capacity,
  currentCount,
  lat: 40.8135,
  lng: -74.0745,
  timestamp: '2026-07-19T12:00:00Z',
  trend: 'stable' as const,
});

describe('Crowd Analysis', () => {
  it('test 1: density(2450, 3000) === 81.67 (2 decimal places)', () => {
    expect(calculateDensity(2450, 3000)).toBe(81.67);
  });

  it('test 2: alertLevel for 82% → "critical"', () => {
    expect(getAlertLevel(82)).toBe('critical');
  });

  it('test 3: alertLevel for 65% → "warning"', () => {
    expect(getAlertLevel(65)).toBe('warning');
  });

  it('test 4: alertLevel for 48% → "ok"', () => {
    expect(getAlertLevel(48)).toBe('ok');
  });

  it('test 5: getZoneLookup() returns instanceof Map', () => {
    const zones = [makeZone('gate-a', 'Gate A', 3000, 2450)];
    const lookup = getZoneLookup(zones);
    expect(lookup).toBeInstanceOf(Map);
  });

  it('test 6: zoneMap.get("gate-a") returns Gate A data', () => {
    const zones = [makeZone('gate-a', 'Gate A', 3000, 2450)];
    const lookup = getZoneLookup(zones);
    const zone = lookup.get('gate-a');
    expect(zone).toBeDefined();
    expect(zone?.name).toBe('Gate A');
  });

  it('test 7: zoneMap.get("nonexistent") returns undefined (no throw)', () => {
    const zones = [makeZone('gate-a', 'Gate A', 3000, 2450)];
    const lookup = getZoneLookup(zones);
    expect(lookup.get('nonexistent')).toBeUndefined();
  });

  it('test 8: getAllCriticalZones() returns only zones >=80%', () => {
    const zones = [
      makeZone('gate-a', 'Gate A', 3000, 2450), // 81.67% critical
      makeZone('gate-b', 'Gate B', 2500, 1200), // 48% ok
      makeZone('gate-e', 'Gate E', 800, 720),    // 90% critical
    ];
    const critical = getAllCriticalZones(zones);
    expect(critical.length).toBe(2);
    expect(critical.every(z => z.alertLevel === 'critical')).toBe(true);
  });

  it('test 9: getCrowdSummary() returns object with totalCapacity, totalCurrent', () => {
    const zones = [
      makeZone('gate-a', 'Gate A', 3000, 2450),
      makeZone('gate-b', 'Gate B', 2500, 1200),
    ];
    const summary = getCrowdSummary(zones);
    expect(summary.totalCapacity).toBe(5500);
    expect(summary.totalCurrent).toBe(3650);
    expect(summary.overallDensity).toBeGreaterThan(0);
  });

  it('test 10: density(0, 0) → returns 0 (no divide by zero crash)', () => {
    expect(calculateDensity(0, 0)).toBe(0);
  });
});
