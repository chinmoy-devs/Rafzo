import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

const SAFE_LINK = /^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i;
const SAFE_PICTURE = /^\/(?!\/)/;
const INLINE = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** **bold**, *italic*, `code` and [links](/shop). Everything else stays plain text, so no HTML gets through. */
function inline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, bold, italic, code, label, href] = match;
    if (match.index > at) parts.push(text.slice(at, match.index));
    const key = match.index;
    if (bold) parts.push(<strong key={key}>{inline(bold)}</strong>);
    else if (italic) parts.push(<em key={key}>{inline(italic)}</em>);
    else if (code) parts.push(<code key={key}>{code}</code>);
    else if (!SAFE_LINK.test(href)) parts.push(whole);
    else if (href.startsWith('/')) parts.push(<Link key={key} href={href}>{label}</Link>);
    else parts.push(<a key={key} href={href} rel="noopener">{label}</a>);
    at = match.index + whole.length;
  }
  if (at < text.length) parts.push(text.slice(at));
  return parts;
}

function block(text: string, key: number) {
  const lines = text.split('\n');
  const picture = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(text);
  if (picture) {
    const [, alt, src] = picture;
    if (!SAFE_PICTURE.test(src)) return null;
    return (
      <figure key={key}>
        <span>
          <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 900px, 100vw" className="object-contain" />
        </span>
        {alt && <figcaption>{alt}</figcaption>}
      </figure>
    );
  }
  if (text.startsWith('### ')) return <h3 key={key}>{inline(text.slice(4))}</h3>;
  if (text.startsWith('## ')) return <h2 key={key}>{inline(text.slice(3))}</h2>;
  if (/^-{3,}$/.test(text)) return <hr key={key} />;
  if (lines.every((line) => line.startsWith('>'))) return <blockquote key={key}>{inline(lines.map((line) => line.replace(/^>\s?/, '')).join(' '))}</blockquote>;
  const items = (mark: RegExp) => lines.map((line, i) => <li key={i}>{inline(line.replace(mark, ''))}</li>);
  if (lines.every((line) => /^[-*] /.test(line))) return <ul key={key}>{items(/^[-*] /)}</ul>;
  if (lines.every((line) => /^\d+[.)] /.test(line))) return <ol key={key}>{items(/^\d+[.)] /)}</ol>;
  return (
    <p key={key}>
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 && <br />}
          {inline(line)}
        </React.Fragment>
      ))}
    </p>
  );
}

/** The text of an article. Blocks are separated by an empty line; headings and pictures also stand alone. */
export function Article({ body }: { body: string }) {
  const blocks = body
    .replace(/\r/g, '')
    .replace(/^(#{2,3} .*|!\[[^\]]*\]\([^)]+\))$/gm, '\n$1\n')
    .split(/\n{2,}/)
    .map((text) => text.trim())
    .filter(Boolean);
  return <div className="article">{blocks.map(block)}</div>;
}
