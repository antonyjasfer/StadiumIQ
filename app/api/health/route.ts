import { NextResponse } from 'next/server';
import { getCurrentZones } from '@/lib/stadium-data';
import { HealthStatus } from '@/types';

export async function GET() {
  const zones = getCurrentZones();
  const status: HealthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    zonesLoaded: zones.length,
    version: '1.0.0'
  };
  
  return NextResponse.json(status, { status: 200 });
}
