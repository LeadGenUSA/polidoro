import { supabase } from '@/integrations/supabase/client';
import { fetchAllRows } from '@/lib/fetchAllRows';

export const COMBINED_EXPORT_STATUSES = ['new', 'reviewed', 'imported'] as const;
type CombinedStatus = (typeof COMBINED_EXPORT_STATUSES)[number];
type Row = { id: string; created_at: string; status: string } & Record<string, unknown>;

// Every New, Reviewed and Imported work order, each exactly once. Throws
// rather than returning a partial set when the total does not match.
export async function fetchCombinedWorkOrders() {
  const statuses = [...COMBINED_EXPORT_STATUSES];
  const rows = await fetchAllRows<Row>(() =>
    supabase.from('work_order_submissions').select('*').in('status', statuses),
  );
  const { count, error } = await supabase
    .from('work_order_submissions')
    .select('id', { count: 'exact', head: true })
    .in('status', statuses);
  if (error) throw error;
  if (count !== rows.length) {
    throw new Error(
      `Collected ${rows.length} work orders but the system has ${count ?? 'an unknown number'}. Nothing was downloaded; please try again.`,
    );
  }
  const byStatus = { new: 0, reviewed: 0, imported: 0 } as Record<CombinedStatus, number>;
  rows.forEach((row) => {
    byStatus[row.status as CombinedStatus] += 1;
  });
  return { rows, byStatus };
}

// One column per standard field, plus one per imported heading. An imported
// heading that shares a standard field's name gets its own labelled column.
export function buildSubmissionsCsv(data: unknown[]): string {
  const baseHeaders: string[] = [];
  const extraHeaders: string[] = [];
  data.forEach((row) => {
    Object.entries(row as Record<string, unknown>).forEach(([key, value]) => {
      if (key === 'extra_fields') {
        if (value && typeof value === 'object') {
          Object.keys(value as Record<string, unknown>).forEach((k) => {
            if (!extraHeaders.includes(k)) extraHeaders.push(k);
          });
        }
        return;
      }
      if (!baseHeaders.includes(key)) baseHeaders.push(key);
    });
  });

  const cell = (value: unknown) => {
    if (value === null || value === undefined) return '""';
    if (Array.isArray(value)) return `"${value.join('; ').replace(/"/g, '""')}"`;
    return `"${String(value).replace(/"/g, '""')}"`;
  };
  const extraLabel = (h: string) => (baseHeaders.includes(h) ? `${h} (imported)` : h);

  return [
    [...baseHeaders, ...extraHeaders.map(extraLabel)].map(cell).join(','),
    ...data.map((row) => {
      const record = row as Record<string, unknown>;
      const extras = (record.extra_fields as Record<string, unknown> | null) ?? {};
      return [
        ...baseHeaders.map((h) => cell(record[h])),
        ...extraHeaders.map((h) => cell(extras[h])),
      ].join(',');
    }),
  ].join('\n');
}

export function downloadTextFile(content: string, filename: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
