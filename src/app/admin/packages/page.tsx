import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Plus, Pencil } from 'lucide-react';
import { DeletePackageButton } from './delete-button';

import type { Tables } from '@/lib/supabase/types';

export default async function AdminPackagesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('packages')
    .select('*')
    .order('sort_order');

  const packages = (data ?? []) as Tables<'packages'>[];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-text-primary mb-1">Packages</h1>
          <p className="text-text-tertiary text-sm">
            Manage your pricing packages and offerings.
          </p>
        </div>
        <Link
          href="/admin/packages/new"
          className="inline-flex items-center gap-2 bg-gold text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gold/90 transition-colors"
        >
          <Plus size={16} />
          Add Package
        </Link>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 text-red-600 rounded-xl border border-red-200 p-4 text-sm mb-6">
          Failed to load packages. Please try again.
        </div>
      )}

      {/* Empty State */}
      {!error && (!packages || packages.length === 0) && (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <p className="text-text-tertiary text-sm mb-4">
            No packages yet. Create your first pricing package to get started.
          </p>
          <Link
            href="/admin/packages/new"
            className="inline-flex items-center gap-2 bg-gold text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gold/90 transition-colors"
          >
            <Plus size={16} />
            Add Package
          </Link>
        </div>
      )}

      {/* Packages Grid */}
      {packages && packages.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-xl border border-border p-5 flex flex-col"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-serif text-lg text-text-primary truncate">
                      {pkg.name}
                    </h3>
                    {pkg.is_popular && (
                      <span className="bg-gold-bg text-gold px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase shrink-0">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="text-text-tertiary text-xs uppercase tracking-wider">
                    {pkg.service_label}
                  </p>
                </div>
              </div>

              {/* Price */}
              <div className="mb-4">
                <span className="font-serif text-2xl text-gold">
                  ${pkg.price.toLocaleString()}
                </span>
              </div>

              {/* Features */}
              {pkg.features && pkg.features.length > 0 && (
                <ul className="space-y-2 mb-5 flex-1">
                  {pkg.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-text-secondary">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold mt-1.5 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}

              {/* Status indicator */}
              {!pkg.is_active && (
                <div className="mb-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-text-tertiary font-medium uppercase tracking-wider">
                    Inactive
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-3 border-t border-border mt-auto">
                <Link
                  href={`/admin/packages/${pkg.id}/edit`}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-text-secondary hover:text-gold hover:bg-gold-bg rounded-lg transition-all duration-200"
                >
                  <Pencil size={12} />
                  Edit
                </Link>
                <DeletePackageButton id={pkg.id} name={pkg.name} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
