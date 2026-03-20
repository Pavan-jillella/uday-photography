import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { logout } from '@/lib/actions';
import {
  LayoutDashboard,
  Camera,
  DollarSign,
  Image as ImageIcon,
  FileText,
  CalendarCheck,
  MessageSquare,
  Star,
  Settings,
  LogOut,
  ArrowLeft,
  FolderOpen,
  Package,
  BarChart3,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Galleries', href: '/admin/galleries', icon: FolderOpen },
  { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
  { label: 'Orders', href: '/admin/orders', icon: Package },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Services', href: '/admin/services', icon: Camera },
  { label: 'Packages', href: '/admin/packages', icon: DollarSign },
  { label: 'Portfolio', href: '/admin/portfolio', icon: ImageIcon },
  { label: 'Blog', href: '/admin/blog', icon: FileText },
  { label: 'Inquiries', href: '/admin/inquiries', icon: MessageSquare },
  { label: 'Testimonials', href: '/admin/testimonials', icon: Star },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login?redirect=/admin');
  }

  return (
    <div className="min-h-screen bg-bg-light">
      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 h-14 bg-white/80 backdrop-blur-xl border-b border-border flex items-center px-6">
        <div className="flex items-center gap-4 flex-1">
          <Link
            href="/"
            className="flex items-center gap-2 text-text-tertiary hover:text-gold transition-colors text-sm"
          >
            <ArrowLeft size={14} />
            Site
          </Link>
          <span className="text-border">|</span>
          <span className="font-serif text-lg text-text-primary tracking-tight">
            UDAY <span className="text-gold italic">Admin</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-text-tertiary text-xs hidden sm:block">
            {user.email}
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="flex items-center gap-1.5 text-text-tertiary hover:text-text-primary text-xs transition-colors"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </form>
        </div>
      </header>

      <div className="flex pt-14">
        {/* Sidebar */}
        <aside className="fixed left-0 top-14 bottom-0 w-56 bg-white border-r border-border overflow-y-auto hidden lg:block">
          <nav className="p-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-light rounded-lg transition-all duration-200"
              >
                <item.icon size={16} className="text-text-tertiary" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Mobile nav */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-xl border-t border-border">
          <nav className="flex overflow-x-auto gap-1 p-2 px-4">
            {NAV_ITEMS.slice(0, 7).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-1 px-3 py-1.5 text-text-tertiary hover:text-gold transition-colors min-w-[60px]"
              >
                <item.icon size={16} />
                <span className="text-[10px]">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <main className="flex-1 lg:ml-56 min-h-[calc(100vh-56px)] p-6 pb-24 lg:pb-6">
          {children}
        </main>
      </div>
    </div>
  );
}
