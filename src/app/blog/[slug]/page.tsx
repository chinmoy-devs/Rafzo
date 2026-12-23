import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Article } from '@/components/blog/Article';
import { postDay } from '@/components/blog/day';
import { paletteVars } from '@/components/home/palette';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { TextReveal } from '@/components/motion/TextReveal';
import { schemaText } from '@/lib/seo';
import { getPosts } from '@/lib/store';
import { toneAt } from '@/lib/tones';
import '@/components/blog/article.css';
import '@/components/blog/blog.css';

type Params = PageProps<'/blog/[slug]'>['params'];
const find = async (params: Params) => {
  const { slug } = await params;
  return (await getPosts()).find((post) => post.slug === slug);
};

// A page added in the admin, or renewed after a change, is finished before it is sent.
// Without this Next.js answers with an error, because the whole page depends on its address.
export const ensureStatic = 'navigation';

export async function generateStaticParams() {
  const posts = await getPosts();
  // Next.js needs one address to build the page with, also while the blog is empty. This one is not found
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: 'none' }];
}

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const post = await find(params);
  if (!post) return {};
  const { title, description, keywords, hidden } = post.seo;
  return {
    title: title || `${post.title} | Rafzo`,
    description: description || post.excerpt,
    ...(keywords && { keywords }),
    ...(hidden && { robots: { index: false } }),
    openGraph: { type: 'article', title: post.title, publishedTime: post.publishedAt, ...(post.cover && { images: [post.cover] }) },
  };
}

export default async function PostPage({ params }: PageProps<'/blog/[slug]'>) {
  const post = await find(params);
  if (!post) notFound();
  const schema = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, datePublished: post.publishedAt, author: { '@type': 'Person', name: post.author } };
  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col">
      <Header activeNav="blog" />
      <main className="flex-1 w-full overflow-x-clip">
        <article>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaText(JSON.stringify(schema)) }} />
          <header className="palette post-stage" style={paletteVars(toneAt(post.tone))}>
            <Link href="/blog" className="post-back">
              <ArrowLeft size={20} aria-hidden="true" />
              Blog
            </Link>
            <TextReveal as="h1" text={post.title} />
            <p>
              {post.author}, <time dateTime={post.publishedAt}>{postDay(post.publishedAt)}</time>
              {post.tag && `, ${post.tag}`}
            </p>
            {post.cover && (
              <div className="post-cover">
                <Image src={post.cover} alt="" fill priority sizes="(min-width: 1500px) 1440px, 100vw" className="object-cover" />
              </div>
            )}
          </header>
          <div className="post-body">
            <Article body={post.body} />
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
