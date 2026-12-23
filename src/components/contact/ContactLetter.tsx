'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { Send } from 'lucide-react';
import { TextReveal } from '@/components/motion/TextReveal';
import { ease, lerp, seg } from '@/lib/film/math';
import { usePrefersReducedMotion } from '@/lib/motion/hooks';
import { jumpTo } from '@/lib/motion/smoothScroll';
import { Flap, Pocket } from './Envelope';
import { Sent } from './Sent';
import { DETAILS, EMPTY_LETTER, LETTER_LIMITS, Letter } from './details';
import './contact.css';

const FIELDS: { name: Exclude<keyof Letter, 'message'>; label: string; type: string; autoComplete: string; wide?: boolean }[] = [
  { name: 'firstName', label: 'First Name', type: 'text', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Last Name', type: 'text', autoComplete: 'family-name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
  { name: 'subject', label: 'Subject', type: 'text', autoComplete: 'off', wide: true },
];

type Status = 'writing' | 'sending' | 'failed' | 'sent';

function Details({ className = '' }: { className?: string }) {
  return (
    <dl className={`mail-details ${className}`}>
      {DETAILS.map(({ label, value, href }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{href ? <a href={href}>{value}</a> : value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** An envelope opens while scrolling and the letter that comes out of it is the contact form. */
export function ContactLetter() {
  const [letter, setLetter] = useState(EMPTY_LETTER);
  const [status, setStatus] = useState<Status>('writing');

  // Next keeps a page alive after leaving it; come back to an empty letter, not to the last film
  useEffect(() => () => setStatus('writing'), []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    const saved = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(letter),
    }).then((answer) => answer.ok, () => false);
    if (saved) jumpTo(0);
    setStatus(saved ? 'sent' : 'failed');
  };
  const again = () => {
    setLetter(EMPTY_LETTER);
    setStatus('writing');
  };

  return status === 'sent' ? <Sent letter={letter} onAgain={again} /> : <Writing letter={letter} status={status} onChange={setLetter} onSubmit={send} />;
}

function Writing({ letter, status, onChange, onSubmit }: { letter: Letter; status: Status; onChange: (letter: Letter) => void; onSubmit: (e: React.FormEvent) => void }) {
  const reduced = usePrefersReducedMotion();
  const section = useRef<HTMLElement>(null);
  const paper = useRef<HTMLFormElement>(null);
  const flapFront = useRef<HTMLDivElement>(null);
  const flapBack = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  const draw = useCallback((y: number) => {
    const el = section.current;
    if (!el || !flapFront.current || !flapBack.current) return;
    const vh = window.innerHeight;
    // Screens scrolled since the top of the page
    const s = Math.max(0, y / vh);

    // Open, the flap belongs behind the letter; closed, in front of it. Two copies take turns.
    const angle = 180 * seg(s, 0.02, 0.32, ease.inOut);
    [flapFront.current, flapBack.current].forEach((flap, i) => {
      flap.style.transform = `rotateX(${angle}deg)`;
      flap.style.visibility = angle > 90 === (i === 1) ? 'visible' : 'hidden';
    });
    el.style.setProperty('--slide', `${seg(s, 0.6, 1.08, ease.in) * 0.85 * vh}px`);
    paper.current!.style.transform = `scale(${lerp(0.95, 1, seg(s, 0.5, 1))})`;
  }, []);

  useMotionValueEvent(scrollY, 'change', draw);
  useEffect(() => {
    const redraw = () => draw(window.scrollY);
    redraw();
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, [draw, reduced]);

  const written = Object.values(letter).filter((value) => value.trim()).length / Object.keys(letter).length;

  return (
    <section ref={section} className="mail env pb-[12svh]" aria-labelledby="contact-title">
      {!reduced && (
        <div className="mail-layer mail-layer-back" aria-hidden="true">
          <div className="mail-envelope">
            <div className="mail-arrive">
              <span className="env-back" />
              <Flap ref={flapBack} />
            </div>
          </div>
        </div>
      )}
      {!reduced && (
        <div className="mail-layer mail-layer-front">
          <div className="mail-envelope">
            <div className="mail-arrive">
              <Pocket />
              <Details />
              <Flap ref={flapFront} />
            </div>
          </div>
        </div>
      )}

      <div className="mail-hero">
        <div id="contact-title">
          <TextReveal as="h1" text="Contact" className="mail-title" />
        </div>
      </div>
      {reduced && <Details className="mail-still" />}

      <form ref={paper} onSubmit={onSubmit} className="letter">
        <span className="letter-stripes letter-stripes-todo" aria-hidden="true" />
        <span className="letter-stripes letter-stripes-done" style={{ clipPath: `inset(0 ${100 - written * 100}% 0 0)` }} aria-hidden="true" />
        <h2 className="mail-title text-[clamp(40px,5.4vw,80px)]">Contact us</h2>
        <div className="mt-9 lg:mt-12 grid sm:grid-cols-2 gap-x-10 gap-y-8">
          {FIELDS.map(({ name, label, wide, ...input }) => (
            <div key={name} className={`letter-field ${wide ? 'sm:col-span-2' : ''}`}>
              <label htmlFor={`contact-${name}`}>{label}</label>
              <input id={`contact-${name}`} name={name} required maxLength={LETTER_LIMITS[name]} value={letter[name]} onChange={(e) => onChange({ ...letter, [name]: e.target.value })} {...input} />
            </div>
          ))}
          <div className="letter-field sm:col-span-2">
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" required maxLength={LETTER_LIMITS.message} value={letter.message} onChange={(e) => onChange({ ...letter, message: e.target.value })} />
          </div>
        </div>
        <p role="alert" className="mt-6 max-w-[56ch] text-[17px] font-medium leading-relaxed text-[var(--error)] empty:hidden">
          {status === 'failed' && (
            <>
              Your message was not sent. Everything you wrote is still here, so please try again, or email us at{' '}
              <a
                href={`mailto:${DETAILS[1].value}?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.message)}`}
                className="underline underline-offset-4"
              >
                {DETAILS[1].value}
              </a>
              .
            </>
          )}
        </p>
        <button type="submit" aria-disabled={status === 'sending'} className="mail-button mt-9 w-full sm:w-auto">
          {status === 'sending' ? 'Sending...' : 'Send Message'}
          <Send size={21} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
