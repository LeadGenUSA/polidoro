# Remove the 1,000-record limit and add a combined work order export

## What you'll get
- Every tab on the admin Work Orders page (New, Reviewed, All, Imported) loads all of its records, not just the first 1,000. The Imported tab will show all 2,794, and search on that tab reaches every one of them.
- A new **Export All Work Orders** button next to Export CSV. It downloads one CSV with every New (65), Reviewed (293) and Imported (2,794) work order: 3,152 records today, each appearing exactly once.
- Before the file downloads, the export checks that the number of rows it collected matches the total count in the system. If they don't match, nothing downloads and you see a clear error, so you never get a file with missing records.
- When it finishes, a message confirms the result, e.g. "Exported 3,152 work orders (65 new, 293 reviewed, 2,794 imported)".
- **Export CSV** works as before. It still exports exactly what's on screen, including search results, but it's no longer capped at 1,000. Export to Outlook and Email Results also get the full list.

## How "no missing, no duplicates" is guaranteed
- Records are read in batches of 1,000, in a fixed order: newest first, with each record's unique ID as a tie-breaker. Each batch picks up right after the last record of the previous one. Records that share a timestamp are never skipped or read twice.
- Each record is kept only once, by its unique ID, even if a batch overlaps.
- The collected total is compared with a separate exact count for New, Reviewed and Imported before the file is built.
- Note: one customer who has several separate work orders (for example, an older live order and an imported one) still shows up once per work order, because those are different records. Only true copies of the same record are removed.

## Technical details
- `src/lib/fetchAllRows.ts` (new): a generic keyset pager. It orders by `created_at desc, id desc` and continues with `.or('created_at.lt.X,and(created_at.eq.X,id.lt.Y)')`. It stops on a short or empty page, dedupes by `id` in a Map, and throws on any request error.
- `src/hooks/useSubmissions.tsx`: `fetchSubmissions` uses the pager for all three submission types, keeping the existing status filters (All still leaves out Imported). Add `exportAllWorkOrdersCSV()`: it pages `work_order_submissions` with `.in('status', ['new','reviewed','imported'])`, runs `count: 'exact', head: true` for the same filter, aborts with a destructive toast if the counts differ, then reuses the existing CSV builder (refactored into a pure `buildSubmissionsCsv(rows)`). The toast shows per-status totals.
- `src/components/admin/SubmissionsManager.tsx`: adds the "Export All Work Orders" button (work orders only), with a loading state while batches load.
- Tests in `src/test/`: the pager (1) returns every row across several pages when rows share timestamps, (2) never returns a duplicate ID, (3) throws on a failed page. The combined export (4) requests only new, reviewed and imported, and (5) refuses to build the file when the collected and exact counts differ.
- Browser check: sign in as admin, confirm the Imported tab shows 2,794 rows, then run Export All and confirm the downloaded CSV has 3,152 data rows with unique IDs.
- Update the codebase-gotchas note: the export-scope entry (#3) changes because the combined export now deliberately includes Imported.
