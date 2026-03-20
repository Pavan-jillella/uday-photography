'use client';

import { useTransition } from 'react';
import { updateInquiryStatus } from '@/lib/actions';

const STATUS_OPTIONS = ['new', 'responded', 'closed'] as const;

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-amber-100 text-amber-700',
  responded: 'bg-blue-100 text-blue-700',
  closed: 'bg-gray-100 text-gray-500',
};

export default function StatusToggle({
  inquiryId,
  currentStatus,
}: {
  inquiryId: string;
  currentStatus: string;
}) {
  const [isPending, startTransition] = useTransition();

  function cycleStatus() {
    const currentIndex = STATUS_OPTIONS.indexOf(
      currentStatus as (typeof STATUS_OPTIONS)[number]
    );
    const nextStatus =
      STATUS_OPTIONS[(currentIndex + 1) % STATUS_OPTIONS.length];

    startTransition(async () => {
      await updateInquiryStatus(inquiryId, nextStatus);
    });
  }

  return (
    <button
      onClick={cycleStatus}
      disabled={isPending}
      className={`px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase transition-opacity ${
        STATUS_STYLES[currentStatus] || STATUS_STYLES.new
      } ${isPending ? 'opacity-50 cursor-wait' : 'hover:opacity-80 cursor-pointer'}`}
    >
      {isPending ? '...' : currentStatus}
    </button>
  );
}
