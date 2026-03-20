'use client';

import { useState, useTransition } from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { deleteService } from '@/lib/actions';

export default function DeleteServiceButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      await deleteService(id);
    });
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-1.5 ml-auto">
        <span className="text-xs text-text-tertiary mr-1">Delete?</span>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="inline-flex items-center gap-1 text-xs text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg transition-colors duration-200 disabled:opacity-50"
        >
          {isPending ? <Loader2 size={12} className="animate-spin" /> : null}
          Confirm
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={isPending}
          className="text-xs text-text-tertiary hover:text-text-primary px-2 py-1.5 rounded-lg transition-colors duration-200"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="inline-flex items-center gap-1.5 text-sm text-text-tertiary hover:text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-all duration-200 ml-auto"
    >
      <Trash2 size={14} />
      Delete
    </button>
  );
}
