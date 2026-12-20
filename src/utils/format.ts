export const formatMoney = (value: unknown): string =>
  Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatDate = (iso?: string): string =>
  iso ? new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

export const formatDateTime = (iso?: string): string =>
  iso
    ? new Date(iso).toLocaleString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
      })
    : '—';

export const PAYMENT_LABELS: Record<string, string> = { cashOnDelivery: 'Cash on delivery' };