/* eslint-disable @typescript-eslint/no-explicit-any */
// Reads every row a query matches, past the backend's per-request row cap.
// Pages newest first by (created_at, id) and continues after the last row
// received, so rows sharing a timestamp are neither skipped nor repeated.
type KeyedRow = { id: string; created_at: string };

export async function fetchAllRows<T extends KeyedRow>(
  makeQuery: () => any,
  pageSize = 1000,
): Promise<T[]> {
  const byId = new Map<string, T>();
  let cursor: KeyedRow | null = null;

  for (;;) {
    let query = makeQuery();
    if (cursor) {
      query = query.or(
        `created_at.lt."${cursor.created_at}",and(created_at.eq."${cursor.created_at}",id.lt.${cursor.id})`,
      );
    }
    const { data, error } = await query
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(pageSize);
    if (error) throw error;

    const rows = (data ?? []) as T[];
    // A page can be shorter than requested when the backend cap is lower,
    // so only an empty page means the end.
    if (rows.length === 0) break;
    const last = rows[rows.length - 1];
    if (cursor && last.id === cursor.id) {
      throw new Error('Record paging did not advance; export stopped.');
    }
    rows.forEach((row) => byId.set(row.id, row));
    cursor = { id: last.id, created_at: last.created_at };
  }

  return [...byId.values()];
}
