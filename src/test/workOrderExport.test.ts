import { vi, test, expect, beforeEach } from 'vitest';

type Row = { id: string; created_at: string; status: string };
const db = vi.hoisted(() => ({
  rows: [] as { id: string; created_at: string; status: string }[],
  cap: 1000,
  failOnPage: 0,
  countOverride: null as number | null,
  pages: 0,
  statusFilters: [] as string[][],
}));

// In-memory stand-in for the backend: applies the same filters, ordering,
// continuation and per-request row cap as the real Data API.
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => {
      let statuses: string[] | null = null;
      let cursor: { ts: string; id: string } | null = null;
      let limit = Infinity;
      let head = false;
      const b: any = {
        select: (_c: string, o?: { head?: boolean }) => { head = !!o?.head; return b; },
        in: (_c: string, v: string[]) => { statuses = v; db.statusFilters.push(v); return b; },
        or: (f: string) => {
          const m = f.match(/^created_at\.lt\."(.+?)",and\(created_at\.eq\."(.+?)",id\.lt\.(.+)\)$/);
          if (!m || m[1] !== m[2]) throw new Error(`unexpected filter ${f}`);
          cursor = { ts: m[1], id: m[3] };
          return b;
        },
        order: () => b,
        limit: (n: number) => { limit = n; return b; },
        then: (resolve: any) => {
          let rows = db.rows.filter((r) => !statuses || statuses.includes(r.status));
          if (head) return resolve({ count: db.countOverride ?? rows.length, error: null });
          db.pages += 1;
          if (db.failOnPage === db.pages) return resolve({ data: null, error: new Error('network down') });
          rows = rows
            .sort((a, z) => (a.created_at === z.created_at ? (a.id < z.id ? 1 : -1) : a.created_at < z.created_at ? 1 : -1))
            .filter((r) => !cursor || r.created_at < cursor.ts || (r.created_at === cursor.ts && r.id < cursor.id));
          return resolve({ data: rows.slice(0, Math.min(limit, db.cap)), error: null });
        },
      };
      return b;
    },
  },
}));

import { fetchCombinedWorkOrders, buildSubmissionsCsv } from '@/lib/workOrderExport';

const make = (n: number, status: string, ts: string, prefix: string): Row[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${prefix}-${String(i).padStart(5, '0')}`, created_at: ts, status }));

beforeEach(() => {
  // 2,794 imported rows share one timestamp, as a bulk import produces.
  db.rows = [
    ...make(65, 'new', '2026-12-30T10:00:00.000000+00:00', 'n'),
    ...make(293, 'reviewed', '2026-11-01T10:00:00.000000+00:00', 'r'),
    ...make(2794, 'imported', '2026-06-01T10:00:00.000000+00:00', 'i'),
    ...make(4, 'archived', '2026-05-01T10:00:00.000000+00:00', 'a'),
  ];
  db.cap = 1000; db.failOnPage = 0; db.countOverride = null; db.pages = 0; db.statusFilters = [];
});

test('combined export returns every new, reviewed and imported work order past the 1,000-row cap', async () => {
  const { rows, byStatus } = await fetchCombinedWorkOrders();
  expect(rows).toHaveLength(3152);
  expect(byStatus).toEqual({ new: 65, reviewed: 293, imported: 2794 });
  expect(db.pages).toBeGreaterThan(3);
});

test('combined export never repeats a record', async () => {
  const { rows } = await fetchCombinedWorkOrders();
  expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
});

test('combined export asks only for new, reviewed and imported', async () => {
  const { rows } = await fetchCombinedWorkOrders();
  expect(db.statusFilters.every((s) => s.join() === 'new,reviewed,imported')).toBe(true);
  expect(rows.some((r) => r.status === 'archived')).toBe(false);
});

test('a lower backend cap still returns every record', async () => {
  db.cap = 250;
  expect((await fetchCombinedWorkOrders()).rows).toHaveLength(3152);
});

test('a failed batch stops the export instead of returning a partial list', async () => {
  db.failOnPage = 3;
  await expect(fetchCombinedWorkOrders()).rejects.toThrow('network down');
});

test('export refuses to build a file when the collected total differs from the exact count', async () => {
  db.countOverride = 3153;
  await expect(fetchCombinedWorkOrders()).rejects.toThrow(/Collected 3152 work orders but the system has 3153/);
});

test('an imported heading that matches a standard column keeps its own value', () => {
  const csv = buildSubmissionsCsv([{ id: '1', phone: '631', extra_fields: { phone: '718', 'Date Installed': '6/24/2021' } }]);
  expect(csv.split('\n')).toEqual(['"id","phone","phone (imported)","Date Installed"', '"1","631","718","6/24/2021"']);
});
