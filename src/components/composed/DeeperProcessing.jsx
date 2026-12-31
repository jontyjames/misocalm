/**
 * DeeperProcessing - Context-aware reflective journaling
 * Shows different prompts based on origin (trigger, check-in, breathwork)
 * Stores question + answer pairs so the data is self-documenting
 */

'use client';

import { useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { triggerLogService } from '@/services';
import { useReducedMotion } from '@/hooks';
import {
  ROUTES,
  FIBONACCI_TIMING,
  DEEPER_PROMPTS_TRIGGER,
  DEEPER_PROMPTS_CHECKIN,
  DEEPER_PROMPTS_BREATHWORK,
  DEEPER_PROMPTS_GROUNDING,
  DEEPER_PROMPTS_FOCUS,
  DEEPER_PROMPTS_REGULATION,
  DEEPER_PROMPTS_ALIVE,
  DEEPER_PROMPTS_MANDALA,
  DEEPER_PROMPTS_IMPERMANENCE,
  DEEPER_PROMPTS_PULSE,
} from '@/lib/constants';
import {
  CHECK_IN_ORIGIN,
  CHECK_IN_SOURCE,
  buildCheckInSuccessRoute,
  normalizeCheckInOrigin,
  normalizeCheckInSource,
} from '@/lib/checkInContext';
import { getDayOfYear } from '@/lib/dateUtils';
import DeeperClosing from './DeeperClosing';

const CLOSING_MESSAGES = {
  trigger: 'Thank you for going there',
  check_in: 'Thank you for checking in with yourself',
  breathwork: 'Thank you for staying present',
  regulation: 'Thank you for listening to your body',
  grounding: 'Thank you for coming back to your senses',
  focus: 'Thank you for holding the centre',
  alive: 'Thank you for building a softer space',
  mandala: 'Thank you for letting order return',
  impermanence: 'Thank you for letting the moment move',
  pulse: 'Thank you for finding your rhythm',
};

const SUBTITLES = {
  trigger: 'There are no right answers. Write as much or as little as feels right.',
  check_in: 'Just notice what comes up. Nothing to fix.',
  breathwork: 'Let the practice settle. Notice what remains.',
  regulation: 'Let the tool settle. Notice what your body learned.',
  grounding: 'Let the grounding settle. Notice what your senses found.',
  focus: 'Let the stillness settle. Notice what your attention found.',
  alive: 'Let the breath-built space settle. Notice what feels different.',
  mandala: 'Let the pattern settle. Notice what feels ordered.',
  impermanence: 'Let the movement settle. Notice what has already shifted.',
  pulse: 'Let the rhythm settle. Notice what feels steadier.',
};

const PROMPT_POOLS = {
  trigger: DEEPER_PROMPTS_TRIGGER,
  check_in: DEEPER_PROMPTS_CHECKIN,
  breathwork: DEEPER_PROMPTS_BREATHWORK,
  regulation: DEEPER_PROMPTS_REGULATION,
  grounding: DEEPER_PROMPTS_GROUNDING,
  focus: DEEPER_PROMPTS_FOCUS,
  alive: DEEPER_PROMPTS_ALIVE,
  mandala: DEEPER_PROMPTS_MANDALA,
  impermanence: DEEPER_PROMPTS_IMPERMANENCE,
  pulse: DEEPER_PROMPTS_PULSE,
};

/**
 * Select 3 prompts (prime) from the pool, cycling daily.
 * Uses day-of-year as seed so prompts rotate but stay consistent within a day.
 * Pools must have >= 3 items (all current pools are 7, 11, 23).
 */
function selectPrompts(pool) {
  if (!pool || pool.length < 3) return pool || [];
  const dayOfYear = getDayOfYear();
  const selected = [];
  const stride = Math.max(1, Math.floor(pool.length / 3));

  for (let i = 0; i < 3; i++) {
    const idx = (dayOfYear + i * stride) % pool.length;
    selected.push(pool[idx]);
  }

  return selected;
}

function getContext(searchParams) {
  const isCheckIn = searchParams.get('type') === 'check_in';
  const source = normalizeCheckInSource(searchParams.get('from'));

  if (isCheckIn && source) return source;
  if (isCheckIn) return 'check_in';
  return 'trigger';
}

function getClosingPracticeRoute(context, origin) {
  return context === CHECK_IN_SOURCE.REGULATION || origin === CHECK_IN_ORIGIN.REGULATION
    ? ROUTES.REGULATION_TOOLKIT
    : ROUTES.TOOLS;
}

function getDeeperBackRoute(searchParams) {
  const entryId = searchParams.get('entry');
  const isCheckIn = searchParams.get('type') === 'check_in';

  if (!entryId) return ROUTES.JOURNAL;

  if (isCheckIn) {
    return buildCheckInSuccessRoute({
      source: normalizeCheckInSource(searchParams.get('from')),
      origin: normalizeCheckInOrigin(searchParams.get('origin')),
      entryId,
    });
  }

  return `${ROUTES.LOG_SUCCESS}?entry=${entryId}`;
}

export default function DeeperProcessing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const entryId = searchParams.get('entry');
  const { user } = useAuth();
  const prefersReduced = useReducedMotion();

  const context = useMemo(() => getContext(searchParams), [searchParams]);
  const origin = useMemo(() => normalizeCheckInOrigin(searchParams.get('origin')), [searchParams]);
  const prompts = useMemo(() => selectPrompts(PROMPT_POOLS[context]), [context]);
  const closingMessage = CLOSING_MESSAGES[context];
  const subtitle = SUBTITLES[context];
  const backRoute = useMemo(() => getDeeperBackRoute(searchParams), [searchParams]);

  const [currentPrompt, setCurrentPrompt] = useState(0);
  const [responses, setResponses] = useState(['', '', '']);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [showClosing, setShowClosing] = useState(false);

  const saveAndExit = async () => {
    setSaving(true);
    setSaveError(null);

    // Store as question + answer pairs (self-documenting)
    const entries = [];
    prompts.forEach((prompt, i) => {
      if (responses[i]?.trim()) {
        entries.push({ question: prompt, answer: responses[i].trim() });
      }
    });

    if (entries.length > 0 && user?.id) {
      if (!entryId) {
        setSaving(false);
        setSaveError('Your reflection could not be linked to an entry. Please copy your writing before leaving this page.');
        return;
      }

      const { error: updateError } = await triggerLogService.update(entryId, {
        deeper_processing: {
          context,
          entries,
        },
      });

      if (updateError) {
        setSaving(false);
        setSaveError('Your reflection could not be saved. Please try again.');
        return;
      }
    }

    setSaving(false);
    setShowClosing(true);
  };

  const handleNext = () => {
    if (currentPrompt < prompts.length - 1) {
      setCurrentPrompt(p => p + 1);
    } else {
      saveAndExit();
    }
  };

  const updateResponse = (text) => {
    setResponses(prev => {
      const next = [...prev];
      next[currentPrompt] = text;
      return next;
    });
  };

  if (showClosing) {
    return <DeeperClosing message={closingMessage} practicesRoute={getClosingPracticeRoute(context, origin)} />;
  }

  return (
    <div className="px-6 py-8" style={{ animation: prefersReduced ? 'none' : `fadeIn ${FIBONACCI_TIMING.ease}ms ease-out` }}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <button
          onClick={() => router.push(backRoute)}
          aria-label="Go back"
          className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1
          className="text-2xl text-white"
          style={{
            fontFamily: "'Josefin Sans', sans-serif",
            fontWeight: 200,
            textShadow: '0 0 16px rgba(139,92,246,0.3)',
          }}
        >
          Going a little deeper
        </h1>
      </div>

      <p className="text-slate-300 font-light mb-10">
        {subtitle}
      </p>

      {/* Current prompt */}
      <div
        key={currentPrompt}
        style={{ animation: prefersReduced ? 'none' : 'fadeIn 0.377s ease-out' }}
      >
        <h2
          className="text-lg text-violet-300 mb-4"
          style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
        >
          {prompts[currentPrompt]}
        </h2>

        <textarea
          value={responses[currentPrompt]}
          onChange={(e) => updateResponse(e.target.value)}
          placeholder="Write here..."
          aria-label="Your reflection"
          rows={5}
          autoFocus
          className="w-full px-4 py-3 rounded-xl text-base font-light bg-slate-800/50 border border-slate-700/50 text-white placeholder-slate-400 focus:border-violet-500/50 focus:outline-none resize-none mb-6"
        />

        {/* Progress indicator */}
        <div className="flex items-center gap-2 mb-6">
          {prompts.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-[233ms] ${
                i <= currentPrompt ? 'bg-violet-500/50' : 'bg-slate-700/50'
              }`}
            />
          ))}
        </div>

        {/* Error display */}
        {saveError && (
          <p role="alert" className="text-sm text-rose-300 font-light mb-4">{saveError}</p>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between" aria-live="polite">
          <button
            onClick={saveAndExit}
            disabled={saving}
            className="min-h-[44px] text-sm text-slate-300 hover:text-slate-200 transition-colors font-light"
          >
            {saving ? 'Saving gently...' : "That's enough for now"}
          </button>

          <button
            onClick={handleNext}
            disabled={saving}
            className="px-6 py-2.5 min-h-[44px] rounded-full text-sm font-light bg-violet-500/20 border border-violet-500/40 text-violet-300 hover:bg-violet-500/30 transition-all duration-[233ms]"
          >
            {currentPrompt < prompts.length - 1 ? 'Next' : (saving ? 'Saving gently...' : 'Finish')}
          </button>
        </div>
      </div>
    </div>
  );
}
