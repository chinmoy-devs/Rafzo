import React from 'react';
import { notFound } from 'next/navigation';
import { DeskPage } from '@/components/admin/DeskPage';
import { PostEditor } from '@/components/admin/Posts';
import { getDeskPost } from '@/lib/desk/posts';

export const metadata = { title: 'Article' };

export default function EditPostPage({ params }: PageProps<'/admin/blog/[id]'>) {
  return (
    <DeskPage title="Article">
      {async (me) => {
        const { id } = await params;
        const post = await getDeskPost(id);
        if (!post) notFound();
        return <PostEditor key={id} id={id} post={post} author={me.name} />;
      }}
    </DeskPage>
  );
}
