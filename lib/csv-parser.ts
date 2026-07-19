import { CsvParseResult, ZoneData, CsvParseError } from '@/types';

export class CsvValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CsvValidationError';
  }
}

const REQUIRED_COLUMNS = ['zone_id', 'zone_name', 'capacity', 'current_count', 'timestamp'] as const;

export function parseCsv(raw: string): CsvParseResult {
  if (!raw || raw.trim() === '') {
    return {
      zones: [],
      errors: [{ row: 0, column: 'all', message: 'File is empty', type: 'error' }],
      warnings: [],
    };
  }

  const lines = raw.split(/\r?\n/).filter(line => line.trim().length > 0);

  if (lines.length < 1) {
    return {
      zones: [],
      errors: [{ row: 0, column: 'all', message: 'File is empty', type: 'error' }],
      warnings: [],
    };
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const missing: string[] = [];
  for (const col of REQUIRED_COLUMNS) {
    if (!headers.includes(col)) {
      missing.push(col);
    }
  }

  if (missing.length > 0) {
    return {
      zones: [],
      errors: missing.map(m => ({
        row: 1,
        column: m,
        message: `Missing required column: ${m}`,
        type: 'error' as const,
      })),
      warnings: [],
    };
  }

  // Header only, no data rows
  if (lines.length < 2) {
    return {
      zones: [],
      errors: [],
      warnings: [],
    };
  }

  const zones = new Map<string, ZoneData>();
  const errors: CsvParseError[] = [];
  const warnings: CsvParseError[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    if (values.length < headers.length) {
      continue;
    }

    const rowObj: Record<string, string> = {};
    for (let idx = 0; idx < headers.length; idx++) {
      rowObj[headers[idx]] = (values[idx] ?? '').trim().replace(/^"|"$/g, '');
    }

    const capacityStr = rowObj['capacity'];
    const capacity = parseInt(capacityStr, 10);

    if (isNaN(capacity)) {
      errors.push({
        row: i + 1,
        column: 'capacity',
        message: `Row ${i + 1}: capacity must be a number, got '${capacityStr}'`,
        type: 'error',
      });
      continue;
    }

    const currentCountStr = rowObj['current_count'];
    let currentCount = parseInt(currentCountStr, 10);

    if (isNaN(currentCount)) {
      errors.push({
        row: i + 1,
        column: 'current_count',
        message: `Row ${i + 1}: current_count must be a number`,
        type: 'error',
      });
      continue;
    }

    const zoneName = rowObj['zone_name'];
    if (currentCount > capacity) {
      warnings.push({
        row: i + 1,
        column: 'current_count',
        message: `Zone ${zoneName} over capacity — capped at capacity`,
        type: 'warning',
      });
      currentCount = capacity;
    }

    const zoneId = rowObj['zone_id'];
    if (zones.has(zoneId)) {
      warnings.push({
        row: i + 1,
        column: 'zone_id',
        message: `Duplicate zone_id ${zoneId}, overwriting`,
        type: 'warning',
      });
    }

    const lat = parseFloat(rowObj['lat']) || (40.8135 + (Math.random() * 0.002 - 0.001));
    const lng = parseFloat(rowObj['lng']) || (-74.0745 + (Math.random() * 0.002 - 0.001));

    const trendInput = rowObj['trend'] || 'stable';
    const validTrends = ['rising', 'stable', 'falling'];
    const trend = validTrends.includes(trendInput)
      ? (trendInput as 'rising' | 'stable' | 'falling')
      : 'stable';

    const timestamp = rowObj['timestamp'] || new Date().toISOString();

    zones.set(zoneId, {
      id: zoneId,
      name: zoneName,
      capacity,
      currentCount,
      timestamp,
      lat,
      lng,
      trend,
    });
  }

  return {
    zones: Array.from(zones.values()),
    errors,
    warnings,
  };
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}
