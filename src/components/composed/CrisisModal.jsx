/**
 * CrisisModal - Safety-critical support modal for intensity >= 9
 * Provides crisis helpline, in-app support, and continue options
 */

'use client';

import { Heart, Phone } from 'lucide-react';
import { Modal, Button } from '@/components/ui';
import { CRISIS_LINES, CRISIS_TEXT_LINE } from '@/lib/crisisLines';

export default function CrisisModal({ isOpen, onContinue, onGetSupport, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" showClose={false} label="Support is here">
      <div className="text-center py-4">
        <div className="w-16 h-16 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto mb-4">
          <Heart aria-hidden="true" className="w-8 h-8 text-rose-400" />
        </div>

        <h2
          className="text-xl text-white mb-3"
          style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
        >
          We're here for you
        </h2>

        <p className="text-slate-300 font-light mb-6 text-sm leading-relaxed">
          You're going through something really difficult right now.
          Would you like some support?
        </p>

        <div className="space-y-3">
          {/* Crisis helplines */}
          <div className="space-y-2">
            {CRISIS_LINES.map((line, i) => (
              <a
                key={line.id}
                href={line.href}
                className={`flex items-center justify-center gap-2 w-full min-h-[44px] rounded-xl border font-light transition-colors ${
                  i === 0
                    ? 'py-3 text-sm bg-rose-500/20 border-rose-500/30 text-rose-300 hover:bg-rose-500/30'
                    : 'py-2.5 text-sm bg-rose-500/10 border-rose-500/20 text-rose-300 hover:bg-rose-500/20'
                }`}
              >
                <Phone className={i === 0 ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
                {line.label}
              </a>
            ))}
            <p className="text-sm text-slate-300 font-light text-center pt-1">
              {CRISIS_TEXT_LINE}
            </p>
          </div>

          {/* In-app support */}
          <Button onClick={onGetSupport} className="w-full" size="lg">
            Get in-app support
          </Button>

          {/* Continue without support */}
          <button
            onClick={onContinue}
            className="w-full text-sm text-slate-300 hover:text-white transition-colors font-light py-3"
          >
            Let me breathe through this
          </button>
        </div>
      </div>
    </Modal>
  );
}
