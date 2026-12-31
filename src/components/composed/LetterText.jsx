/**
 * LetterText - a line that appears letter by letter.
 * Screen readers get the whole sentence once, not single letters,
 * and words stay whole when the line wraps.
 */

'use client';

import { useReducedMotion } from '@/hooks';

const LETTER_STYLE = { fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 };

export default function LetterText({
  text,
  className = 'text-2xl text-white',
  style,
  delay = 0,
  step = 0.034,
  duration = 0.377,
  spaceWidth = '0.4em',
}) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');
  let count = 0;

  return (
    <>
      <span className="sr-only">{text}</span>
      {words.map((word, w) => {
        const start = count;
        count += word.length + 1;
        const letters = w < words.length - 1 ? [...word, ' '] : [...word];
        return (
          <span key={w} aria-hidden="true" className="inline-flex whitespace-nowrap">
            {letters.map((char, i) => (
              <span
                key={i}
                className={`${className} ${prefersReduced ? '' : 'opacity-0'}`}
                style={{
                  ...LETTER_STYLE,
                  ...style,
                  animation: prefersReduced ? 'none' : `fadeIn ${duration}s ease-out ${delay + (start + i) * step}s forwards`,
                  width: char === ' ' ? spaceWidth : undefined,
                }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </span>
        );
      })}
    </>
  );
}
