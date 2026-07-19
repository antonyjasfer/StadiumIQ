import { parseCsv } from '@/lib/csv-parser';

describe('CSV Parser', () => {
  const makeHeader = 'zone_id,zone_name,capacity,current_count,timestamp';
  const makeRow = (id: string, name: string, cap: number, count: number, ts: string) =>
    `${id},${name},${cap},${count},${ts}`;

  it('test 1: valid 12-row CSV returns array length 12', () => {
    const rows = [];
    for (let i = 1; i <= 12; i++) {
      rows.push(makeRow(`z${i}`, `Zone ${i}`, 100, 50, '2026-07-19T12:00:00Z'));
    }
    const csv = [makeHeader, ...rows].join('\n');
    const result = parseCsv(csv);
    expect(result.errors).toHaveLength(0);
    expect(result.zones).toHaveLength(12);
  });

  it('test 2: empty string input returns error "File is empty"', () => {
    const result = parseCsv('');
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].message).toBe('File is empty');
  });

  it('test 3: missing "capacity" column returns error', () => {
    const csv = 'zone_id,zone_name,current_count,timestamp\nz1,Zone 1,50,2026-07-19T12:00:00Z';
    const result = parseCsv(csv);
    expect(result.errors.some(e => e.message.includes('Missing required column: capacity'))).toBe(true);
  });

  it('test 4: current_count 3500 > capacity 3000 returns row with warning, capped', () => {
    const csv = `${makeHeader}\ngate-a,Gate A,3000,3500,2026-07-19T12:00:00Z`;
    const result = parseCsv(csv);
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.zones[0].currentCount).toBe(3000);
  });

  it('test 5: capacity = "abc" returns error', () => {
    const csv = `${makeHeader}\ngate-a,Gate A,abc,100,2026-07-19T12:00:00Z`;
    const result = parseCsv(csv);
    expect(result.errors.some(e => e.row === 2 && e.message.includes('capacity must be a number'))).toBe(true);
  });

  it('test 6: extra column "foo" present parses successfully, "foo" ignored', () => {
    const csv = 'zone_id,zone_name,capacity,current_count,timestamp,foo\ngate-a,Gate A,3000,100,2026-07-19T12:00:00Z,bar';
    const result = parseCsv(csv);
    expect(result.errors).toHaveLength(0);
    expect(result.zones).toHaveLength(1);
  });

  it('test 7: duplicate zone_id "gate-a" — last row data used', () => {
    const csv = `${makeHeader}\ngate-a,Gate A,3000,100,2026-07-19T12:00:00Z\ngate-a,Gate A,3000,500,2026-07-19T12:05:00Z`;
    const result = parseCsv(csv);
    expect(result.zones).toHaveLength(1);
    expect(result.zones[0].currentCount).toBe(500);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('test 8: single valid row returns array length 1', () => {
    const csv = `${makeHeader}\ngate-a,Gate A,3000,2450,2026-07-19T12:00:00Z`;
    const result = parseCsv(csv);
    expect(result.errors).toHaveLength(0);
    expect(result.zones).toHaveLength(1);
  });

  it('test 9: only header row, no data returns empty array []', () => {
    const csv = makeHeader;
    const result = parseCsv(csv);
    expect(result.zones).toHaveLength(0);
    expect(result.errors).toHaveLength(0);
  });

  it('test 10: timestamp missing uses current ISO timestamp as default', () => {
    const csv = 'zone_id,zone_name,capacity,current_count,timestamp\ngate-a,Gate A,3000,100,';
    const result = parseCsv(csv);
    expect(result.zones).toHaveLength(1);
    expect(result.zones[0].timestamp).toBeTruthy();
    // Should be a valid ISO date string
    expect(new Date(result.zones[0].timestamp).toISOString()).toBeTruthy();
  });
});
