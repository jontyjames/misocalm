/**
 * Cosmic Layout
 * Persistent starfield + nebula background shared across
 * welcome page and onboarding flow. Stays stable during navigation.
 */

'use client';

import { Starfield } from '@/components/composed';
import { ErrorBoundary } from '@/components/ErrorBoundary';

function CosmicErrorFallback({ reset }) {
  return (
    <div role="alert" aria-live="assertive" className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-sm text-center">
        <p className="text-xl text-white mb-3" style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}>Something went wrong</p>
        <p className="text-sm text-slate-400 font-light mb-6">
          Nothing you shared is lost. Take a breath, then try again.
        </p>
        <button
          onClick={reset}
          className="px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-light transition-colors text-sm"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export default function CosmicLayout({ children }) {
  return (
    <div className="min-h-screen w-full bg-void-black relative overflow-x-clip">
      {/* Nebula glow effects — own overflow container so they don't cause scrollbar */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 bg-nebula-indigo" />
        <div className="absolute bottom-0 left-0 w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 bg-nebula-cyan" />
      </div>

      <Starfield />

      <div className="relative z-10 min-h-screen flex justify-center safe-area-top">
        <main id="main-content" className="w-full sm:max-w-md min-h-screen relative">
          <ErrorBoundary fallback={(props) => <CosmicErrorFallback {...props} />}>
            {children}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
