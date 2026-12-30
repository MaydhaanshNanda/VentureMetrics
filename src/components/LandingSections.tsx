'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const REVEAL_VIEWPORT = { once: true, amount: 0.15 } as const;

const FAQ_ITEMS = [
  {
    question: 'How is the score calculated?',
    answer:
      'VentureMetrics computes every score deterministically in TypeScript using fixed rubric weights: 35% Market Potential, 30% Scalability, 25% Weighted Claim Support Ratio, and 10% Risk Profile. Gemini classifies individual claims against evidence and never guesses numeric scores.',
  },
  {
    question: 'How do you prevent hallucinated citations?',
    answer:
      'Stage 3 runs programmatic URL verification against the retrieved evidence map. Any URL that does not appear verbatim in the live sources fetched during Stage 2 is stripped before the report renders.',
  },
  {
    question: 'Why are repeat evaluations instant?',
    answer:
      'Each startup name and pitch is normalized and hashed with SHA-256 (pitchHash) to hit the Convex cache in under 50ms, while uncached runs are protected by pre-flight 10/hr per-user rate limiting.',
  },
];

export function MethodologyFaqSection() {
  const reduced = useReducedMotion();

  return (
    <motion.section
      aria-labelledby="methodology-faq-heading"
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 max-w-3xl mx-auto w-full"
    >
      <div className="text-center space-y-2">
        <span className="text-xs font-medium text-[#D8C78E] block">
          Methodology
        </span>
        <h2
          id="methodology-faq-heading"
          className="text-2xl md:text-3xl font-semibold font-display text-[#F2F2EE] tracking-tight"
        >
          How it stays grounded
        </h2>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl border border-white/8 bg-[#0C0E0D] open:border-white/15 transition-colors"
          >
            <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer px-6 py-4 flex items-center justify-between gap-4 text-sm font-medium font-display text-[#F2F2EE] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E] rounded-2xl">
              <span>{item.question}</span>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-[#A8ABA4] shrink-0 transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="px-6 pb-5 pt-2 text-sm text-[#A8ABA4] leading-relaxed font-sans border-t border-white/6">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </motion.section>
  );
}
