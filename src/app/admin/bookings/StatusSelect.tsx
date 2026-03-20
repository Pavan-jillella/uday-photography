'use client';

import { useTransition } from 'react';
import { updateBookingStatus } from '@/lib/actions';

const STATUS_OPTIONS = [
  { value: 'inquiry', label: 'Inquiry' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'deposit_paid', label: 'Deposit Paid' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

const STATUS_COLORS: Record<string, string> = {
  inquiry: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
  confirmed: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  deposit_paid: 'bg-green-50 text-green-700 ring-green-600/20',
  completed: 'bg-gray-50 text-gray-600 ring-gray-500/20',
  cancelled: 'bg-red-50 text-red-700 ring-red-600/20',
};

export function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.inquiry;
  const label =
    STATUS_OPTIONS.find((o) => o.value === status)?.label || status;

  return (
    <span
      className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase ring-1 ring-inset ${colors}`}
    >
      {label}
    </span>
  );
}

export function StatusSelect({
  bookingId,
  currentStatus,
}: {
  bookingId: string;
  currentStatus: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value;
    if (newStatus === currentStatus) return;

    startTransition(async () => {
      await updateBookingStatus(bookingId, newStatus);
    });
  }

  return (
    <select
      value={currentStatus}
      onChange={handleChange}
      disabled={isPending}
      className={`
        appearance-none rounded-lg border border-border bg-white px-3 py-1.5
        text-xs text-text-secondary outline-none
        hover:border-gold/50 focus:border-gold focus:ring-1 focus:ring-gold/30
        transition-all duration-200 cursor-pointer
        disabled:opacity-50 disabled:cursor-wait
      `}
    >
      {STATUS_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
