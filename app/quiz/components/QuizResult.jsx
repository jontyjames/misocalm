'use client';

import Link from 'next/link';
import { focusOnMount } from '@/lib/focusOnMount';
import { SACRED_GLASS_PILL_CLASSES, sacredGlassPillStyle } from '@/lib/sacredGlass';

/**
 * Result display with a direct link to the guide
 */
export default function QuizResult({ result }) {
  const { category } = result;
  const glowStyle = category.glow
    ? { textShadow: '0 0 30px rgba(139,92,246,0.4), 0 0 60px rgba(139,92,246,0.2)' }
    : {};

  return (
    <div
      className="w-full max-w-sm mx-auto"
      style={{ animation: 'fadeIn 610ms ease-out' }}
    >
      {/* Result heading */}
      <h2
        ref={focusOnMount}
        tabIndex={-1}
        className={`text-2xl sm:text-3xl text-white text-center mb-8 leading-relaxed ${category.glow ? 'text-purple-200' : ''}`}
        style={{
          fontFamily: "'Josefin Sans', sans-serif",
          fontWeight: 200,
          ...glowStyle,
        }}
      >
        {category.heading}
      </h2>

      {/* Result paragraphs */}
      <div className="space-y-4 mb-10">
        {category.paragraphs.map((p, i) => (
          <p
            key={i}
            className="text-slate-200 font-light leading-relaxed"
            style={{
              animation: `fadeInUp 377ms ease-out ${144 + i * 89}ms both`,
            }}
          >
            {p}
          </p>
        ))}
      </div>

      {/* The guide */}
      <div
        className="text-center mb-6"
        style={{ animation: 'fadeIn 610ms ease-out' }}
      >
        <p className="text-sm text-slate-300 font-light mb-4">
          Your guide has 3 practices that can help.
        </p>
        <Link
          href={`/quiz/guide/${category.key}`}
          className={`inline-block relative overflow-hidden py-4 px-10 ${SACRED_GLASS_PILL_CLASSES} text-white text-base`}
          style={{
            fontFamily: "'Josefin Sans', sans-serif",
            fontWeight: 200,
            ...sacredGlassPillStyle('indigo'),
          }}
        >
          View your personalized guide
        </Link>
      </div>

      {/* Explore MisoCalm link */}
      <div className="text-center">
        <Link
          href="/"
          className="text-sm text-indigo-300 font-light hover:text-indigo-200 transition-colors duration-[233ms]"
        >
          Explore MisoCalm
        </Link>
      </div>
    </div>
  );
}
