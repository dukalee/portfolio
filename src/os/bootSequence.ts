export type Phase = 'laptop' | 'boot' | 'hello' | 'login' | 'desktop'

export const SEEN_KEY = 'mac-portfolio-seen'

const ORDER: Phase[] = ['laptop', 'boot', 'hello', 'login', 'desktop']

export function initialPhase(seenThisSession: boolean): Phase {
  return seenThisSession ? 'desktop' : 'laptop'
}

export function nextPhase(p: Phase): Phase {
  return ORDER[Math.min(ORDER.indexOf(p) + 1, ORDER.length - 1)]
}

// Skipping the animation lands on the login screen: the visitor still presses Enter.
export function skipPhase(p: Phase): Phase {
  return p === 'boot' || p === 'hello' ? 'login' : p
}

const DURATIONS = {
  normal: { boot: 2200, hello: 2400 },
  narrow: { boot: 1400, hello: 1600 },
  reduced: { boot: 300, hello: 300 },
}

export function phaseDuration(p: Phase, opts: { reduced: boolean; narrow: boolean }): number | null {
  if (p !== 'boot' && p !== 'hello') return null
  const set = opts.reduced ? DURATIONS.reduced : opts.narrow ? DURATIONS.narrow : DURATIONS.normal
  return set[p]
}
