import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import BreathAnnouncer from '../BreathAnnouncer';
import LetterText from '../LetterText';
import CrisisModal from '../CrisisModal';

describe('what a screen reader hears', () => {
  beforeAll(() => {
    window.matchMedia = vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('says each breath phase with its length, and nothing when stopped', () => {
    const { rerender } = render(<BreathAnnouncer isActive phase={{ name: 'Hold', duration: 7 }} />);
    expect(screen.getByRole('status')).toHaveTextContent('Hold, 7 seconds');

    rerender(<BreathAnnouncer isActive phase={{ name: 'Sip More Air', duration: 1 }} />);
    expect(screen.getByRole('status')).toHaveTextContent('Sip More Air, 1 second');

    rerender(<BreathAnnouncer isActive={false} phase={{ name: 'Hold', duration: 7 }} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('reads letter-by-letter lines as one sentence', () => {
    const { container } = render(<LetterText text="Check your email" />);
    expect(screen.getByText('Check your email')).toBeInTheDocument();
    container.querySelectorAll('.inline-flex').forEach((word) => {
      expect(word).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('names the crisis panel', () => {
    render(<CrisisModal isOpen onContinue={vi.fn()} onGetSupport={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByRole('dialog', { name: 'Support is here' })).toBeInTheDocument();
  });
});
