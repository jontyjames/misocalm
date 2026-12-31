/**
 * LogFormContainer - Trigger log form with per-trigger intensity
 * Each selected trigger expands into a sacred glass card with its own slider
 * Environment replaces source. Completable in under 10 seconds.
 */

'use client';

import { useState, useMemo } from 'react';
import { Plus, X, ChevronDown, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useReducedMotion, useUserTriggers, useLogForm } from '@/hooks';
import { TIME_OF_DAY_OPTIONS, BODY_RESPONSE_OPTIONS } from '@/hooks/useLogForm';
import { Button, TriggerChips, PageHeader, Skeleton } from '@/components/ui';
import { ExpandingTriggerCard, CrisisModal } from '@/components/composed';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ROUTES, ENVIRONMENT_OPTIONS } from '@/lib/constants';
import { CRISIS_LINES } from '@/lib/crisisLines';

export default function LogFormContainer() {
  const router = useRouter();
  const { user } = useAuth();
  const prefersReduced = useReducedMotion();
  const { triggers: userTriggers, loading: triggersLoading, isUsingDefaults, addCustomTrigger } = useUserTriggers(user?.id);

  const {
    triggerEntries, toggleTrigger, setTriggerIntensity,
    environment, setEnvironment,
    timeOfDay, setTimeOfDay,
    bodyResponses, toggleBodyResponse,
    notes, setNotes,
    handleSave, handleCrisisContinue, handleCrisisSupport,
    saving, error, showCrisisModal, setShowCrisisModal,
  } = useLogForm(user?.id);

  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customTrigger, setCustomTrigger] = useState('');
  const [addedMessage, setAddedMessage] = useState(null);
  const [customError, setCustomError] = useState(null);
  const [showBody, setShowBody] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  const selectedNames = Object.keys(triggerEntries);
  const unselected = userTriggers.filter(t => !selectedNames.includes(t));
  const maxIntensity = useMemo(
    () => selectedNames.length > 0 ? Math.max(...Object.values(triggerEntries)) : 0,
    [triggerEntries, selectedNames.length]
  );
  const showSupportNudge = maxIntensity >= 7 && maxIntensity < 9;

  const handleAddCustom = async () => {
    const trimmed = customTrigger.trim();
    if (!trimmed) return;
    const result = await addCustomTrigger(trimmed);
    if (result?.error) {
      setCustomError(result.error);
      return;
    }
    toggleTrigger(trimmed);
    setCustomTrigger('');
    setShowCustomInput(false);
    setAddedMessage('Added to your sounds');
    setTimeout(() => setAddedMessage(null), 1597);
  };

  return (
    <div className="px-6 py-8 pb-32" style={{ animation: prefersReduced ? 'none' : 'fadeIn 0.61s ease-out' }}>
      <PageHeader title="Log a moment" backHref={ROUTES.JOURNAL} className="mb-8" />

      {/* 1. Triggers — selected as expanding cards, unselected as chips */}
      <section className="mb-[26px]">
        <h2 className="text-sm text-slate-300 font-light mb-[10px]">What sounds affected you?</h2>

        {isUsingDefaults && !triggersLoading && (
          <p className="text-xs text-slate-400 font-light mb-[10px]"
             style={{ animation: prefersReduced ? 'none' : 'fadeIn 0.377s ease-out' }}>
            These are common sound sensitivities. You can personalise them in your profile.
          </p>
        )}

        {triggersLoading ? (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} width={`${[88, 110, 72, 96, 80][i]}px`} height="34px" rounded="rounded-full" />
            ))}
          </div>
        ) : (
          <>
            {/* Selected triggers as expanding cards */}
            {selectedNames.length > 0 && (
              <div className="space-y-[10px] mb-[10px]">
                {selectedNames.map(name => (
                  <ExpandingTriggerCard
                    key={name}
                    name={name}
                    intensity={triggerEntries[name]}
                    onIntensityChange={setTriggerIntensity}
                    onRemove={toggleTrigger}
                  />
                ))}
              </div>
            )}

            {/* Unselected triggers as chips */}
            <TriggerChips
              items={unselected}
              selected={[]}
              onToggle={toggleTrigger}
              searchable
            />
          </>
        )}

        {/* Add custom trigger */}
        <div className="flex justify-center mt-3">
          {showCustomInput ? (
            <div className="flex items-center gap-2" style={{ animation: prefersReduced ? 'none' : 'fadeIn 0.377s ease-out' }}>
              <input
                type="text"
                value={customTrigger}
                onChange={(e) => { setCustomTrigger(e.target.value); setCustomError(null); }}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
                placeholder="Type a sound..."
                aria-label="Custom trigger name"
                maxLength={50}
                autoFocus
                className="min-w-0 px-4 py-2 rounded-full text-base font-light bg-slate-800/50 border border-slate-700/50 text-white placeholder-slate-500 focus:border-indigo-500/50 focus:outline-none"
              />
              <button onClick={handleAddCustom} aria-label="Add custom trigger" className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-indigo-500/30 border border-indigo-400/50 text-white">
                <Plus className="w-4 h-4" />
              </button>
              <button onClick={() => { setShowCustomInput(false); setCustomTrigger(''); setCustomError(null); }} aria-label="Cancel" className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-slate-800/50 border border-slate-700/50 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowCustomInput(true)}
              className="min-h-[44px] flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300 transition-colors font-light"
            >
              <Plus className="w-3.5 h-3.5" />
              Add your own
            </button>
          )}
        </div>

        {customError && (
          <p role="alert" className="text-sm text-slate-300 font-light text-center mt-2">{customError}</p>
        )}

        {/* Added confirmation */}
        {addedMessage && (
          <p role="status" className="text-sm text-indigo-400 font-light text-center mt-2"
             style={{ animation: prefersReduced ? 'none' : 'fadeIn 0.377s ease-out' }}>
            {addedMessage}
          </p>
        )}
      </section>

      {/* Support nudge for intensity 7-8 (gentler than crisis modal at 9+) */}
      {showSupportNudge && (
        <button
          onClick={() => router.push(ROUTES.RESOURCES)}
          className="w-full flex items-center gap-3 p-4 rounded-xl border border-violet-500/20 mb-[26px] text-left transition-all duration-[233ms] hover:border-violet-500/30"
          style={{
            background: 'linear-gradient(160deg, rgba(139,92,246,0.08) 0%, rgba(139,92,246,0.03) 100%)',
            animation: prefersReduced ? 'none' : 'fadeIn 0.377s ease-out',
          }}
        >
          <Heart className="w-4 h-4 text-violet-400 shrink-0" />
          <p className="text-sm text-slate-200 font-light">
            That sounds really difficult. Support is here if you need it.
          </p>
        </button>
      )}

      {/* 2. Environment (replaces Source) */}
      <section className="mb-[26px]">
        <h2 className="text-sm text-slate-300 font-light mb-[10px]">Where were you?</h2>
        <TriggerChips
          items={ENVIRONMENT_OPTIONS}
          selected={environment}
          onToggle={setEnvironment}
          multiSelect={false}
        />
      </section>

      {/* 3. Time of day */}
      <section className="mb-[26px]">
        <h2 className="text-sm text-slate-300 font-light mb-[10px]">When?</h2>
        <TriggerChips
          items={TIME_OF_DAY_OPTIONS}
          selected={timeOfDay}
          onToggle={setTimeOfDay}
          multiSelect={false}
        />
      </section>

      {/* 4. Body response (optional, expandable) */}
      <section className="mb-[26px]">
        <button
          onClick={() => setShowBody(!showBody)}
          aria-expanded={showBody}
          className="min-h-[44px] flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 transition-colors font-light"
        >
          <ChevronDown className={`w-4 h-4 transition-transform duration-[233ms] ${showBody ? 'rotate-180' : ''}`} />
          Notice your body...
        </button>
        {showBody && (
          <div className="mt-3" style={{ animation: prefersReduced ? 'none' : 'fadeIn 0.377s ease-out' }}>
            <p className="text-xs text-slate-300 font-light mb-3">How did your body respond?</p>
            <TriggerChips
              items={BODY_RESPONSE_OPTIONS}
              selected={bodyResponses}
              onToggle={toggleBodyResponse}
            />
          </div>
        )}
      </section>

      {/* 5. Notes (optional, expandable) */}
      <section className="mb-[26px]">
        {showNotes ? (
          <div style={{ animation: prefersReduced ? 'none' : 'fadeIn 0.377s ease-out' }}>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything you want to capture..."
              aria-label="Notes"
              rows={3}
              autoFocus
              className="w-full px-4 py-3 rounded-xl text-base font-light bg-slate-800/50 border border-slate-700/50 text-white placeholder-slate-500 focus:border-indigo-500/50 focus:outline-none resize-none"
            />
          </div>
        ) : (
          <button
            onClick={() => setShowNotes(true)}
            className="min-h-[44px] text-sm text-slate-300 hover:text-slate-200 transition-colors font-light"
          >
            Add a note...
          </button>
        )}
      </section>

      {/* Error display (slate-300, not alarming) */}
      {error && (
        <p role="alert" className="text-sm text-slate-300 font-light mb-4"
           style={{ animation: prefersReduced ? 'none' : 'fadeIn 0.377s ease-out' }}>
          {typeof error === 'string' ? error : (error.message || 'Something went wrong. Your data is safe.')}
        </p>
      )}

      {/* Fixed save button */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/95 to-transparent safe-area-bottom">
        <Button
          onClick={() => handleSave()}
          loading={saving}
          disabled={selectedNames.length === 0}
          className="w-full"
          size="lg"
        >
          Save entry
        </Button>
      </div>

      {/* Crisis Modal — wrapped in ErrorBoundary so the helplines are always accessible */}
      <ErrorBoundary fallback={() => (
        <div role="alert" className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80">
          <div className="text-center max-w-sm">
            <p className="text-white font-light mb-4">If you are in crisis, please reach out for support.</p>
            {CRISIS_LINES.map((line) => (
              <a
                key={line.id}
                href={line.href}
                className="flex items-center justify-center min-h-[44px] px-6 py-3 mb-2 rounded-full bg-rose-600 text-white text-sm font-light"
              >
                {line.label}
              </a>
            ))}
          </div>
        </div>
      )}>
        <CrisisModal
          isOpen={showCrisisModal}
          onContinue={handleCrisisContinue}
          onGetSupport={handleCrisisSupport}
          onClose={() => setShowCrisisModal(false)}
        />
      </ErrorBoundary>
    </div>
  );
}
