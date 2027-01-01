/**
 * MandalaGuide â€” orchestrates the full Mandala experience
 *
 * Touch-based generative sacred geometry. Every touch creates
 * radially symmetric forms. You cannot make it ugly.
 * Same architectural pattern as ImpermanenceGuide.
 */

'use client';

import { useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { useReducedMotion } from '@/hooks';
import { ROUTES, STORAGE_KEYS } from '@/lib/constants';
import { spokenGuide } from '@/lib/spokenGuide';
import { CHECK_IN_SOURCE, buildCheckInRoute, getCheckInOriginFromRouteContext } from '@/lib/checkInContext';
import { getContextualBackRoute } from '@/lib/routeContext';
import MandalaCanvas from './MandalaCanvas';
import ColourRibbon from './ColourRibbon';
import SymmetrySelector from './SymmetrySelector';
import useMandalaState from './useMandalaState';
import ExitThreshold from './ExitThreshold';

export default function MandalaGuide() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const state = useMandalaState();
  const [customColor, setCustomColor] = useState(null);
  const [freeSymmetry, setFreeSymmetry] = useState(11);
  const [exitTransition, setExitTransition] = useState(null);
  const backRoute = getContextualBackRoute(searchParams, ROUTES.TOOLS);
  const checkInOrigin = getCheckInOriginFromRouteContext(searchParams);

  const handleTouch = useCallback((touchData) => {
    state.processTouchEvent(touchData);
  }, [state.processTouchEvent]);

  const handleLeave = useCallback(() => {
    state.clearSeqTimer();
    router.push(backRoute);
  }, [backRoute, state.clearSeqTimer, router]);

  const handleReturn = useCallback(() => {
    state.clearSeqTimer();
    setExitTransition({ destination: ROUTES.DASHBOARD, solfeggio: 'violet' });
  }, [state.clearSeqTimer]);

  const handleJournal = useCallback(() => {
    state.clearSeqTimer();
    setExitTransition({ destination: buildCheckInRoute(CHECK_IN_SOURCE.MANDALA, checkInOrigin), solfeggio: 'violet' });
  }, [checkInOrigin, state.clearSeqTimer]);

  const activeSymmetry = state.freePlay ? freeSymmetry : state.symmetry;

  return (
    <div style={{ background: '#030712', minHeight: '100dvh' }}>
      {/* The same words, spoken as they change */}
      <p className="sr-only" role="status">{spokenGuide(state.guideText)}</p>

      {/* Canvas always renders */}
      <MandalaCanvas
        symmetry={activeSymmetry}
        showYouDot={state.showYouDot}
        customColor={state.freePlay ? customColor : null}
        onTouch={handleTouch}
      />

      {/* Prompt screen (overlays everything, fades out on enter) */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#030712',
          transition: 'opacity 1.597s ease, visibility 1.597s ease',
          ...(state.started ? { opacity: 0, visibility: 'hidden', pointerEvents: 'none' } : {}),
        }}
      >
        <p
          className="tracking-widest text-slate-200"
          style={{
            fontSize: 'clamp(1.2rem, 3vw, 1.6rem)',
            fontFamily: "'Josefin Sans', sans-serif",
            fontWeight: 200,
            marginBottom: 10,
            opacity: 0,
            animation: 'fadeInUp 1.597s ease-out 0.610s forwards',
          }}
        >
          {state.isFirstVisit ? 'A small creation' : 'Mandala'}
        </p>

        <div
          style={{
            fontSize: 'clamp(0.8rem, 1.8vw, 0.9rem)',
            letterSpacing: '0.06em',
            marginBottom: 42,
            opacity: 0,
            animation: 'fadeInUp 1.597s ease-out 0.987s forwards',
            textAlign: 'center',
            lineHeight: 1.8,
            maxWidth: 340,
            padding: '0 26px',
          }}
          className="font-extralight text-slate-400"
        >
          {state.isFirstVisit ? (
            <span className="block">about touch, and what is already whole</span>
          ) : (
            <>
              <span className="block">Welcome back.</span>
              <span className="block mt-2">Same centre. Your hands remember.</span>
              {state.visits > 0 && (
                <span className="block mt-4 text-slate-300/80 text-xs">
                  visit {state.visits + 1}
                </span>
              )}
            </>
          )}
        </div>

        <button
          onClick={state.enter}
          style={{
            fontFamily: "'Josefin Sans', sans-serif",
            fontSize: '0.9rem',
            letterSpacing: '0.12em',
            border: '1px solid rgba(165, 180, 252, 0.25)',
            background: 'rgba(165, 180, 252, 0.04)',
            padding: '16px 42px',
            borderRadius: 999,
            cursor: 'pointer',
            opacity: 0,
            animation: 'fadeInUp 1.597s ease-out 1.597s forwards',
            transition: 'all 0.377s ease',
            color: '#e2e8f0',
          }}
          className="font-extralight hover:bg-indigo-300/10 hover:border-indigo-300/40"
        >
          {state.isFirstVisit ? 'Begin' : 'Enter'}
        </button>
      </div>

      {/* Exit button â€” always available once started */}
      {state.started && (
        <button
          onClick={handleLeave}
          aria-label="Leave experience"
          style={{
            position: 'fixed',
            top: 'calc(env(safe-area-inset-top, 0px) + clamp(16px, 3vh, 26px))',
            left: 16,
            zIndex: 8,
            opacity: 0,
            animation: 'fadeIn 0.610s ease-out 0.377s forwards',
          }}
          className="flex items-center gap-1 py-4 px-4 text-slate-300/80 text-xs font-light tracking-wider hover:text-white transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          leave
        </button>
      )}

      {/* Guide text (upper third of screen â€” words first, visual supports) */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: 'clamp(68px, 12vh, 110px)',
          paddingBottom: 42,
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
            transition: 'opacity 0.987s ease, transform 0.987s ease, color 0.987s ease',
            lineHeight: 1.8,
            maxWidth: 440,
            padding: '0 26px',
            whiteSpace: 'pre-line',
            fontFamily: "'Josefin Sans', sans-serif",
            textShadow: '0 0 16px rgba(3,7,18,0.8), 0 0 42px rgba(3,7,18,0.5)',
          }}
          className={`font-extralight ${state.guideBright ? 'text-slate-200' : 'text-slate-300'}`}
        >
          {state.guideText}
        </p>
      </div>

      {/* Free play controls */}
      {state.freePlay && (
        <>
          <SymmetrySelector value={freeSymmetry} onChange={setFreeSymmetry} />
          <ColourRibbon
            onChange={setCustomColor}
            showHint={state.visits === 2}
            storageKey={STORAGE_KEYS.MANDALA_HUE}
          />
          <div
            style={{
              position: 'fixed',
              bottom: 10,
              left: 0,
              right: 0,
              zIndex: 5,
              display: 'flex',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <button
              onClick={handleJournal}
              className="py-4 px-[10px] text-slate-300/80 text-xs font-light tracking-widest
                         hover:text-slate-200/90 transition-colors"
              style={{ transition: 'color 0.377s ease' }}
            >
              reflect in your journal
            </button>
            <button
              onClick={handleReturn}
              className="py-4 px-[10px] text-slate-300/80 text-xs font-light tracking-widest
                         hover:text-slate-200/90 transition-colors"
              style={{ transition: 'color 0.377s ease' }}
            >
              done
            </button>
          </div>
        </>
      )}

      {/* Exit threshold â€” soft transition out */}
      {exitTransition && (
        <ExitThreshold
          destination={exitTransition.destination}
          solfeggio={exitTransition.solfeggio}
          onNavigate={(route) => router.push(route)}
        />
      )}

      {/* Reduced motion fallback */}
      {prefersReduced && state.started && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 1,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div className="text-center">
            <div
              className="rounded-full mx-auto mb-4"
              style={{
                width: 10, height: 10,
                background: 'rgba(226, 232, 240, 0.6)',
                boxShadow: '0 0 20px rgba(226, 232, 240, 0.2)',
              }}
            />
            <p className="text-slate-400 text-xs font-light tracking-widest">you</p>
          </div>
        </div>
      )}
    </div>
  );
}
