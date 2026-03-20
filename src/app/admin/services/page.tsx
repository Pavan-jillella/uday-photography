import Link from 'next/link';
import Image from 'next/image';
import { Plus, Pencil, Camera } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import type { Tables } from '@/lib/supabase/types';
import DeleteServiceButton from './DeleteServiceButton';

export default async function AdminServicesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('services')
    .select('*')
    .order('sort_order');

  const services = (data ?? []) as Tables<'services'>[];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-text-primary mb-1">Services</h1>
          <p className="text-text-tertiary text-sm">
            Manage your photography services and pricing.
          </p>
        </div>
        <Link
          href="/admin/services/new"
          className="inline-flex items-center gap-2 bg-text-primary text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-gold transition-colors duration-300"
        >
          <Plus size={16} />
          Add Service
        </Link>
      </div>

      {/* Services Grid */}
      {services && services.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-xl border border-border p-5 hover:shadow-md transition-all duration-300 group"
            >
              {/* Thumbnail + Status */}
              <div className="flex items-start gap-4 mb-4">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-bg-light">
                  {service.image ? (
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Camera size={20} className="text-text-tertiary" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-lg text-text-primary truncate">
                    {service.title}
                  </h3>
                  <p className="text-text-tertiary text-xs font-mono truncate">
                    /{service.slug}
                  </p>
                </div>
                <span
                  className={`flex-shrink-0 text-[10px] font-medium tracking-wide uppercase px-2.5 py-1 rounded-full ${
                    service.is_active
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-red-50 text-red-500'
                  }`}
                >
                  {service.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Price */}
              <div className="mb-4">
                <p className="text-text-tertiary text-[11px] tracking-wide uppercase mb-0.5">
                  Starting Price
                </p>
                <p className="font-serif text-xl text-gold">
                  ${service.starting_price.toLocaleString()}
                </p>
              </div>

              {/* Description preview */}
              {service.description && (
                <p className="text-text-secondary text-sm leading-relaxed line-clamp-2 mb-5">
                  {service.description}
                </p>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-4 border-t border-border">
                <Link
                  href={`/admin/services/${service.id}/edit`}
                  className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary px-3 py-1.5 rounded-lg hover:bg-bg-light transition-all duration-200"
                >
                  <Pencil size={14} />
                  Edit
                </Link>
                <DeleteServiceButton id={service.id} title={service.title} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border p-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-bg-light flex items-center justify-center mx-auto mb-4">
            <Camera size={24} className="text-text-tertiary" />
          </div>
          <h3 className="font-serif text-xl text-text-primary mb-2">
            No services yet
          </h3>
          <p className="text-text-tertiary text-sm mb-6 max-w-sm mx-auto">
            Add your first photography service to get started.
          </p>
          <Link
            href="/admin/services/new"
            className="inline-flex items-center gap-2 bg-text-primary text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-gold transition-colors duration-300"
          >
            <Plus size={16} />
            Add Service
          </Link>
        </div>
      )}
    </div>
  );
}
