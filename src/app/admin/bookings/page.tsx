import { getBookings } from '@/lib/db';
import { updateBookingStatus } from '@/lib/actions';
import { StatusBadge, StatusSelect } from './StatusSelect';

export default async function AdminBookingsPage() {
  const bookings = await getBookings();

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-text-primary mb-1">
          Bookings
        </h1>
        <p className="text-text-tertiary text-sm">
          Manage client bookings and update their status.
        </p>
      </div>

      {/* Bookings Table */}
      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <p className="text-text-tertiary text-sm">No bookings yet.</p>
          <p className="text-text-tertiary/60 text-xs mt-1">
            Bookings will appear here once clients submit requests.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-light/50">
                  <th className="text-left px-5 py-3.5 text-[11px] font-medium tracking-wider uppercase text-text-tertiary">
                    Name
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-medium tracking-wider uppercase text-text-tertiary">
                    Email
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-medium tracking-wider uppercase text-text-tertiary">
                    Service
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-medium tracking-wider uppercase text-text-tertiary">
                    Package
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-medium tracking-wider uppercase text-text-tertiary">
                    Date
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-medium tracking-wider uppercase text-text-tertiary">
                    Status
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-medium tracking-wider uppercase text-text-tertiary">
                    Created
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-medium tracking-wider uppercase text-text-tertiary">
                    Update
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking: {
                  id: string;
                  name: string;
                  email: string;
                  service: string;
                  package_name: string;
                  date: string;
                  status: string;
                  created_at: string;
                }) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-bg-light/30 transition-colors duration-150"
                  >
                    <td className="px-5 py-4 text-text-primary font-medium whitespace-nowrap">
                      {booking.name}
                    </td>
                    <td className="px-5 py-4 text-text-secondary whitespace-nowrap">
                      {booking.email}
                    </td>
                    <td className="px-5 py-4 text-text-secondary whitespace-nowrap capitalize">
                      {booking.service?.replace(/-/g, ' ') || '\u2014'}
                    </td>
                    <td className="px-5 py-4 text-text-secondary whitespace-nowrap">
                      {booking.package_name || '\u2014'}
                    </td>
                    <td className="px-5 py-4 text-text-secondary whitespace-nowrap">
                      {booking.date
                        ? new Date(booking.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : '\u2014'}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-5 py-4 text-text-tertiary whitespace-nowrap text-xs">
                      {new Date(booking.created_at).toLocaleDateString(
                        'en-US',
                        {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        }
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <StatusSelect
                        bookingId={booking.id}
                        currentStatus={booking.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
