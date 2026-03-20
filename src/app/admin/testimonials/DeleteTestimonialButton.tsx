'use client';

import { Trash2 } from 'lucide-react';
import { useTransition } from 'react';
import { deleteTestimonial } from '@/lib/actions';

export default function DeleteTestimonialButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = confirm(
      'Are you sure you want to delete this testimonial? This action cannot be undone.'
    );
    if (!confirmed) return;

    startTransition(async () => {
      await deleteTestimonial(id);
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="flex items-center gap-1.5 text-text-tertiary hover:text-red-500 text-xs transition-colors disabled:opacity-50"
    >
      <Trash2 size={14} />
      {isPending ? 'Deleting...' : 'Delete'}
    </button>
  );
}
