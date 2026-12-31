/**
 * AnimatedCounter — Counts up from 0 to `value` on scroll reveal.
 * Uses Fibonacci timing for animation duration.
 * Respects reduced motion (shows final value immediately).
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useReducedMotion, useScrollReveal } from '@/hooks';
import { FIBONACCI_TIMING } from '@/lib/constants';

export default function AnimatedCounter({
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  duration = FIBONACCI_TIMING.ceremony,
  className = '',
}) {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.3 });
  const [displayValue, setDisplayValue] = useState(0);
  const prefersReduced = useReducedMotion();

  const animate = useCallback(() => {
    const start = performance.now();
    const numericValue = Number(value);

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic for natural deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(eased * numericValue);
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }, [value, duration]);

  useEffect(() => {
    if (!isVisible) return;
    if (prefersReduced) setDisplayValue(Number(value));
    else animate();
  }, [isVisible, prefersReduced, value, animate]);

  return (
    <span ref={ref} className={className}>
      {prefix}{displayValue.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
}
