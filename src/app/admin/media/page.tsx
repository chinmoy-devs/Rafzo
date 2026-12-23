import React from 'react';
import { DeskPage } from '@/components/admin/DeskPage';
import { MediaLibrary } from '@/components/admin/MediaLibrary';

export const metadata = { title: 'Media' };

export default function MediaPage() {
  return <DeskPage title="Media">{async () => <MediaLibrary />}</DeskPage>;
}
