/**
 * AliveGuide â€” orchestrates the full Alive experience
 *
 * Guided-to-solo breath flow. 11 breaths build a bioluminescent Tree of Life.
 * Slide up to inhale, down to exhale. Solfeggio: slate (396Hz).
 * No microphone, no permissions. Full user control.
 *
 * Orb smoothing: 55ms (fib) during touch, 610ms (fib) on release.
 */

'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { useReducedMotion } from '@/hooks';
import { ROUTES } from '@/lib/constants';
import { spokenGuide } from '@/lib/spokenGuide';
import { CHECK_IN_SOURCE, buildCheckInRoute, getCheckInOriginFromRouteContext } from '@/lib/checkInContext';
import { getContextualBackRoute } from '@/lib/routeContext';
import AliveCanvas from './AliveCanvas';
import AliveComplete from './AliveComplete';
import AlivePrompt from './AlivePrompt';
import ExitThreshold from './ExitThreshold';
import useAliveState from './useAliveState';

const TEXT_SHADOW = '0 0 16px rgba(3,7,18,0.8), 0 0 42px rgba(3,7,18,0.5)';
const GUIDE_TRANSITION = { in: '0.987s', out: '0.610s' };

function normalizeY(clientY) {
  return Math.max(0, Math.min(1, clientY / window.innerHeight));
}

export default function AliveGuide() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const state = useAliveState();
  const [playing, setPlaying] = useState(false);
  const [exitTransition, setExitTransition] = useState(null);
  const touchActiveRef = useRef(false);
  const backRoute = getContextualBackRoute(searchParams, ROUTES.TOOLS);
  const checkInOrigin = getCheckInOriginFromRouteContext(searchParams);

  const handleEnter = useCallback(() => {
    state.enter();
  }, [state]);

  const handleLeave = useCallback(() => {
    state.clearSeqTimer();
    router.push(backRoute);
  }, [backRoute, state.clearSeqTimer, router]);

  const handleReturn = useCallback(() => {
    state.clearSeqTimer();
    setExitTransition({ destination: ROUTES.DASHBOARD, solfeggio: 'slate' });
  }, [state.clearSeqTimer]);

  const handleJournal = useCallback(() => {
    state.clearSeqTimer();
    setExitTransition({ destination: buildCheckInRoute(CHECK_IN_SOURCE.ALIVE, checkInOrigin), solfeggio: 'slate' });
  }, [checkInOrigin, state.clearSeqTimer]);

  const handleKeepBreathing = useCallback(() => setPlaying(true), []);

  // --- Touch/pointer handlers (dual-handler pattern from MandalaCanvas) ---

  const handleSlideMove = useCallback((clientY) => {
    state.processSlide(normalizeY(clientY));
  }, [state.processSlide]);

  const handlePointerDown = useCallback((e) => {
    if (e.pointerType === 'touch') return; // handled by onTouchStart
    touchActiveRef.current = true;
    state.startTouch();
    handleSlideMove(e.clientY);
  }, [state.startTouch, handleSlideMove]);

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType === 'touch') return;
    if (!touchActiveRef.current) return;
    handleSlideMove(e.clientY);
  }, [handleSlideMove]);

  const handlePointerUp = useCallback((e) => {
    if (e.pointerType === 'touch') return;
    touchActiveRef.current = false;
    state.endTouch();
  }, [state.endTouch]);

  const handleTouchStart = useCallback((e) => {
    e.preventDefault();
    touchActiveRef.current = true;
    state.startTouch();
    const touch = e.touches[0];
    if (touch) handleSlideMove(touch.clientY);
  }, [state.startTouch, handleSlideMove]);

  const handleTouchMove = useCallback((e) => {
    e.preventDefault();
    const touch = e.touches[0];
    if (touch) handleSlideMove(touch.clientY);
  }, [handleSlideMove]);

  const handleTouchEnd = useCallback((e) => {
    e.preventDefault();
    touchActiveRef.current = false;
    state.endTouch();
  }, [state.endTouch]);

  return (
    <div style={{ background: '#030712', minHeight: '100dvh' }}>
      {/* The same words, spoken as they change */}
      <p className="sr-only" role="status">{spokenGuide(state.guideText)}</p>

      {state.started && (
        <AliveCanvas breathCount={state.breathCount} treePalette={state.treePalette} freePlay={state.freePlay} />
      )}

      {/* Touch wrapper â€” full screen, below exit button */}
      {state.started && (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ position: 'fixed', inset: 0, zIndex: 1, touchAction: 'none' }}
        />
      )}

      {/* Breath rail â€” thin vertical indicator on right edge */}
      {state.started && (
        <div
          style={{
            position: 'fixed',
            right: 26, // phi-4
            top: 0,
            bottom: 0,
            zIndex: 3,
            width: 2,
            pointerEvents: 'none',
            opacity: state.isTouching ? 1 : 0.382,
            transition: 'opacity 0.377s ease', // fib-flow
          }}
        >
          {/* Rail line */}
          <div
            style={{
              position: 'absolute',
              top: '10%',
              bottom: '10%',
              left: 0,
              width: 1,
              background: 'rgba(148, 163, 184, 0.1)', // slate-400
            }}
          />
          {/* Threshold marker â€” inhale (0.382) */}
          <div
            style={{
              position: 'absolute',
              top: `${38.2}%`,
              left: -3,
              width: 8,
              height: 1,
              background: 'rgba(148, 163, 184, 0.15)',
            }}
          />
          {/* Threshold marker â€” exhale (0.618) */}
          <div
            style={{
              position: 'absolute',
              top: `${61.8}%`,
              left: -3,
              width: 8,
              height: 1,
              background: 'rgba(148, 163, 184, 0.15)',
            }}
          />
          {/* Glowing orb tracking breath position */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: -4,
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: 'rgba(148, 163, 184, 0.618)',
              boxShadow: '0 0 10px rgba(148, 163, 184, 0.382), 0 0 26px rgba(148, 163, 184, 0.146)',
              transform: `translateY(calc(${state.breathPosition * 100}dvh - 5px))`,
              transition: `transform ${state.isTouching ? '55ms' : '610ms'} cubic-bezier(0.382, 0, 0.236, 1)`, // 55ms=fib touch tracking, 610ms=fib release drift
              willChange: 'transform',
            }}
          />
        </div>
      )}

      <AlivePrompt
        isFirstVisit={state.isFirstVisit}
        visits={state.visits}
        onEnter={handleEnter}
        visible={!state.started}
      />

      {/* Exit button â€” visible quickly for trauma safety */}
      {state.started && !state.complete && (
        <button
          onClick={handleLeave}
          aria-label="Leave experience"
          style={{
            position: 'fixed',
            top: 'calc(env(safe-area-inset-top, 0px) + clamp(16px, 3vh, 26px))',
            left: 16,
            zIndex: 8,
            ...(prefersReduced
              ? { opacity: 1 }
              : { opacity: 0, animation: 'fadeIn 0.610s ease-out 0.377s forwards' }),
          }}
          className="flex items-center gap-1 py-4 px-4 text-slate-300/80 text-xs font-light tracking-wider hover:text-white transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          leave
        </button>
      )}

      {/* Guide text â€” upper portion */}
      {(
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 3,
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            paddingTop: 'clamp(68px, 12vh, 110px)', paddingBottom: 42,
            pointerEvents: 'none',
            background: 'linear-gradient(to bottom, rgba(3,7,18,0.85) 0%, rgba(3,7,18,0.4) 70%, transparent 100%)',
          }}
        >
          <p aria-hidden="true"
            style={{
              fontSize: 'clamp(1.4rem, 4vw, 2rem)',
              letterSpacing: '0.08em',
              textAlign: 'center',
              opacity: state.guideText ? 1 : 0,
              transform: state.guideText ? 'translateY(0)' : 'translateY(-6px)',
              transition: `opacity ${state.guideText ? GUIDE_TRANSITION.in : GUIDE_TRANSITION.out} ease, transform ${state.guideText ? GUIDE_TRANSITION.in : GUIDE_TRANSITION.out} ease`,
              lineHeight: 1.8, maxWidth: 440, padding: '0 26px',
              whiteSpace: 'pre-line',
              fontFamily: "'Josefin Sans', sans-serif",
              textShadow: TEXT_SHADOW,
            }}
            className={`font-extralight ${state.guideBright ? 'text-slate-200' : 'text-slate-300'}`}
          >
            {state.guideText}
          </p>
        </div>
      )}

      {/* Breath count */}
      {state.started && state.breathCount > 0 && !state.complete && (
        <div style={{ position: 'fixed', bottom: 'clamp(68px, 12vh, 110px)', left: 0, right: 0, zIndex: 3, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
          <p className="text-slate-300/80 text-xs font-light tracking-widest" style={{ transition: 'opacity 0.377s ease' }}>
            {state.breathCount} of {state.totalBreaths}
          </p>
        </div>
      )}

      {state.complete && !playing && (
        <AliveComplete onKeepBreathing={handleKeepBreathing} onJournal={handleJournal} onReturn={handleReturn} />
      )}

      {/* Free play â€” done button */}
      {playing && (
        <div style={{ position: 'fixed', bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)', left: 0, right: 0, zIndex: 8, display: 'flex', justifyContent: 'center' }}>
          <button onClick={() => setPlaying(false)} className="py-4 px-[10px] text-slate-300/80 text-xs font-light tracking-widest hover:text-slate-200/90 transition-colors" style={{ padding: '16px 26px' }}>done</button>
        </div>
      )}

      {exitTransition && (
        <ExitThreshold destination={exitTransition.destination} solfeggio={exitTransition.solfeggio} onNavigate={(route) => router.push(route)} />
      )}

      {/* Reduced motion fallback */}
      {prefersReduced && state.started && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="text-center">
            <div className="rounded-full mx-auto mb-4" style={{ width: 10, height: 10, background: 'rgba(148, 163, 184, 0.6)', boxShadow: '0 0 16px rgba(148, 163, 184, 0.2)' }} />
            <p className="text-slate-400 text-xs font-light tracking-widest">{state.breathCount} breaths</p>
          </div>
        </div>
      )}
    </div>
  );
}
