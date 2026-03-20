import Link from 'next/link';
import {
  CalendarCheck,
  MessageSquare,
  FileText,
  Image as ImageIcon,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { getAdminStats } from '@/lib/db';

export default async function AdminDashboard() {
  const stats = await getAdminStats();

  const cards = [
    {
      label: 'Bookings',
      value: stats.totalBookings,
      badge: stats.newBookings > 0 ? `${stats.newBookings} new` : null,
      icon: CalendarCheck,
      href: '/admin/bookings',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Inquiries',
      value: stats.totalInquiries,
      badge: stats.newInquiries > 0 ? `${stats.newInquiries} new` : null,
      icon: MessageSquare,
      href: '/admin/inquiries',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Blog Posts',
      value: stats.totalPosts,
      badge: `${stats.publishedPosts} published`,
      icon: FileText,
      href: '/admin/blog',
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      label: 'Portfolio Images',
      value: stats.totalImages,
      badge: null,
      icon: ImageIcon,
      href: '/admin/portfolio',
      color: 'text-gold',
      bg: 'bg-gold-bg',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-text-primary mb-1">Dashboard</h1>
        <p className="text-text-tertiary text-sm">
          Welcome back. Here&apos;s what&apos;s happening with your business.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-xl border border-border p-5 hover:shadow-md hover:border-transparent transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}
              >
                <card.icon size={18} className={card.color} />
              </div>
              <ArrowUpRight
                size={16}
                className="text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </div>
            <p className="font-serif text-3xl text-text-primary mb-1">
              {card.value}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-text-tertiary text-sm">{card.label}</span>
              {card.badge && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold-bg text-gold font-medium">
                  {card.badge}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="font-serif text-xl text-text-primary mb-4 flex items-center gap-2">
          <TrendingUp size={18} className="text-gold" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Add Portfolio Image', href: '/admin/portfolio' },
            { label: 'Write Blog Post', href: '/admin/blog' },
            { label: 'View Bookings', href: '/admin/bookings' },
            { label: 'Site Settings', href: '/admin/settings' },
          ].map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="flex items-center justify-between px-4 py-3 rounded-lg bg-bg-light text-text-secondary text-sm hover:bg-gold hover:text-white transition-all duration-300"
            >
              {action.label}
              <ArrowUpRight size={14} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
