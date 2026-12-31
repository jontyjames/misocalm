/**
 * BreathAnnouncer - says each breath phase to people using a screen reader.
 * Speaks once per phase ("Hold, 7 seconds"), never every second.
 */

'use client';

export default function BreathAnnouncer({ isActive, phase }) {
  const { name, duration } = phase;
  return (
    <p className="sr-only" role="status">
      {isActive ? `${name}, ${duration} ${duration === 1 ? 'second' : 'seconds'}` : ''}
    </p>
  );
}
