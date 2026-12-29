/**
 * Onboarding - Enter Your Sanctuary
 * Final screen — the promise fulfilled
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useAuthGuard, useReducedMotion } from '@/hooks';
import { userTriggerService } from '@/services';
import { Button, ProgressDots } from '@/components/ui';
import { Logo } from '@/components/composed';
import { OnboardingSkeleton } from '@/components/composed/skeletons';
import { ROUTES, STORAGE_KEYS } from '@/lib/constants';
import { track, EVENTS } from '@/lib/analytics';
import { GLASS_HIGHLIGHT_STYLE, PHI_LAYERS_STYLE, torusFlowStyle } from '@/lib/sacredGlass';

const TOTAL_ONBOARDING_STEPS = 6;
const CURRENT_STEP = 6;

export default function PlanPage() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { isAuthenticated, loading: authLoading } = useAuthGuard();
  const { user, profile, upsertProfile, refreshProfile } = useAuth();
  const [onboardingData, setOnboardingData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    track(EVENTS.ONBOARDING_STEP_VIEWED, { step: 'plan', step_number: 6 });
  }, []);

  // Reveal content after letter animation finishes (~1.6s) + pause
  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 3194);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.ONBOARDING_DATA);
    if (!raw) {
      router.push(ROUTES.ONBOARDING_ASSESSMENT);
      return;
    }
    setOnboardingData(JSON.parse(raw));
  }, [router]);

  const handleEnter = async () => {
    if (!onboardingData) return;

    setSaving(true);
    setSaveError(false);

    // Never replace a name we already have
    const displayName = onboardingData.name || profile?.name || 'Friend';

    try {
      // Save profile — always include onboarding_completed
      const profileData = {
        name: displayName,
        onboarding_completed: true,
      };
      if (onboardingData.impact) {
        profileData.impact_level = onboardingData.impact;
      }

      let profileResult = await upsertProfile(profileData);

      // If failed (possibly missing column), retry with just the essentials
      if (profileResult?.error) {
        console.warn('Profile save failed, trying minimal:', profileResult.error);
        profileResult = await upsertProfile({
          name: displayName,
          onboarding_completed: true,
        });
      }

      if (profileResult?.error) {
        console.error('Profile save failed:', profileResult.error);
        setSaveError(true);
        setSaving(false);
        return;
      }

      // Verify it saved
      const freshProfile = await refreshProfile();
      if (!freshProfile?.onboarding_completed) {
        console.warn('Onboarding save did not persist, retrying...');
        await upsertProfile({
          name: displayName,
          onboarding_completed: true,
        });
        await refreshProfile();
      }

      // Save triggers (non-blocking — don't let this prevent entry)
      if (user?.id && onboardingData.triggers && onboardingData.triggers.length > 0) {
        try {
          const { error } = await userTriggerService.saveUserTriggers(user.id, onboardingData.triggers);
          if (error) {
            console.warn('Trigger save failed:', error);
          }
        } catch (triggerErr) {
          console.warn('Trigger save error:', triggerErr);
        }
      }

      track(EVENTS.ONBOARDING_COMPLETED, {});

      // Clear localStorage
      localStorage.removeItem(STORAGE_KEYS.ONBOARDING_DATA);
      localStorage.removeItem(STORAGE_KEYS.PENDING_EMAIL);
      sessionStorage.setItem('misocalm_welcome_shown', 'true');
    } catch (err) {
      console.error('Error saving onboarding data:', err);
      setSaveError(true);
      setSaving(false);
      return;
    }

    router.push(ROUTES.DASHBOARD);
  };

  if (authLoading || !isAuthenticated || !onboardingData) {
    return <OnboardingSkeleton />;
  }

  return (
    <div className="min-h-screen flex flex-col px-6 py-8 relative" style={{ animation: prefersReduced ? 'none' : 'fadeIn 1.597s ease-out' }}>
      {/* Soft radial glow — lights coming on with content */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-[987ms] ease-in-out ${showContent ? 'opacity-100' : 'opacity-0'}`}
        style={{
          background: 'radial-gradient(ellipse at center 45%, rgba(139,92,246,0.12) 0%, rgba(34,211,238,0.06) 40%, transparent 70%)',
        }}
      />

      {/* Top bar — all dots complete */}
      <div className="relative z-10 flex items-center justify-between mb-6">
        <ProgressDots current={CURRENT_STEP} total={TOTAL_ONBOARDING_STEPS} />
      </div>

      {/* Content — centred */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
        {/* Encouragement — letter by letter */}
        <div className="flex items-center justify-center flex-wrap mb-10">
          {'You showed up for yourself'.split('').map((char, i) => (
            <span
              key={i}
              className={`text-xl sm:text-2xl text-white/80 ${prefersReduced ? '' : 'opacity-0'}`}
              style={{
                fontFamily: "'Josefin Sans', sans-serif",
                fontWeight: 200,
                textShadow: '0 0 20px rgba(139,92,246,0.4), 0 0 40px rgba(139,92,246,0.15)',
                animation: prefersReduced ? 'none' : `fadeIn 0.377s ease-out ${0.377 + i * 0.034}s forwards`,
                width: char === ' ' ? '0.4em' : undefined,
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </div>

        {/* Everything below fades in together after letter animation */}
          <div className={`transition-opacity duration-[1597ms] ease-in-out ${showContent ? 'opacity-100' : 'opacity-0'}`}>

          {/* Logo */}
          <div className="mb-10 flex justify-center">
            <Logo size="xl" />
          </div>
          {/* Header */}
          <h1
            className="text-[2rem] text-white mb-3"
            style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200, letterSpacing: '0.06em' }}
          >
            Your sanctuary is ready
          </h1>

          <p className="text-lg text-white/70 font-light leading-relaxed mb-3">
            A companion for living with misophonia
          </p>
          <p className="text-lg text-indigo-300 font-light mb-6">
            All here for you
          </p>

          <div className="relative flex justify-center my-6">
            <button
              onClick={handleEnter}
              disabled={saving}
              className="relative overflow-hidden w-64 py-4 px-8 rounded-full border border-white/[0.25] backdrop-blur-2xl active:scale-[0.98] hover:border-white/40 transition-all duration-[233ms] cursor-pointer"
              style={{
                background: `linear-gradient(160deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.05) 30%, rgba(99,102,241,0.12) 100%)`,
                boxShadow: `inset 0 1px 0 0 rgba(255,255,255,0.2), inset 0 -1px 0 0 rgba(255,255,255,0.04), 0 0 40px rgba(99,102,241,0.25), 0 0 80px rgba(99,102,241,0.1), 0 8px 32px rgba(0,0,0,0.3)`,
                animation: 'solfeggio-breathe-528 5.28s ease-in-out infinite',
              }}
            >
              <div className="absolute inset-x-0 top-0 h-[1px] pointer-events-none" style={{ background: 'linear-gradient(90deg, transparent 10%, rgba(255,255,255,0.6) 50%, transparent 90%)' }} />
              <div className="absolute inset-0 pointer-events-none" style={PHI_LAYERS_STYLE} />
              <div className="absolute inset-0 pointer-events-none" style={torusFlowStyle('indigo')} />
              <span
                aria-live="polite"
                className="relative z-10 font-light text-white text-base"
                style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200, textShadow: '0 0 12px rgba(255,255,255,0.3), 0 0 34px rgba(99,102,241,0.2)' }}
              >
                {saving ? 'Opening sanctuary...' : 'Enter MisoCalm'}
              </span>
            </button>
          </div>
          {saveError && (
            <div className="text-center mt-4">
              <p className="text-sm text-slate-300 font-light mb-3">
                Something went wrong. Please try again.
              </p>
              <Button onClick={handleEnter} variant="secondary" size="md">
                Try again
              </Button>
            </div>
          )}

          </div>
      </div>

      {/* Disclaimer — footer, fades in with content */}
      <div className={`relative z-10 text-center pb-4 transition-opacity duration-[1597ms] ease-in-out ${showContent ? 'opacity-100' : 'opacity-0'}`}>
        <p className="text-xs text-slate-300 font-light">
          MisoCalm is a wellness tool, not a substitute for professional support
        </p>
      </div>
    </div>
  );
}
