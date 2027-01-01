import { render, screen, fireEvent } from '@testing-library/react';
import { vi, test, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
vi.mock('@/hooks/useSubmissions', () => ({
  useSubmissions: () => ({
    submissions: [], isLoading: true,
    counts: { new: 0, reviewed: 0, pending: 0, archived: 0, imported: 0, total: 0 },
    fetchSubmissions: vi.fn(), updateStatus: vi.fn(), updateWorkOrder: vi.fn(), deleteSubmission: vi.fn(),
    exportToCSV: vi.fn(), exportToICS: vi.fn(), exportAllWorkOrdersCSV: vi.fn(), isExportingAll: false,
  }),
}));
vi.mock('@/components/admin/WorkOrderImportDialog', () => ({ WorkOrderImportDialog: () => null }));
vi.mock('@/components/admin/EmailResultsDialog', () => ({ EmailResultsDialog: () => null, extractRecipients: () => ({ recipients: ['example@example.com'] }) }));
import { SubmissionsManager } from '@/components/admin/SubmissionsManager';
test('current-tab exports and email cannot use stale records while a work order tab loads', () => {
  render(<MemoryRouter><SubmissionsManager /></MemoryRouter>);
  fireEvent.mouseDown(screen.getByRole('tab', { name: 'Work Orders' }), { button: 0, ctrlKey: false });
  expect(screen.getByRole('status', { name: 'Loading submissions' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Export CSV' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Export to Outlook' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Email Results (1)' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Export All Work Orders' })).toBeEnabled();
});
