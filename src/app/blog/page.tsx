import React from 'react';
import type { Metadata } from 'next';
import { BlogCard } from '@/components/blog/BlogCard';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { TextReveal } from '@/components/motion/TextReveal';
import { getPosts } from '@/lib/store';
import '@/components/blog/blog.css';

export const metadata: Metadata = {
  title: 'Blog | Rafzo',
  description: 'News, tips and stories from Rafzo.',
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col">
      <Header activeNav="blog" />
      <main className="flex-1 w-full overflow-x-clip">
        <div className="blog">
          <TextReveal as="h1" text="Blog" className="blog-title" />
          {posts.length === 0 ? (
            <p className="mt-10 text-[22px]">The first article is on its way.</p>
          ) : (
            <ul className="blog-list">
              {posts.map(({ slug, title, excerpt, cover, tag, author, tone, publishedAt }, i) => (
                <BlogCard key={slug} post={{ slug, title, excerpt, cover, tag, author, tone, publishedAt }} index={i} />
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
