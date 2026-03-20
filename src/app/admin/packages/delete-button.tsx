'use client';

import { useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deletePackage } from '@/lib/actions';

export function DeletePackageButton({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      await deletePackage(id);
      setConfirming(false);
    });
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-1.5 ml-auto">
        <span className="text-[11px] text-text-tertiary mr-1">Delete &ldquo;{name}&rdquo;?</span>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="px-2.5 py-1 text-[11px] font-medium text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors disabled:opacity-50"
        >
          {isPending ? 'Deleting...' : 'Confirm'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={isPending}
          className="px-2.5 py-1 text-[11px] font-medium text-text-secondary hover:text-text-primary bg-bg-light rounded-md transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-text-tertiary hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 ml-auto"
    >
      <Trash2 size={12} />
      Delete
    </button>
  );
}
