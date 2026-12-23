import React from 'react';
import { DeskPage } from '@/components/admin/DeskPage';
import { Posts } from '@/components/admin/Posts';
import { PAGE_SIZE } from '@/lib/desk/collections';
import { pageOf, param } from '@/lib/desk/params';
import { POST_FILTERS, listPosts } from '@/lib/desk/posts';

export const metadata = { title: 'Blog' };

export default function PostsPage({ searchParams }: PageProps<'/admin/blog'>) {
  return (
    <DeskPage title="Blog">
      {async () => {
        const params = await searchParams;
        const search = param(params, 'q');
        const show = param(params, 'show');
        const page = pageOf(params);
        return <Posts {...await listPosts(search, show, page)} shows={POST_FILTERS} page={page} size={PAGE_SIZE} filtered={Boolean(search || show)} />;
      }}
    </DeskPage>
  );
}
