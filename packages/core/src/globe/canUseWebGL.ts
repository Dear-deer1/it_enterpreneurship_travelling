/** True when a WebGL context can be created. Always false in jsdom (tests) so the globes simply do not render there. */
export function canUseWebGL(): boolean {
  if (typeof window === 'undefined' || /jsdom/i.test(navigator.userAgent)) return false;
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
