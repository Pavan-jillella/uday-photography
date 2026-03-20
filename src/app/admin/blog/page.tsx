import Link from 'next/link';
import {
  Plus,
  FileText,
  Calendar,
  Tag,
  Pencil,
  Clock,
} from 'lucide-react';
import { getBlogPosts } from '@/lib/db';
import DeletePostButton from './DeletePostButton';

interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  date: string;
  category: string;
  tags: string[];
  readTime: string;
  content: string;
  status: string;
}

export default async function AdminBlogPage() {
  const posts = (await getBlogPosts(false)) as BlogPost[];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl text-text-primary mb-1">
            Blog Posts
          </h1>
          <p className="text-text-tertiary text-sm">
            Manage your articles, drafts, and published stories.
          </p>
        </div>
        <Link
          href="/admin/blog?new=true"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-text-primary text-white text-sm font-medium hover:bg-gold transition-colors duration-300 self-start sm:self-auto"
        >
          <Plus size={15} />
          New Post
        </Link>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        <div className="bg-white rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center">
            <FileText size={16} className="text-purple-600" />
          </div>
          <div>
            <p className="font-serif text-xl text-text-primary leading-none mb-0.5">
              {posts.length}
            </p>
            <p className="text-text-tertiary text-[11px] tracking-wide uppercase">
              Total
            </p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
            <FileText size={16} className="text-emerald-600" />
          </div>
          <div>
            <p className="font-serif text-xl text-text-primary leading-none mb-0.5">
              {posts.filter((p) => p.status === 'published').length}
            </p>
            <p className="text-text-tertiary text-[11px] tracking-wide uppercase">
              Published
            </p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border p-4 flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
            <FileText size={16} className="text-amber-600" />
          </div>
          <div>
            <p className="font-serif text-xl text-text-primary leading-none mb-0.5">
              {posts.filter((p) => p.status === 'draft').length}
            </p>
            <p className="text-text-tertiary text-[11px] tracking-wide uppercase">
              Drafts
            </p>
          </div>
        </div>
      </div>

      {/* Posts List */}
      {posts.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-bg-light flex items-center justify-center mx-auto mb-4">
            <FileText size={24} className="text-text-tertiary" />
          </div>
          <h3 className="font-serif text-xl text-text-primary mb-2">
            No posts yet
          </h3>
          <p className="text-text-tertiary text-sm mb-6 max-w-sm mx-auto">
            Start sharing your photography stories, tips, and insights with your
            audience.
          </p>
          <Link
            href="/admin/blog?new=true"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-text-primary text-white text-sm font-medium hover:bg-gold transition-colors duration-300"
          >
            <Plus size={15} />
            Create Your First Post
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post.slug}
              className="bg-white rounded-xl border border-border p-5 hover:shadow-md hover:border-transparent transition-all duration-300 group"
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Main info */}
                <div className="flex-1 min-w-0">
                  {/* Title row */}
                  <div className="flex items-start gap-3 mb-2">
                    <h3 className="font-serif text-lg text-text-primary tracking-tight truncate">
                      {post.title}
                    </h3>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase shrink-0 ${
                        post.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {post.status || 'published'}
                    </span>
                  </div>

                  {/* Excerpt */}
                  <p className="text-text-secondary text-sm leading-relaxed line-clamp-1 mb-3">
                    {post.excerpt}
                  </p>

                  {/* Meta row */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    {/* Category */}
                    <span className="flex items-center gap-1.5 text-gold text-[11px] tracking-[0.1em] uppercase font-medium">
                      <Tag size={11} />
                      {post.category}
                    </span>

                    {/* Date */}
                    <span className="flex items-center gap-1.5 text-text-tertiary text-[11px]">
                      <Calendar size={11} />
                      {new Date(post.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>

                    {/* Read time */}
                    {post.readTime && (
                      <span className="flex items-center gap-1.5 text-text-tertiary text-[11px]">
                        <Clock size={11} />
                        {post.readTime}
                      </span>
                    )}

                    {/* Tags */}
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        {post.tags.map((tag: string) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full bg-bg-light text-text-tertiary text-[10px] tracking-wider uppercase"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
                  <Link
                    href={`/admin/blog?edit=${post.slug}`}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-text-secondary bg-bg-light hover:bg-gold-bg hover:text-gold transition-colors duration-200"
                  >
                    <Pencil size={13} />
                    Edit
                  </Link>
                  <DeletePostButton slug={post.slug} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
