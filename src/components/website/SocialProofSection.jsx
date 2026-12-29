/**
 * SocialProofSection: 3 stats with animated counters.
 * Reviews go here only when a real person has written one and said yes.
 */

'use client';

import ScrollReveal from './ScrollReveal';
import AnimatedCounter from './AnimatedCounter';
import { FIBONACCI_TIMING } from '@/lib/constants';

const STATS = [
  { value: 87000, suffix: '+', label: 'People in misophonia communities' },
  { value: 15, suffix: '%', label: 'Of the population may have misophonia' },
  { value: 100, suffix: '%', label: 'Free to use, always' },
];

export default function SocialProofSection() {
  return (
    <section className="px-6 py-16 sm:py-24">
      <div className="max-w-5xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {STATS.map((stat, i) => (
            <ScrollReveal key={stat.label} delay={i * FIBONACCI_TIMING.snap} className="text-center">
              <div
                className="text-3xl sm:text-4xl text-white mb-2"
                style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
              >
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <p className="text-sm text-slate-300 font-light">{stat.label}</p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
