import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { Entry } from '@/hooks/useEntries';

const state = vi.hoisted(() => ({
  entries: [] as Entry[],
  rate: 50,
  pdfHtml: '',
}));
vi.mock('@/hooks/useSettings', () => ({ useSettings: () => ({ settings: { rate_general: state.rate, use_different_rates: false, master_name: 'Test' }, loading: false }) }));
vi.mock('@/hooks/useEntries', () => ({ useEntries: () => ({ entries: state.entries, loading: false, deleteEntry: vi.fn() }) }));
vi.mock('@/hooks/useUserRole', () => ({ useUserRole: () => ({ isAdmin: false }) }));
vi.mock('@/hooks/useMasters', () => ({ useMasters: () => ({ masters: [{ user_id: 'test-master', master_name: 'Test', rate_general: state.rate, use_different_rates: false }], loading: false }) }));
vi.mock('@/hooks/useAdminEntries', () => ({ useAdminEntries: () => ({ entries: state.entries, loading: false, deleteEntry: vi.fn() }) }));
vi.mock('@/components/BottomNav', () => ({ BottomNav: () => null }));
vi.mock('@/components/MasterSelector', () => ({ MasterSelector: () => null }));
vi.mock('html2pdf.js', () => ({ default: () => ({ from: (element: HTMLElement) => { state.pdfHtml = element.innerHTML; return { set: () => ({ save: vi.fn() }) }; } }) }));

import Dashboard from '@/pages/Dashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import { EntryCard } from '@/components/EntryCard';
import { useExportData } from '@/hooks/useExportData';

beforeEach(() => {
  cleanup();
  state.rate = 50;
  state.pdfHtml = '';
  state.entries = [{ id: 'tip-entry', user_id: 'test-master', date: '2026-11-28', created_at: '2026-11-28T10:00:00Z', service: 'manicure', client_name: 'Test', price: 65, tips: 6, payment_method: 'card', tips_payment_method: 'card', recipient_role: 'me', transaction_type: 'service' }];
});

describe('full card tips across financial views', () => {
  it('includes €6 in master balance, income and tip total at 50% service commission', () => {
    const { container } = render(<MemoryRouter initialEntries={['/dashboard?from=2026-11-28']}><Dashboard /></MemoryRouter>);
    const summary = container.querySelector('.balance-card');
    expect(summary?.textContent?.match(/€38\.50/g)).toHaveLength(2);
    expect(summary?.textContent).toContain('€6.00');
  });
  it('includes €6 in administrator debt but not in salon service income', () => {
    const { container } = render(<MemoryRouter initialEntries={['/admin?master=test-master&from=2026-11-28']}><AdminDashboard /></MemoryRouter>);
    const summary = container.querySelector('.balance-card');
    expect(summary?.textContent).toContain('€38.50');
    expect(summary?.textContent).toContain('€32.50');
    expect(summary?.textContent).toContain('€6.00');
  });
  it('shows €38.50 per entry and inverts it for the administrator', () => {
    const { container, rerender } = render(<EntryCard entry={state.entries[0]} rateCash={50} rateCard={50} onDelete={vi.fn()} />);
    expect(container.textContent).toContain('+€38.50');
    rerender(<EntryCard entry={state.entries[0]} rateCash={50} rateCard={50} onDelete={vi.fn()} isAdminView />);
    expect(container.textContent).toContain('-€38.50');
  });
  it('exports matching €38.50 daily and period balances to PDF', () => {
    useExportData().exportToPDF(state.entries, { from: new Date(2026, 10, 28) }, { balance: 38.5, income: 38.5, tipsTotal: 6, recipients: {} }, 50, 50, 'Test');
    const document = new DOMParser().parseFromString(state.pdfHtml, 'text/html');
    expect(document.querySelector('.daily-summary-row')?.textContent).toContain('38.50€');
    expect(document.querySelector('.balance-box')?.textContent).toContain('38.50€');
  });
  it('keeps €6 intact when the service commission changes to 40%', () => {
    state.rate = 40;
    const { container } = render(<MemoryRouter initialEntries={['/dashboard?from=2026-11-28']}><Dashboard /></MemoryRouter>);
    expect(container.querySelector('.balance-card')?.textContent?.match(/€32\.00/g)).toHaveLength(2);
    expect(container.querySelector('.balance-card')?.textContent).toContain('€6.00');
  });
});
