/** Vercel takes at most 4.5 MB in one request. */
export const MEDIA_LIMIT = 4_000_000;
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'video/mp4', 'video/webm'];

export interface MediaItem {
  id: string;
  folder: string;
  name: string;
  type: string;
  size: number;
  title: string;
  alt: string;
  caption: string;
  description: string;
  author: string;
  createdAt: string;
}
export const mediaUrl = ({ id, name }: Pick<MediaItem, 'id' | 'name'>) => `/media/${id}/${encodeURIComponent(name)}`;
