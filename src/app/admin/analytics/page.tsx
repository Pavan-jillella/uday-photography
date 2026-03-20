import { createClient } from '@/lib/supabase/server';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import {
  TrendingUp,
  Users,
  Eye,
  ShoppingCart,
  DollarSign,
  Calendar,
  Image as ImageIcon,
  Download,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

export default async function AdminAnalyticsPage() {
  const supabase = await createClient();

  // Get recent daily stats
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: dailyStats } = await (supabase.from('daily_stats') as any)
    .select('*')
    .order('date', { ascending: false })
    .limit(30);

  // Get recent bookings count
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { count: totalBookings } = await (supabase.from('bookings') as any)
    .select('*', { count: 'exact', head: true });

  // Get recent orders
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: recentOrders } = await (supabase.from('orders') as any)
    .select('total, status, created_at')
    .in('status', ['paid', 'processing', 'shipped', 'delivered'])
    .gte('created_at', subDays(new Date(), 30).toISOString());

  // Get gallery views (last 30 days)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { count: galleryViews } = await (supabase.from('gallery_activity') as any)
    .select('*', { count: 'exact', head: true })
    .eq('action', 'viewed')
    .gte('created_at', subDays(new Date(), 30).toISOString());

  // Get gallery downloads (last 30 days)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { count: galleryDownloads } = await (supabase.from('gallery_activity') as any)
    .select('*', { count: 'exact', head: true })
    .in('action', ['downloaded', 'downloaded_all'])
    .gte('created_at', subDays(new Date(), 30).toISOString());

  // Calculate totals
  const totalRevenue = recentOrders?.reduce((sum: number, o: { total: number }) => sum + (o.total || 0), 0) || 0;
  const totalOrders = recentOrders?.length || 0;
  const stats = dailyStats || [];

  // Calculate this week vs last week
  const thisWeekPageViews = stats.slice(0, 7).reduce((sum: number, s: { page_views: number }) => sum + (s.page_views || 0), 0);
  const lastWeekPageViews = stats.slice(7, 14).reduce((sum: number, s: { page_views: number }) => sum + (s.page_views || 0), 0);
  const pageViewsChange = lastWeekPageViews > 0 ? ((thisWeekPageViews - lastWeekPageViews) / lastWeekPageViews) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl text-text-primary mb-2">Analytics</h1>
        <p className="text-text-tertiary text-sm">
          Track your website performance and engagement
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Eye}
          label="Page Views"
          value={thisWeekPageViews.toLocaleString()}
          sublabel="This week"
          change={pageViewsChange}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={Users}
          label="Gallery Views"
          value={(galleryViews || 0).toLocaleString()}
          sublabel="Last 30 days"
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={Download}
          label="Downloads"
          value={(galleryDownloads || 0).toLocaleString()}
          sublabel="Last 30 days"
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={Calendar}
          label="Bookings"
          value={(totalBookings || 0).toString()}
          sublabel="All time"
          color="bg-gold-bg text-gold"
        />
      </div>

      {/* Revenue Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-text-primary">Revenue Overview</h2>
            <span className="text-text-tertiary text-sm">Last 30 days</span>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <p className="text-text-tertiary text-sm mb-1">Total Revenue</p>
              <p className="font-serif text-3xl text-text-primary">
                ${(totalRevenue / 100).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-text-tertiary text-sm mb-1">Orders</p>
              <p className="font-serif text-3xl text-text-primary">{totalOrders}</p>
            </div>
          </div>

          {/* Simple bar chart representation */}
          <div className="h-40 flex items-end gap-1">
            {stats.slice(0, 14).reverse().map((stat: { date: string; revenue: number }, i: number) => {
              const maxRevenue = Math.max(...stats.slice(0, 14).map((s: { revenue: number }) => s.revenue || 0), 1);
              const height = ((stat.revenue || 0) / maxRevenue) * 100;
              return (
                <div
                  key={stat.date || i}
                  className="flex-1 bg-gold/20 hover:bg-gold/40 rounded-t transition-colors relative group"
                  style={{ height: `${Math.max(height, 5)}%` }}
                >
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-text-primary text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    ${((stat.revenue || 0) / 100).toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-xs text-text-tertiary">
            <span>14 days ago</span>
            <span>Today</span>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-text-primary mb-6">Quick Stats</h2>
          <div className="space-y-4">
            <QuickStat
              icon={ShoppingCart}
              label="Avg Order Value"
              value={totalOrders > 0 ? `$${Math.round(totalRevenue / totalOrders / 100)}` : '$0'}
            />
            <QuickStat
              icon={ImageIcon}
              label="Gallery Downloads"
              value={(galleryDownloads || 0).toString()}
            />
            <QuickStat
              icon={DollarSign}
              label="Revenue/Day"
              value={`$${Math.round(totalRevenue / 30 / 100)}`}
            />
            <QuickStat
              icon={TrendingUp}
              label="Conversion Rate"
              value={thisWeekPageViews > 0 ? `${((totalBookings || 0) / thisWeekPageViews * 100).toFixed(1)}%` : '0%'}
            />
          </div>
        </div>
      </div>

      {/* Page Views Chart */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-text-primary">Daily Page Views</h2>
          <span className="text-text-tertiary text-sm">Last 14 days</span>
        </div>

        <div className="h-48 flex items-end gap-2">
          {stats.slice(0, 14).reverse().map((stat: { date: string; page_views: number; unique_visitors: number }, i: number) => {
            const maxViews = Math.max(...stats.slice(0, 14).map((s: { page_views: number }) => s.page_views || 0), 1);
            const height = ((stat.page_views || 0) / maxViews) * 100;
            return (
              <div key={stat.date || i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-blue-200 hover:bg-blue-300 rounded-t transition-colors relative group"
                  style={{ height: `${Math.max(height, 5)}%` }}
                >
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-text-primary text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    {(stat.page_views || 0).toLocaleString()} views
                    <br />
                    {(stat.unique_visitors || 0).toLocaleString()} visitors
                  </div>
                </div>
                <span className="text-[10px] text-text-tertiary">
                  {stat.date ? format(new Date(stat.date), 'MM/dd') : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Info Notice */}
      <div className="card p-6 bg-gold-bg border-gold/20">
        <div className="flex items-start gap-3">
          <TrendingUp size={20} className="text-gold flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-text-primary font-medium text-sm mb-1">
              Analytics Tracking
            </p>
            <p className="text-text-secondary text-sm">
              Page views and events are collected automatically. Daily aggregations run every night.
              For real-time analytics, consider integrating with Plausible or PostHog.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sublabel,
  change,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sublabel: string;
  change?: number;
  color: string;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
          <Icon size={18} />
        </div>
        <span className="text-text-tertiary text-sm">{label}</span>
      </div>
      <p className="font-serif text-3xl text-text-primary mb-1">{value}</p>
      <div className="flex items-center gap-2">
        <span className="text-text-tertiary text-xs">{sublabel}</span>
        {change !== undefined && change !== 0 && (
          <span className={`flex items-center gap-0.5 text-xs ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change > 0 ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
            {Math.abs(change).toFixed(0)}%
          </span>
        )}
      </div>
    </div>
  );
}

function QuickStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="flex items-center gap-2">
        <Icon size={14} className="text-text-tertiary" />
        <span className="text-text-secondary text-sm">{label}</span>
      </div>
      <span className="text-text-primary font-medium text-sm">{value}</span>
    </div>
  );
}
