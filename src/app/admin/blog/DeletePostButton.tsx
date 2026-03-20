'use client';

import { useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteBlogPost } from '@/lib/actions';

export default function DeletePostButton({ slug }: { slug: string }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm('Delete this post? This action cannot be undone.')) return;

    startTransition(async () => {
      await deleteBlogPost(slug);
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-500 bg-red-50 hover:bg-red-100 disabled:opacity-50 transition-colors duration-200"
    >
      <Trash2 size={13} />
      {isPending ? 'Deleting...' : 'Delete'}
    </button>
  );
}
