/**
 * SocialProofSection: 2 stats with animated counters, both from Dixon et al., 2024
 * (4,005 US adults, doi 10.1037/abn0000904).
 * Reviews go here only when a real person has written one and said yes.
 */

'use client';

import ScrollReveal from './ScrollReveal';
import AnimatedCounter from './AnimatedCounter';
import { FIBONACCI_TIMING } from '@/lib/constants';

const STATS = [
  { value: 4.6, decimals: 1, suffix: '%', label: 'Of US adults reported clinical levels of misophonia' },
  { value: 78.5, decimals: 1, suffix: '%', label: 'Of US adults reported some sensitivity to misophonia sounds' },
];

export default function SocialProofSection() {
  return (
    <section className="px-6 py-16 sm:py-24">
      <div className="max-w-5xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {STATS.map((stat, i) => (
            <ScrollReveal key={stat.label} delay={i * FIBONACCI_TIMING.snap} className="text-center">
              <div
                className="text-3xl sm:text-4xl text-white mb-2"
                style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
              >
                <AnimatedCounter value={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
              </div>
              <p className="text-sm text-slate-300 font-light">{stat.label}</p>
            </ScrollReveal>
          ))}
        </div>
        <p className="text-sm text-slate-400 font-light text-center mt-6">
          <a href="https://doi.org/10.1037/abn0000904" target="_blank" rel="noopener noreferrer" className="hover:text-slate-200 transition-colors">
            Dixon et al., 2024. A study of 4,005 US adults.
          </a>
        </p>
      </div>
    </section>
  );
}
