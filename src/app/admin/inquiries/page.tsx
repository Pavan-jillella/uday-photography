import { getInquiries } from '@/lib/db';
import { Mail, Calendar, MessageSquare } from 'lucide-react';
import StatusToggle from './StatusToggle';

export default async function InquiriesPage() {
  const inquiries = await getInquiries();

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-text-primary mb-1">
          Inquiries
        </h1>
        <p className="text-text-tertiary text-sm">
          Contact form submissions from your website visitors.
        </p>
      </div>

      {/* Empty state */}
      {inquiries.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <MessageSquare
            size={40}
            className="mx-auto text-text-tertiary mb-4 opacity-40"
          />
          <p className="text-text-secondary font-medium mb-1">
            No inquiries yet
          </p>
          <p className="text-text-tertiary text-sm">
            When visitors submit your contact form, their messages will appear
            here.
          </p>
        </div>
      ) : (
        /* Inquiry cards */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {inquiries.map(
            (inquiry: {
              id: string;
              name: string;
              email: string;
              subject: string;
              message: string;
              status: string;
              created_at: string;
            }) => (
              <div
                key={inquiry.id}
                className="bg-white rounded-xl border border-border p-5 hover:shadow-md hover:border-transparent transition-all duration-300"
              >
                {/* Top row: name + status badge */}
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1 mr-3">
                    <h3 className="font-medium text-text-primary text-sm truncate">
                      {inquiry.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Mail
                        size={12}
                        className="text-text-tertiary shrink-0"
                      />
                      <a
                        href={`mailto:${inquiry.email}`}
                        className="text-text-tertiary text-xs hover:text-gold transition-colors truncate"
                      >
                        {inquiry.email}
                      </a>
                    </div>
                  </div>
                  <StatusToggle
                    inquiryId={inquiry.id}
                    currentStatus={inquiry.status || 'new'}
                  />
                </div>

                {/* Subject */}
                {inquiry.subject && (
                  <p className="text-text-primary text-sm font-medium mb-2">
                    {inquiry.subject}
                  </p>
                )}

                {/* Message (truncated to 3 lines) */}
                <p className="text-text-secondary text-sm leading-relaxed line-clamp-3 mb-4">
                  {inquiry.message}
                </p>

                {/* Footer: date */}
                <div className="flex items-center gap-1.5 pt-3 border-t border-border">
                  <Calendar size={12} className="text-text-tertiary" />
                  <time className="text-text-tertiary text-xs">
                    {new Date(inquiry.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
