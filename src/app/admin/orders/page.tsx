import { createClient } from '@/lib/supabase/server';
import { format } from 'date-fns';
import Link from 'next/link';
import {
  Package,
  ArrowUpRight,
  Search,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  CreditCard,
} from 'lucide-react';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  paid: { label: 'Paid', color: 'bg-blue-100 text-blue-700', icon: CreditCard },
  processing: { label: 'Processing', color: 'bg-purple-100 text-purple-700', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-indigo-100 text-indigo-700', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
  refunded: { label: 'Refunded', color: 'bg-gray-100 text-gray-700', icon: XCircle },
};

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: orders } = await (supabase.from('orders') as any)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  const orderList = orders || [];

  // Calculate stats
  const totalRevenue = orderList
    .filter((o: { status: string }) => ['paid', 'processing', 'shipped', 'delivered'].includes(o.status))
    .reduce((sum: number, o: { total: number }) => sum + (o.total || 0), 0);

  const pendingOrders = orderList.filter((o: { status: string }) => o.status === 'paid' || o.status === 'processing').length;
  const shippedOrders = orderList.filter((o: { status: string }) => o.status === 'shipped').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl text-text-primary mb-2">Orders</h1>
        <p className="text-text-tertiary text-sm">
          Manage print store orders and fulfillment
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gold-bg flex items-center justify-center">
              <Package size={18} className="text-gold" />
            </div>
            <span className="text-text-tertiary text-sm">Total Orders</span>
          </div>
          <p className="font-serif text-3xl text-text-primary">{orderList.length}</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <CreditCard size={18} className="text-green-600" />
            </div>
            <span className="text-text-tertiary text-sm">Total Revenue</span>
          </div>
          <p className="font-serif text-3xl text-text-primary">
            ${(totalRevenue / 100).toLocaleString()}
          </p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <Clock size={18} className="text-purple-600" />
            </div>
            <span className="text-text-tertiary text-sm">Needs Fulfillment</span>
          </div>
          <p className="font-serif text-3xl text-text-primary">{pendingOrders}</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
              <Truck size={18} className="text-indigo-600" />
            </div>
            <span className="text-text-tertiary text-sm">In Transit</span>
          </div>
          <p className="font-serif text-3xl text-text-primary">{shippedOrders}</p>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-text-primary">Recent Orders</h2>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Search orders..."
              className="pl-9 pr-4 py-2 rounded-full bg-bg-light text-sm w-64 focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </div>
        </div>

        {orderList.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={32} className="text-text-tertiary mx-auto mb-4" />
            <p className="text-text-tertiary">No orders yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-bg-light">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">
                    Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-text-tertiary uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orderList.map((order: {
                  id: string;
                  order_number: string;
                  customer_name: string;
                  customer_email: string;
                  created_at: string;
                  status: keyof typeof STATUS_CONFIG;
                  total: number;
                }) => {
                  const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                  const StatusIcon = statusConfig.icon;

                  return (
                    <tr key={order.id} className="hover:bg-bg-light/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-text-primary">
                          {order.order_number}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-text-primary font-medium">
                          {order.customer_name || 'Guest'}
                        </p>
                        <p className="text-xs text-text-tertiary">{order.customer_email}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary">
                        {format(new Date(order.created_at), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                          <StatusIcon size={12} />
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-text-primary">
                          ${(order.total / 100).toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-1 text-gold hover:underline text-sm"
                        >
                          View
                          <ArrowUpRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
