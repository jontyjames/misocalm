import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GUIDE_CATEGORIES } from '@/lib/guideData';
import { QUIZ_QUESTIONS, RESULT_CATEGORIES } from '@/lib/quizData';
import QuizClient from './QuizClient';

function takeQuiz(optionIndex) {
  render(<QuizClient />);
  fireEvent.click(screen.getByRole('button'));
  QUIZ_QUESTIONS.forEach((question) => {
    fireEvent.click(screen.getByText(question.options[optionIndex].label));
    act(() => vi.advanceTimersByTime(400));
  });
}

describe('quiz', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each([0, 1, 2])('opens the guide without asking for an email (answer %i throughout)', (optionIndex) => {
    takeQuiz(optionIndex);
    const link = screen.getByRole('link', { name: 'View your personalized guide' });
    expect(GUIDE_CATEGORIES).toContain(link.getAttribute('href').split('/').pop());
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByRole('button', { name: 'Share this quiz' })).toBeTruthy();
  });

  it('has a guide for every result', () => {
    expect(RESULT_CATEGORIES.map((c) => c.key).sort()).toEqual([...GUIDE_CATEGORIES].sort());
  });
});
