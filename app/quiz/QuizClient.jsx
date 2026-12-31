'use client';

import { useState } from 'react';
import { QUIZ_QUESTIONS, calculateResult } from '@/lib/quizData';
import QuizIntro from './components/QuizIntro';
import QuizProgress from './components/QuizProgress';
import QuizQuestion from './components/QuizQuestion';
import QuizResult from './components/QuizResult';
import QuizShare from './components/QuizShare';

/**
 * Quiz state machine: INTRO -> QUESTIONS -> RESULT
 */
export default function QuizClient() {
  const [phase, setPhase] = useState('intro'); // intro | questions | result
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);

  const result = phase === 'result' ? calculateResult(answers) : null;

  const handleStart = () => setPhase('questions');

  const handleAnswer = (score) => {
    const next = [...answers, score];
    setAnswers(next);

    if (next.length >= QUIZ_QUESTIONS.length) {
      setPhase('result');
    } else {
      setCurrentQ(currentQ + 1);
    }
  };

  return (
    <main id="main-content" className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      {phase === 'intro' && (
        <QuizIntro onStart={handleStart} />
      )}

      {phase === 'questions' && (
        <div className="w-full flex flex-col items-center">
          <div className="mb-8">
            <QuizProgress current={currentQ} total={QUIZ_QUESTIONS.length} />
          </div>
          <QuizQuestion
            key={currentQ}
            question={QUIZ_QUESTIONS[currentQ]}
            onAnswer={handleAnswer}
          />
        </div>
      )}

      {phase === 'result' && result && (
        <div className="w-full">
          <QuizResult result={result} />
          <QuizShare />
        </div>
      )}
    </main>
  );
}
