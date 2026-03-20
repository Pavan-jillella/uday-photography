'use client';

import { useTransition, useState } from 'react';
import { Trash2 } from 'lucide-react';

export function DeleteImageButton({
  id,
  alt,
  deleteAction,
}: {
  id: string;
  alt: string;
  deleteAction: (id: string) => Promise<{ error?: string; success?: boolean }>;
}) {
  const [isPending, startTransition] = useTransition();
  const [showConfirm, setShowConfirm] = useState(false);

  function handleDelete() {
    startTransition(async () => {
      await deleteAction(id);
      setShowConfirm(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setShowConfirm(true);
        }}
        className="flex items-center gap-1.5 px-4 py-2 bg-white text-red-600 text-xs font-medium rounded-full shadow-lg hover:bg-red-50 transition-colors"
      >
        <Trash2 size={12} />
        Delete
      </button>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setShowConfirm(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl text-text-primary mb-2">
              Delete Image
            </h3>
            <p className="text-text-secondary text-sm mb-1">
              Are you sure you want to delete this image?
            </p>
            <p className="text-text-tertiary text-xs mb-6 truncate">
              &ldquo;{alt}&rdquo;
            </p>
            <div className="flex items-center gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={isPending}
                className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors rounded-full"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className="px-5 py-2 bg-red-600 text-white text-sm font-medium rounded-full hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
