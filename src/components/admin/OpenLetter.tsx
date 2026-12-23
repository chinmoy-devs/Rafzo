'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Reply } from 'lucide-react';
import { deleteMessage } from '@/app/admin/actions';
import type { StoredMessage } from '@/lib/messages';
import { SentAt } from './Inbox';

interface OpenLetterProps {
  message: StoredMessage;
  onBack: () => void;
  onUnread: () => void;
  onDeleted: () => void;
}

export function OpenLetter({ message, onBack, onUnread, onDeleted }: OpenLetterProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [removing, setRemoving] = useState<'no' | 'ask' | 'busy' | 'failed'>('no');

  useEffect(() => {
    // On small screens the letter covers the list, so the focus has to move along
    if (window.matchMedia('(max-width: 1023px)').matches) heading.current?.focus();
  }, []);

  const remove = async () => {
    setRemoving('busy');
    const done = await deleteMessage(message.id).catch(() => false);
    if (done) onDeleted();
    else setRemoving('failed');
  };

  return (
    <article className="admin-letter" data-lenis-prevent aria-labelledby="letter-subject">
      <span className="letter-stripes" aria-hidden="true" />
      <button type="button" onClick={onBack} className="admin-back">
        <ArrowLeft size={21} aria-hidden="true" />
        All messages
      </button>

      <h2 id="letter-subject" ref={heading} tabIndex={-1} className="mail-title admin-subject">
        {message.subject}
      </h2>
      <dl className="admin-sender">
        <div>
          <dt>From</dt>
          <dd>
            {message.firstName} {message.lastName}
          </dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${encodeURIComponent(message.email)}`}>{message.email}</a>
          </dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>
            <a href={`tel:${message.phone.replace(/[^\d+]/g, '')}`}>{message.phone}</a>
          </dd>
        </div>
        <div>
          <dt>Sent</dt>
          <dd>
            <SentAt value={message.sentAt} options={{ dateStyle: 'medium', timeStyle: 'short' }} />
          </dd>
        </div>
      </dl>
      <p className="admin-text">{message.message}</p>

      <div className="admin-actions">
        {removing === 'no' ? (
          <>
            <a href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="mail-button">
              Reply by email
              <Reply size={21} aria-hidden="true" />
            </a>
            <button type="button" className="admin-quiet" onClick={onUnread}>
              Mark as new
            </button>
            <button type="button" className="admin-quiet admin-danger" onClick={() => setRemoving('ask')}>
              Delete
            </button>
          </>
        ) : (
          <>
            <p role="alert" className="w-full text-[18px] font-medium">
              {removing === 'failed' ? 'It was not deleted. Try again in a moment.' : 'Delete this message for good? It cannot be brought back.'}
            </p>
            <button type="button" autoFocus className="admin-quiet" onClick={() => setRemoving('no')}>
              Keep it
            </button>
            <button type="button" className="admin-quiet admin-danger" disabled={removing === 'busy'} onClick={remove}>
              {removing === 'busy' ? 'Deleting...' : 'Delete for good'}
            </button>
          </>
        )}
      </div>
    </article>
  );
}
