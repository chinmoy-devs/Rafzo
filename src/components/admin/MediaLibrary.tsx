'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Copy, Download, Film, Folder, FolderPlus, Upload } from 'lucide-react';
import { addFolder, deleteFolder, deleteMedia, openFolder, saveMedia } from '@/app/admin/mediaActions';
import type { Folder as FolderContent } from '@/app/admin/mediaActions';
import { CATALOG } from '@/lib/data/catalog';
import { Drawer, Head, Labeled, Problem, Remove, When, say, useAct } from './kit';
import { MEDIA_LIMIT, MEDIA_TYPES, MediaItem, mediaUrl } from './media';

export interface Picked {
  src: string;
  alt: string;
}

/** The pictures that came with the shop. They are files of the website, so they can be picked but not changed. */
const SHOP = 'Pictures of the shop';
const SHOP_PICTURES = [...new Map(CATALOG.map(({ image, name }) => [image, name]))];

const sizeText = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(Math.round(bytes / 1000), 1)} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);
const isVideo = (type: string) => type.startsWith('video/');

/** Large photos become smaller WebP files here in the browser, so the shop stays fast and the upload fits. */
async function shrink(file: File) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const picture = await createImageBitmap(file).catch(() => null);
  if (!picture) return file;
  const scale = Math.min(1, 2000 / Math.max(picture.width, picture.height));
  if (scale === 1 && file.size < 600_000) return file;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext('2d')?.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.86));
  return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' }) : file;
}

async function upload(file: File, folder: string): Promise<string> {
  const form = new FormData();
  const ready = await shrink(file);
  if (ready.size > MEDIA_LIMIT) return `${file.name} is larger than 4 MB.`;
  form.set('file', ready);
  form.set('folder', folder);
  try {
    const response = await fetch('/admin/media/upload', { method: 'POST', body: form });
    return response.ok ? '' : ((await response.json()).error ?? `${file.name} was not saved.`);
  } catch {
    return `${file.name} was not saved. Check your connection and try again.`;
  }
}

/** The library as a page of its own, or with `onPick` as the place to choose a file from. */
export function MediaLibrary({ onPick, only }: { onPick?: (file: Picked) => void; only?: 'image' | 'video' }) {
  const [folder, setFolder] = useState('');
  const [content, setContent] = useState<FolderContent>();
  const [shown, setShown] = useState<MediaItem>();
  const [progress, setProgress] = useState('');
  const [problems, setProblems] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const [naming, setNaming] = useState<string>();
  const { run, pending, error, setError } = useAct();
  const files = useRef<HTMLInputElement>(null);
  const place = useRef('');

  const load = useCallback(async (path: string) => {
    const next = await openFolder(path).catch((): FolderContent => ({ folders: [], files: [], error: 'The media library did not answer. Try again in a moment.' }));
    // Another folder may have been opened meanwhile
    if (place.current === path) setContent(next);
  }, []);
  useEffect(() => {
    let there = true;
    openFolder('').then((first) => there && place.current === '' && setContent(first), () => {});
    return () => {
      there = false;
    };
  }, []);

  const go = (path: string) => {
    place.current = path;
    setFolder(path);
    setContent(path === SHOP ? { folders: [], files: [] } : undefined);
    setProblems([]);
    setError('');
    setNaming(undefined);
    if (path !== SHOP) load(path);
  };

  const add = async (list: FileList | null) => {
    const chosen = [...(list ?? [])];
    if (!chosen.length || folder === SHOP) return;
    setProblems([]);
    const failed: string[] = [];
    for (const [i, file] of chosen.entries()) {
      setProgress(`Uploading ${i + 1} of ${chosen.length}...`);
      const problem = await upload(file, folder);
      if (problem) failed.push(problem);
    }
    setProgress('');
    setProblems(failed);
    if (failed.length < chosen.length) say(chosen.length - failed.length === 1 ? '1 file added' : `${chosen.length - failed.length} files added`);
    await load(folder);
  };

  const parts = folder ? folder.split('/') : [];
  const visible = content?.files.filter(({ type }) => !only || type.startsWith(only)) ?? [];
  const inShop = folder === SHOP;

  return (
    <div
      className={onPick ? 'desk-media' : 'desk-page desk-media'}
      data-over={over}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files') || inShop) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        add(e.dataTransfer.files);
      }}
    >
      {!onPick && <Head title="Media" />}
      <div className="desk-tools">
        <nav className="desk-crumbs" aria-label="Folder">
          <button type="button" onClick={() => go('')} aria-current={folder ? undefined : 'page'}>
            All files
          </button>
          {parts.map((part, i) => {
            const path = parts.slice(0, i + 1).join('/');
            return (
              <React.Fragment key={path}>
                <span aria-hidden="true">/</span>
                <button type="button" onClick={() => go(path)} aria-current={path === folder ? 'page' : undefined}>
                  {part}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
        {!inShop && (
          <div className="desk-row ml-auto">
            <button type="button" className="desk-quiet" onClick={() => setNaming('')}>
              <FolderPlus size={19} aria-hidden="true" />
              New folder
            </button>
            <button type="button" className="desk-button" disabled={Boolean(progress)} onClick={() => files.current?.click()}>
              <Upload size={19} aria-hidden="true" />
              {progress || 'Upload'}
            </button>
            <input
              ref={files}
              type="file"
              multiple
              hidden
              accept={MEDIA_TYPES.filter((type) => !only || type.startsWith(only)).join(',')}
              onChange={(e) => {
                add(e.target.files).then(() => {
                  if (files.current) files.current.value = '';
                });
              }}
            />
          </div>
        )}
      </div>

      {naming !== undefined && (
        <form
          className="desk-row mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            run(
              () => addFolder(folder, naming),
              () => {
                setNaming(undefined);
                load(folder);
              }
            );
          }}
        >
          <input className="desk-input" aria-label="Name of the folder" placeholder="Name of the folder" autoFocus required maxLength={60} value={naming} onChange={(e) => setNaming(e.target.value)} />
          <button type="submit" className="desk-button" disabled={pending}>
            Add
          </button>
          <button type="button" className="desk-quiet" onClick={() => setNaming(undefined)}>
            Cancel
          </button>
        </form>
      )}
      <Problem>{[error, content?.error, ...problems].filter(Boolean).join(' ')}</Problem>

      {!content ? (
        <div className="desk-wait" />
      ) : (
        <ul className="desk-files">
          {!folder && only !== 'video' && (
            <li>
              <button type="button" className="desk-folder" onClick={() => go(SHOP)}>
                <Folder size={38} strokeWidth={1.5} aria-hidden="true" />
                {SHOP}
              </button>
            </li>
          )}
          {content.folders.map((path) => (
            <li key={path}>
              <button type="button" className="desk-folder" onClick={() => go(path)}>
                <Folder size={38} strokeWidth={1.5} aria-hidden="true" />
                {path.split('/').pop()}
              </button>
            </li>
          ))}
          {inShop &&
            SHOP_PICTURES.map(([src, name]) => (
              <li key={src}>
                <button type="button" className="desk-file" disabled={!onPick} onClick={() => onPick?.({ src, alt: name })}>
                  <span>
                    <Image src={src} alt="" fill sizes="200px" className="object-contain" />
                  </span>
                  {name}
                </button>
              </li>
            ))}
          {visible.map((file) => (
            <li key={file.id}>
              <button type="button" className="desk-file" onClick={() => (onPick ? onPick({ src: mediaUrl(file), alt: file.alt }) : setShown(file))}>
                <span>
                  {isVideo(file.type) ? <Film size={44} strokeWidth={1.4} aria-hidden="true" /> : <Image src={mediaUrl(file)} alt={file.alt} fill sizes="200px" className="object-contain" />}
                </span>
                {file.title || file.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {content && !content.error && !inShop && visible.length === 0 && (
        <p className="desk-empty">
          {folder ? 'This folder is empty. ' : 'No files of your own yet. '}Drop {only === 'video' ? 'videos' : 'pictures'} here or press Upload.
        </p>
      )}
      {folder && !inShop && content && !content.folders.length && !content.files.length && (
        <Remove
          label="Delete folder"
          question="Delete this empty folder?"
          pending={pending}
          onRemove={() => run(() => deleteFolder(folder), () => go(parts.slice(0, -1).join('/')))}
        />
      )}

      {shown && (
        <FileDrawer
          key={shown.id}
          file={shown}
          onClose={() => setShown(undefined)}
          onChanged={() => {
            setShown(undefined);
            load(folder);
          }}
        />
      )}
    </div>
  );
}

function FileDrawer({ file, onClose, onChanged }: { file: MediaItem; onClose: () => void; onChanged: () => void }) {
  const { run, pending, error } = useAct();
  const [values, setValues] = useState({ title: file.title, alt: file.alt, caption: file.caption, description: file.description });
  const address = mediaUrl(file);
  const field = (name: keyof typeof values) => ({ value: values[name], onChange: (e: { target: { value: string } }) => setValues({ ...values, [name]: e.target.value }) });

  return (
    <Drawer title={file.name} onClose={onClose}>
      <div className="desk-view">
        {isVideo(file.type) ? <video src={address} controls playsInline /> : <Image src={address} alt={file.alt} fill sizes="600px" className="object-contain" />}
      </div>
      <dl className="desk-facts">
        <div>
          <dt>Type</dt>
          <dd>{file.type}</dd>
        </div>
        <div>
          <dt>Size</dt>
          <dd>{sizeText(file.size)}</dd>
        </div>
        <div>
          <dt>Added by</dt>
          <dd>{file.author}</dd>
        </div>
        <div>
          <dt>Added on</dt>
          <dd>
            <When value={file.createdAt} />
          </dd>
        </div>
        <div className="desk-facts-wide">
          <dt>Folder</dt>
          <dd>{file.folder || 'All files'}</dd>
        </div>
      </dl>
      <div className="desk-row mt-6">
        <button
          type="button"
          className="desk-quiet"
          onClick={() =>
            navigator.clipboard.writeText(new URL(address, window.location.href).href).then(
              () => say('Link copied'),
              () => say('The browser did not allow copying')
            )
          }
        >
          <Copy size={19} aria-hidden="true" />
          Copy link
        </button>
        <a href={address} download={file.name} className="desk-quiet">
          <Download size={19} aria-hidden="true" />
          Download
        </a>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(
            () => saveMedia(file.id, values),
            () => {
              onChanged();
              say('Saved');
            }
          );
        }}
      >
        <div className="desk-fields mt-8">
          <Labeled label="Title">
            <input {...field('title')} maxLength={200} />
          </Labeled>
          <Labeled label="Description for people who cannot see it" hint="Screen readers and search engines read this.">
            <input {...field('alt')} maxLength={300} />
          </Labeled>
          <Labeled label="Caption">
            <input {...field('caption')} maxLength={300} />
          </Labeled>
          <Labeled label="Notes">
            <textarea {...field('description')} rows={3} maxLength={2000} />
          </Labeled>
        </div>
        <Problem>{error}</Problem>
        <button type="submit" className="desk-button mt-7" disabled={pending}>
          {pending ? 'Saving...' : 'Save'}
        </button>
      </form>
      <div className="desk-end">
        <Remove
          question="Delete this file for good?"
          pending={pending}
          onRemove={() =>
            run(
              () => deleteMedia(file.id),
              () => {
                onChanged();
                say('Deleted');
              }
            )
          }
        />
      </div>
    </Drawer>
  );
}

/** A field that opens the library. */
export function PickButton({ label, only = 'image', onPick }: { label: string; only?: 'image' | 'video'; onPick: (file: Picked) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="desk-quiet" onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <Drawer wide title={only === 'video' ? 'Pick a video' : 'Pick a picture'} onClose={() => setOpen(false)}>
          <MediaLibrary
            only={only}
            onPick={(file) => {
              onPick(file);
              setOpen(false);
            }}
          />
        </Drawer>
      )}
    </>
  );
}
