'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { animate } from 'framer-motion';
import { TextReveal } from '@/components/motion/TextReveal';
import { ease, lerp, seg, wobble } from '@/lib/film/math';
import { usePrefersReducedMotion } from '@/lib/motion/hooks';
import { Flap, Pocket } from './Envelope';
import { Letter } from './details';

/** Way of the envelope over the stage, in thousandths of its width and height. */
const FLIGHT = 'M500 540C420 690 215 700 205 500C198 330 400 300 455 450C530 660 880 420 1180 -260';
const SECONDS = 5;

/** The letter is folded, put in the envelope, sealed, stamped, and flies off. */
export function Sent({ letter, onAgain }: { letter: Letter; onAgain: () => void }) {
  const reduced = usePrefersReducedMotion();
  const [landed, setLanded] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const done = landed || reduced;

  const draw = useCallback((t: number) => {
    const el = stage.current;
    if (!el || !flap.current) return;
    const find = <T extends Element = HTMLElement>(name: string) => el.querySelector<T & ElementCSSInlineStyle>(name)!;
    const [w, h] = [el.clientWidth, el.clientHeight];
    const size = find('.post').offsetHeight;

    find('.post-low').style.transform = `rotateX(${179.6 * seg(t, 0.12, 0.23, ease.inOut)}deg)`;
    find('.post-top').style.transform = `rotateX(${-179.2 * seg(t, 0.2, 0.31, ease.inOut)}deg)`;
    const lift = seg(t, 0.24, 0.35, ease.inOut);
    const drop = seg(t, 0.38, 0.48, ease.inOut);
    find('.post-letter').style.transform =
      `translate3d(0, ${(lift - drop) * -0.7 * size}px, 2px) scale(${lerp(1.12, 1, lift)})`;

    // The envelope waits below the screen until the letter is folded
    const inside = `translateY(${(1 - seg(t, 0.22, 0.37, ease.out)) * h}px)`;
    el.querySelectorAll<HTMLElement>('.post-part').forEach((part) => (part.style.transform = inside));

    const shut = seg(t, 0.49, 0.58, ease.inOut);
    // Behind the letter while open, in front of the pocket when shut
    flap.current.style.transform = `translateZ(${lerp(0.5, 9.5, shut)}px) rotateX(${180 * (1 - shut)}deg)`;
    find('.env-seal').style.transform = `scale(${seg(t, 0.56, 0.6, ease.out) + 0.35 * wobble((t - 0.6) * 9)})`;

    const stamped = seg(t, 0.74, 0.78, ease.in);
    const stamp = find('.post-stamp');
    stamp.style.opacity = stamped > 0 ? '1' : '0';
    stamp.style.transform = `scale(${lerp(3, 1, stamped)}) rotate(${lerp(-24, 4, stamped)}deg)`;
    const mark = seg(t, 0.8, 0.83, ease.in);
    const postmark = find<SVGElement>('.post-mark');
    postmark.style.opacity = String(mark);
    postmark.style.transform = `scale(${lerp(1.7, 1, mark)}) rotate(-9deg)`;

    const fly = seg(t, 0.85, 1, (x) => x ** 1.5);
    const path = find<SVGPathElement>('.sent-way');
    const length = path.getTotalLength();
    const at = path.getPointAtLength(length * fly);
    const start = path.getPointAtLength(0);
    const push = Math.sin(Math.min(1, Math.max(0, (t - 0.78) / 0.04)) * Math.PI) * 12;
    find('.post-envelope').style.transform =
      `translate3d(${((at.x - start.x) / 1000) * w}px, ${((at.y - start.y) / 1000) * h + push}px, 0)` +
      ` rotate(${-14 * Math.sin(fly * Math.PI * 2)}deg) scale(${lerp(1, 0.3, seg(fly, 0, 0.6))})` +
      ` rotateY(${180 * seg(t, 0.62, 0.73, ease.inOut)}deg)`;
    path.style.strokeDashoffset = String(1 - fly);
  }, []);

  useEffect(() => {
    if (reduced) return;
    draw(0);
    const film = animate(0, 1, { duration: SECONDS, ease: 'linear', onUpdate: draw, onComplete: () => setLanded(true) });
    return () => film.stop();
  }, [draw, reduced]);

  useEffect(() => {
    if (done) message.current?.focus({ preventScroll: true });
  }, [done]);

  const name = `${letter.firstName} ${letter.lastName}`;
  const sheets: [string, React.ReactNode][] = [
    ['post-top', <><b className="block text-[1.3em] leading-tight">{letter.subject}</b>{name}<br />{letter.email}</>],
    ['', letter.message],
    ['post-low', null],
  ];

  return (
    <section ref={stage} className="mail env sent" aria-label="Your message">
      {!done && (
        <div aria-hidden="true">
          <svg className="sent-trail" viewBox="0 0 1000 1000" preserveAspectRatio="none">
            <mask id="sent-mask" maskUnits="userSpaceOnUse" x="0" y="-300" width="1300" height="1300">
              <path className="sent-way" d={FLIGHT} pathLength={1} strokeDasharray="1" strokeDashoffset="1" fill="none" stroke="#fff" strokeWidth="30" />
            </mask>
            <path d={FLIGHT} fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="3 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" mask="url(#sent-mask)" />
          </svg>
          <div className="post">
            <div className="post-envelope">
              <div className="post-pocket post-part" style={{ transform: 'translateY(100svh)' }}>
                <span className="env-back" style={{ borderRadius: 0 }} />
                <Flap ref={flap} />
                <div className="post-address">
                  <p className="absolute left-[6%] top-[9%]">{name}</p>
                  <p className="absolute left-[36%] top-[50%] text-[1.12em]">
                    <b>Rafzo Techmart</b>
                    <br />
                    456 Wellness Avenue, Suite 210
                    <br />
                    New York
                  </p>
                  <div className="post-stamp">
                    <span className="post-stamp-edge" />
                    <span className="post-stamp-picture">
                      <Image src="/assets/figma/imgImage66.png" alt="" fill sizes="120px" className="object-contain p-[6%]" />
                    </span>
                  </div>
                  <svg className="post-mark" viewBox="0 0 200 90">
                    <circle cx="156" cy="45" r="40" />
                    <circle cx="156" cy="45" r="27" />
                    {[21, 37, 53, 69].map((y) => (
                      <path key={y} d={`M4 ${y}q14 -9 28 0t28 0t28 0t24 0`} />
                    ))}
                  </svg>
                </div>
              </div>
              <div className="post-letter">
                {sheets.map(([side, text], i) => (
                  <div key={i} className={`post-sheet ${side}`}>
                    <div>{text}</div>
                    <div />
                  </div>
                ))}
              </div>
              <div className="post-pocket post-part" style={{ transform: 'translateY(100svh)' }}>
                <div className="absolute inset-0" style={{ transform: 'translateZ(8px)' }}>
                  <Pocket />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div ref={message} tabIndex={-1} role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-7 px-5 pt-10 pb-10 text-center outline-none">
        {done && (
          <>
            <TextReveal as="h1" text="Message Sent Successfully!" className="mail-title max-w-[11ch] text-[min(13vw,17svh)] text-balance" />
            <p className="max-w-[40ch] text-balance text-[clamp(19px,1.8vw,26px)] font-medium leading-snug tracking-[-0.02em]">
              Thank you for reaching out to Rafzo. Our support team will get back to you within 2 hours.
            </p>
            <button type="button" onClick={onAgain} className="mail-button">
              Send another message
            </button>
          </>
        )}
      </div>
    </section>
  );
}
