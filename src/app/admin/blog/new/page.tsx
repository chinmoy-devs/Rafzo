import React from 'react';
import { DeskPage } from '@/components/admin/DeskPage';
import { PostEditor } from '@/components/admin/Posts';

export const metadata = { title: 'New article' };

export default function NewPostPage() {
  return <DeskPage title="New article">{async (me) => <PostEditor id={null} author={me.role === 'owner' ? 'Rafzo' : me.name} />}</DeskPage>;
}
