/**
 * Crisis lines, in one place. Used by CrisisModal and /resources.
 * public/offline.html repeats them, because it has to work with nothing else loaded.
 * Check every number against the service's own website before changing it.
 */
export const CRISIS_LINES = [
  { id: 'us', label: '988 Suicide & Crisis Lifeline (US)', detail: 'Call or text 988', href: 'tel:988' },
  { id: 'uk-ie', label: 'Samaritans 116 123 (UK/IE)', detail: 'Call 116 123', href: 'tel:116123' },
  { id: 'au', label: 'Lifeline 13 11 14 (AU)', detail: 'Call 13 11 14', href: 'tel:131114' },
  { id: 'nz', label: 'Need to Talk? 1737 (NZ)', detail: 'Call or text 1737', href: 'tel:1737' },
];

export const CRISIS_TEXT_LINE = 'Text HOME to 741741 for Crisis Text Line (US)';

export const HELPLINE_FINDER_URL = 'https://findahelpline.com';
