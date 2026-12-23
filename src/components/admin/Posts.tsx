'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bold, ExternalLink, Heading2, Heading3, Italic, Link2, List, ListOrdered, Plus, Quote } from 'lucide-react';
import { deletePost, savePost } from '@/app/admin/postActions';
import { Article } from '@/components/blog/Article';
import { paletteVars, vars } from '@/components/home/palette';
import type { DeskPost } from '@/lib/desk/posts';
import { SHOP_ZONE } from '@/lib/shopTime';
import { TONES, toneAt } from '@/lib/tones';
import '@/components/blog/article.css';
import type { PostDraft } from './drafts';
import { Head, Labeled, Pager, Problem, Remove, Switch, Tools, When, askBeforeLeaving, say, useAct, useUnsaved } from './kit';
import { PickButton } from './MediaLibrary';

const STATUS = { live: 'Published', planned: 'Planned for', draft: 'Draft from' };

export function Posts({ posts, total, shows, page, size, filtered }: { posts: DeskPost[]; total: number; shows: Record<string, string>; page: number; size: number; filtered: boolean }) {
  return (
    <div className="desk-page">
      <Head title="Blog" count={String(total)}>
        <Link href="/admin/blog/new" className="desk-button">
          <Plus size={20} aria-hidden="true" />
          Write an article
        </Link>
      </Head>
      <Tools placeholder="Search articles" choices={[{ name: 'show', label: 'All articles', options: Object.entries(shows) }]} />
      {posts.length === 0 && <p className="desk-empty">{filtered ? 'No articles fit these filters.' : 'No articles yet. The blog shows up in the menu of the shop with the first one you publish.'}</p>}
      <ul className="desk-posts">
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/blog/${post.id}`}>
              <span className="palette desk-post-cover" style={paletteVars(toneAt(post.tone))}>
                {post.cover && <Image src={post.cover} alt="" fill sizes="200px" className="object-cover" />}
              </span>
              <span>
                <b>{post.title}</b>
                <small>
                  {STATUS[post.status]} <When value={post.day} />
                  {post.tag && `, ${post.tag}`}, by {post.author}
                </small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Pager page={page} total={total} size={size} />
    </div>
  );
}

const NEW: PostDraft = {
  slug: '', title: '', excerpt: '', cover: '', body: '', tag: '', author: '', tone: 0, publishAt: '', seo: { title: '', description: '', keywords: '', hidden: false },
};

/** Now, as a clock in the shop shows it. */
const shopNow = () => new Intl.DateTimeFormat('sv-SE', { timeZone: SHOP_ZONE, dateStyle: 'short', timeStyle: 'short' }).format(new Date()).replace(' ', 'T');

const MARKS = [
  { label: 'Bold', icon: Bold, before: '**', after: '**' },
  { label: 'Italic', icon: Italic, before: '*', after: '*' },
  { label: 'Link', icon: Link2, before: '[', after: '](/shop)' },
  { label: 'Heading', icon: Heading2, line: '## ' },
  { label: 'Small heading', icon: Heading3, line: '### ' },
  { label: 'List', icon: List, line: '- ' },
  { label: 'Numbered list', icon: ListOrdered, line: '1. ' },
  { label: 'Quote', icon: Quote, line: '> ' },
];

export function PostEditor({ id, post, author }: { id: string | null; post?: PostDraft; author: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState<PostDraft>(() => post ?? { ...NEW, author });
  const [saved, setSaved] = useState(draft);
  const [reading, setReading] = useState(false);
  const { run, pending, error } = useAct();
  const area = useRef<HTMLTextAreaElement>(null);
  const dirty = draft !== saved;
  useUnsaved(dirty);

  const set = (change: Partial<PostDraft>) => setDraft((now) => ({ ...now, ...change }));
  const setSeo = (change: Partial<PostDraft['seo']>) => setDraft((now) => ({ ...now, seo: { ...now.seo, ...change } }));
  const field = (name: 'slug' | 'title' | 'excerpt' | 'body' | 'tag' | 'author' | 'publishAt') => ({
    value: draft[name],
    onChange: (e: { target: { value: string } }) => set({ [name]: e.target.value }),
  });

  /** Puts marks around the selected text, or a sign in front of the selected lines. */
  const mark = ({ before = '', after = '', line }: { before?: string; after?: string; line?: string }) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: from, selectionEnd: to, value } = el;
    let start = from;
    let text = value.slice(from, to);
    if (line) {
      start = value.lastIndexOf('\n', from - 1) + 1;
      text = value.slice(start, to).split('\n').map((row) => line + row).join('\n');
    } else text = before + text + after;
    set({ body: value.slice(0, start) + text + value.slice(to) });
    requestAnimationFrame(() => {
      el.focus();
      const end = start + text.length;
      if (line || to > from) el.setSelectionRange(end, end);
      else el.setSelectionRange(start + before.length, start + before.length);
    });
  };

  const save = (change: Partial<PostDraft> = {}) => {
    const next = Object.keys(change).length ? { ...draft, ...change } : draft;
    run(
      () => savePost(id, next),
      (answer) => {
        setDraft(next);
        setSaved(next);
        say(change.publishAt ? 'Published' : change.publishAt === '' ? 'Taken off the blog' : 'Saved');
        if (id === null) router.replace(`/admin/blog/${answer.id}`);
      }
    );
  };

  return (
    <form
      className="desk-page desk-editor"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <Link href="/admin/blog" className="desk-back" onNavigate={askBeforeLeaving}>
        <ArrowLeft size={20} aria-hidden="true" />
        Blog
      </Link>
      <textarea
        className="desk-title desk-title-field"
        aria-label="Title"
        placeholder="Title"
        rows={1}
        required
        maxLength={160}
        {...field('title')}
        // The title is one line of text, however many rows it takes
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
      />

      <div className="desk-columns">
        <div>
          <div className="desk-writing">
            <div className="desk-marks" role="toolbar" aria-label="Format">
              {!reading && (
                <>
                  {MARKS.map(({ label, icon: Icon, ...signs }) => (
                    <button key={label} type="button" className="desk-icon" aria-label={label} title={label} onClick={() => mark(signs)}>
                      <Icon size={20} aria-hidden="true" />
                    </button>
                  ))}
                  <PickButton label="Picture" onPick={({ src, alt }) => mark({ before: `\n\n![${alt.replace(/[[\]]/g, '')}](${src})\n\n` })} />
                </>
              )}
              <button type="button" className="desk-text-button ml-auto" aria-pressed={reading} onClick={() => setReading(!reading)}>
                {reading ? 'Write' : 'Read it'}
              </button>
            </div>
            {reading ? (
              <Article body={draft.body || 'Nothing written yet.'} />
            ) : (
              <textarea ref={area} aria-label="Article" placeholder="Write the article here." maxLength={100_000} {...field('body')} />
            )}
          </div>
        </div>

        <aside className="desk-settings">
          <Labeled label="Published on" hint="Time of the shop. A day in the future: it comes online by itself, within the hour. Empty: draft.">
            <input type="datetime-local" {...field('publishAt')} />
          </Labeled>
          <div>
            <p className="desk-label">Picture</p>
            <div className="palette desk-post-cover desk-post-cover-large" style={paletteVars(toneAt(draft.tone))}>
              {draft.cover && <Image src={draft.cover} alt="" fill sizes="400px" className="object-cover" />}
            </div>
            <div className="desk-row mt-3">
              <PickButton label={draft.cover ? 'Change' : 'Choose a picture'} onPick={({ src }) => set({ cover: src })} />
              {draft.cover && (
                <button type="button" className="desk-text-button" onClick={() => set({ cover: '' })}>
                  Remove
                </button>
              )}
            </div>
          </div>
          <div>
            <p className="desk-label">Colour</p>
            <ul className="desk-tones desk-tones-small">
              {TONES.map(({ name, light, dark }, i) => (
                <li key={name}>
                  <button type="button" aria-label={name} title={name} aria-pressed={draft.tone === i} onClick={() => set({ tone: i })} style={vars({ '--a': light[0], '--b': dark[0] })}>
                    <span aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <Labeled label="Short text" hint="Stands on the card in the blog.">
            <textarea rows={3} maxLength={400} {...field('excerpt')} />
          </Labeled>
          <Labeled label="Topic">
            <input maxLength={40} {...field('tag')} />
          </Labeled>
          <Labeled label="Author">
            <input maxLength={80} {...field('author')} />
          </Labeled>
          <details className="desk-more">
            <summary>Search engines</summary>
            <div className="desk-fields mt-5">
              <Labeled label="Address" hint="Empty: made from the title.">
                <input maxLength={80} {...field('slug')} />
              </Labeled>
              <Labeled label="Title" hint="Empty: the title of the article.">
                <input maxLength={160} value={draft.seo.title} onChange={(e) => setSeo({ title: e.target.value })} />
              </Labeled>
              <Labeled label="Description" hint="Empty: the short text.">
                <textarea rows={3} maxLength={400} value={draft.seo.description} onChange={(e) => setSeo({ description: e.target.value })} />
              </Labeled>
              <Labeled label="Keywords">
                <input maxLength={400} value={draft.seo.keywords} onChange={(e) => setSeo({ keywords: e.target.value })} />
              </Labeled>
              <Switch label="Search engines may list this page" checked={!draft.seo.hidden} onChange={(on) => setSeo({ hidden: !on })} />
            </div>
          </details>
          {id && (
            <Remove
              question="Delete this article for good?"
              pending={pending}
              onRemove={() =>
                run(
                  () => deletePost(id),
                  () => {
                    setSaved(draft);
                    router.replace('/admin/blog');
                    say('Deleted');
                  }
                )
              }
            />
          )}
        </aside>
      </div>

      <div className="desk-save" data-dirty={dirty}>
        <Problem>{error}</Problem>
        <span>
          {dirty ? 'Not saved yet' : saved.publishAt ? '' : 'Draft'}
          {!dirty && saved.publishAt && (
            <a href={`/blog/${post?.slug ?? saved.slug}`} target="_blank" className="desk-text-button">
              <ExternalLink size={18} aria-hidden="true" />
              See it on the blog
            </a>
          )}
        </span>
        {saved.publishAt ? (
          <button type="button" className="desk-quiet" disabled={pending} onClick={() => save({ publishAt: '' })}>
            Back to draft
          </button>
        ) : (
          !draft.publishAt && (
            <button type="button" className="desk-quiet" disabled={pending || !draft.title.trim() || !draft.body.trim()} onClick={() => save({ publishAt: shopNow() })}>
              Publish now
            </button>
          )
        )}
        <button type="submit" className="desk-button" disabled={pending || (!dirty && id !== null)}>
          {pending ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}
