import { NextRequest, NextResponse } from 'next/server';
import { parseCsv } from '@/lib/csv-parser';
import { updateZones } from '@/lib/stadium-data';
import { ZoneData } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const jsonData = formData.get('jsonData');

    if (file && file instanceof Blob) {
      if (file.size > 2 * 1024 * 1024) {
        return NextResponse.json({ error: 'File size exceeds 2MB limit' }, { status: 400 });
      }

      const text = await file.text();
      const result = parseCsv(text);

      const hasErrors = result.errors.some(e => e.type === 'error');
      if (hasErrors) {
        return NextResponse.json({
          success: false,
          zonesLoaded: 0,
          warnings: result.warnings.map(w => w.message),
          errors: result.errors.map(e => e.message)
        }, { status: 400 });
      }

      updateZones(result.zones);
      return NextResponse.json({
        success: true,
        zonesLoaded: result.zones.length,
        warnings: result.warnings.map(w => w.message),
        errors: []
      }, { status: 200 });
    }

    if (jsonData && typeof jsonData === 'string') {
      try {
        const parsedZones = JSON.parse(jsonData) as ZoneData[];
        if (!Array.isArray(parsedZones)) {
          return NextResponse.json({ error: 'Invalid JSON data: expected an array' }, { status: 400 });
        }
        
        // Basic validation
        for (const zone of parsedZones) {
          if (!zone.id || !zone.name || zone.capacity === undefined || zone.currentCount === undefined) {
             return NextResponse.json({ error: 'Invalid JSON data: missing required fields in zone' }, { status: 400 });
          }
        }

        updateZones(parsedZones);
        return NextResponse.json({
          success: true,
          zonesLoaded: parsedZones.length,
          warnings: [],
          errors: []
        }, { status: 200 });

      } catch (jsonError) {
        return NextResponse.json({ error: 'Failed to parse JSON data' }, { status: 400 });
      }
    }

    return NextResponse.json({ error: 'No file or JSON data provided' }, { status: 400 });

  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
