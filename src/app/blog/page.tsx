'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import SectionHeading from '@/components/SectionHeading';
import { BLOG_POSTS } from '@/lib/constants';

export default function BlogPage() {
  const featured = BLOG_POSTS[0];
  const rest = BLOG_POSTS.slice(1);

  return (
    <>
      {/* Hero */}
      <section className="bg-bg pt-40 pb-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <ScrollReveal>
            <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-5">
              Stories & Insights
            </p>
            <h1 className="font-serif text-5xl md:text-7xl text-text-primary mb-4">
              The <span className="italic text-gold">Blog</span>
            </h1>
            <p className="text-text-secondary text-base max-w-md mx-auto leading-relaxed">
              Tips, guides, and behind-the-scenes stories from our photography
              journey.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Featured Post */}
      <section className="bg-bg-white py-24 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <SectionHeading
              subtitle="Latest"
              title="Featured Story"
            />
          </ScrollReveal>

          <ScrollReveal>
            <Link href={`/blog/${featured.slug}`} className="group block">
              <div className="card overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  {/* Image side */}
                  <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[440px] overflow-hidden">
                    <Image
                      src={featured.image}
                      alt={featured.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105 rounded-l-xl"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                  </div>

                  {/* Content side */}
                  <div className="p-10 flex flex-col justify-center">
                    {/* Category */}
                    <span className="text-gold text-[11px] tracking-[0.15em] uppercase font-medium mb-4">
                      {featured.category}
                    </span>

                    <h2 className="font-serif text-2xl md:text-3xl text-text-primary mb-4 group-hover:text-gold transition-colors duration-300">
                      {featured.title}
                    </h2>

                    <p className="text-text-secondary leading-relaxed mb-6 text-sm md:text-base line-clamp-3">
                      {featured.excerpt}
                    </p>

                    {/* Meta row */}
                    <div className="flex items-center gap-5 mb-6">
                      <span className="flex items-center gap-1.5 text-text-tertiary text-xs">
                        <Calendar size={12} />
                        {new Date(featured.date).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="flex items-center gap-1.5 text-text-tertiary text-xs">
                        <Clock size={12} />
                        {featured.readTime}
                      </span>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-8">
                      {featured.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-full bg-bg-light text-text-tertiary text-[11px] tracking-wider uppercase"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* CTA */}
                    <div>
                      <span className="btn-primary inline-flex items-center gap-2 text-sm">
                        Read Article
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* All Posts Grid */}
      <section className="bg-bg py-16 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <SectionHeading
              subtitle="All Articles"
              title="More Stories"
              description="Browse our full collection of tips, guides, and photography insights."
            />
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map((post, i) => (
              <ScrollReveal key={post.slug} delay={i * 0.1}>
                <Link href={`/blog/${post.slug}`} className="group block h-full">
                  <div className="card overflow-hidden h-full flex flex-col">
                    {/* Card image */}
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105 rounded-t-xl"
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>

                    {/* Card body */}
                    <div className="p-6 flex flex-col flex-1">
                      {/* Category */}
                      <span className="text-gold text-[11px] tracking-[0.15em] uppercase font-medium mb-3">
                        {post.category}
                      </span>

                      {/* Title */}
                      <h3 className="font-serif text-lg font-medium text-text-primary mb-3 tracking-tight group-hover:text-gold transition-colors duration-300 line-clamp-2">
                        {post.title}
                      </h3>

                      {/* Excerpt */}
                      <p className="text-text-secondary text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
                        {post.excerpt}
                      </p>

                      {/* Meta */}
                      <div className="flex items-center gap-4 mb-4">
                        <span className="flex items-center gap-1.5 text-text-tertiary text-[11px]">
                          <Calendar size={11} />
                          {new Date(post.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-border" />
                        <span className="flex items-center gap-1.5 text-text-tertiary text-[11px]">
                          <Clock size={11} />
                          {post.readTime}
                        </span>
                      </div>

                      {/* Read more link */}
                      <div className="flex items-center gap-2 text-gold text-xs tracking-[0.1em] uppercase font-medium mt-auto">
                        <span>Read More</span>
                        <ArrowRight
                          size={12}
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="bg-bg-light py-24 px-6">
        <ScrollReveal>
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-5">
              Stay Updated
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary mb-4">
              Never Miss a <span className="italic text-gold">Story</span>
            </h2>
            <p className="text-text-secondary max-w-lg mx-auto mb-10 text-sm leading-relaxed">
              Follow along for the latest photography tips, behind-the-scenes
              stories, and inspiration delivered straight to your feed.
            </p>
            <Link
              href="/contact"
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              Get in Touch
              <ArrowRight size={16} />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
