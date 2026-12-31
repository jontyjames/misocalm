/**
 * Ref for a heading that replaces what was on screen.
 * Moves the keyboard and screen reader to it, so nobody is left at the top of the page.
 * Use with tabIndex={-1}.
 */
export function focusOnMount(element) {
  element?.focus({ preventScroll: true });
}
