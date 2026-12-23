'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useTransform } from 'framer-motion';
import { paletteVars } from '@/components/home/palette';
import { ease, seg } from '@/lib/film/math';
import { useStageProgress } from '@/lib/motion/hooks';
import { toneAt } from '@/lib/tones';
import type { PostCard } from '@/lib/store';
import { postDay } from './day';

/** An article on the blog page. It swings up from below, and its picture drifts while it passes. */
export function BlogCard({ post, index }: { post: PostCard; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const progress = useStageProgress(ref, ['start end', 'end start'], 0.5);
  const left = useTransform(progress, (p) => (index ? 1 - seg(p, 0, 0.32, ease.out) : 0));
  const y = useTransform(left, (v) => v * 160);
  const rotate = useTransform(left, (v) => v * (index % 2 ? 7 : -7));
  const drift = useTransform(progress, (p) => `${(p - 0.5) * 14}%`);

  return (
    <li ref={ref} className="blog-item">
      <motion.div style={{ y, rotate }} className="h-full origin-bottom">
        <Link href={`/blog/${post.slug}`} className="palette blog-card" style={paletteVars(toneAt(post.tone))}>
          {post.cover && (
            <span className="blog-card-picture">
              <motion.span style={{ y: drift }}>
                <Image src={post.cover} alt="" fill priority={index === 0} sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
              </motion.span>
            </span>
          )}
          <span className="blog-card-text">
            <h2>{post.title}</h2>
            {post.excerpt && <p>{post.excerpt}</p>}
            <small>
              {postDay(post.publishedAt)}
              {post.tag && `, ${post.tag}`}
            </small>
          </span>
        </Link>
      </motion.div>
    </li>
  );
}
