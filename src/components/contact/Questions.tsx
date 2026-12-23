import React from 'react';
import { Plus } from 'lucide-react';
import { TextReveal } from '@/components/motion/TextReveal';
import type { Faq } from '@/lib/data/faqs';
import './questions.css';

export function Questions({ faqs }: { faqs: Faq[] }) {
  return (
    <section className="questions" aria-label="Questions and answers">
      <TextReveal text="Asked often" className="questions-title" />
      <div>
        {faqs.map(({ question, answer }, i) => (
          <details key={i} name="questions">
            <summary>
              {question}
              <Plus size={30} strokeWidth={1.8} aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
