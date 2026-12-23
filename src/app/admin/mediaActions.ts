'use server';

import type { MediaItem } from '@/components/admin/media';
import { getMember } from '@/lib/admin';
import { query } from '@/lib/db';
import { Answer, Problem, act, log, text } from '@/lib/desk/act';

export interface Folder {
  folders: string[];
  files: MediaItem[];
  error?: string;
}

/** What is inside a folder. '' is the top. */
export async function openFolder(folder: string): Promise<Folder> {
  try {
    if (!(await getMember())) return { folders: [], files: [], error: 'You are logged out. Reload the page and log in again.' };
    const path = text(folder, 400);
    const [folders, files] = await Promise.all([
      query<{ path: string }>(`select path from media_folders where path like $1 and path not like $2 order by path`, [`${escaped(path)}%`, `${escaped(path)}%/%`]),
      query<Omit<MediaItem, 'createdAt'> & { createdAt: Date }>(
        `select id::text, folder, name, type, size, title, alt, caption, description, author, created_at as "createdAt"
         from media where folder = $1 order by created_at desc limit 500`,
        [path]
      ),
    ]);
    return {
      folders: folders.rows.map((row) => row.path),
      files: files.rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
    };
  } catch (error) {
    console.error('Media folder was not read:', error);
    return { folders: [], files: [], error: 'The media library did not answer. Try again in a moment.' };
  }
}
/** The start of everything inside a folder, with the signs that LIKE would read as wildcards made harmless. */
const escaped = (path: string) => (path ? `${path.replace(/[\\%_]/g, '\\$&')}/` : '');

export async function addFolder(inside: string, name: string): Promise<Answer> {
  return act(async () => {
    const parent = text(inside, 300);
    const clean = text(name, 60).replace(/[^\p{L}\p{N} _-]+/gu, '').trim();
    if (!clean) throw new Problem('Give the folder a name with letters or numbers.');
    if (parent && !(await query('select 1 from media_folders where path = $1', [parent])).rowCount) throw new Problem('The folder around it does not exist any more.');
    await query('insert into media_folders (path) values ($1)', [parent ? `${parent}/${clean}` : clean]);
  });
}

export async function deleteFolder(path: string): Promise<Answer> {
  return act(async () => {
    const folder = text(path, 400);
    const { rowCount } = await query(
      `delete from media_folders f where path = $1
         and not exists (select 1 from media where folder = $1) and not exists (select 1 from media_folders where path like $2)`,
      [folder, `${escaped(folder)}%`]
    );
    if (!rowCount) throw new Problem('This folder is not empty.');
  });
}

export async function saveMedia(id: string, values: Record<string, string>): Promise<Answer> {
  return act(async () => {
    await query('update media set title = $2, alt = $3, caption = $4, description = $5 where id = $1', [
      id, text(values?.title, 200), text(values?.alt, 300), text(values?.caption, 300), text(values?.description, 2000),
    ]);
  });
}

/** Deletes a file, unless a page still shows it. */
export async function deleteMedia(id: string): Promise<Answer> {
  return act(async (me) => {
    const address = `/media/${text(id, 40)}/`;
    const { rows } = await query<{ used: string }>(
      `select 'the product ' || name as used from catalog where strpos(details::text, $1) > 0
       union all select 'the article ' || title from posts where strpos(cover || body, $1) > 0 limit 1`,
      [address]
    );
    if (rows.length) throw new Problem(`This file is used by ${rows[0].used}. Take it out there first.`);
    const gone = await query<{ name: string }>('delete from media where id = $1 returning name', [id]);
    if (gone.rows.length) await log(me, 'media', '', `Deleted the file ${gone.rows[0].name}`);
  });
}
