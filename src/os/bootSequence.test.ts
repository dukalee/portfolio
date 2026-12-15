import { describe, expect, test } from 'vitest'
import { initialPhase, nextPhase, phaseDuration, skipPhase } from './bootSequence'

const normal = { reduced: false, narrow: false }

describe('boot sequence', () => {
  test('a returning visitor starts at the desktop, a new one at boot', () => {
    expect(initialPhase(true)).toBe('desktop')
    expect(initialPhase(false)).toBe('boot')
  })

  test('nextPhase walks boot, hello, login, desktop and stays at desktop', () => {
    expect(nextPhase('boot')).toBe('hello')
    expect(nextPhase('hello')).toBe('login')
    expect(nextPhase('login')).toBe('desktop')
    expect(nextPhase('desktop')).toBe('desktop')
  })

  test('skipping never bypasses the Enter step', () => {
    expect(skipPhase('boot')).toBe('login')
    expect(skipPhase('hello')).toBe('login')
    expect(skipPhase('login')).toBe('login')
    expect(skipPhase('desktop')).toBe('desktop')
  })

  test('login and desktop have no timer', () => {
    expect(phaseDuration('login', normal)).toBeNull()
    expect(phaseDuration('desktop', normal)).toBeNull()
  })

  test('boot plus hello stays within 5 seconds, narrow is shorter, reduced is shortest', () => {
    const total = (o: { reduced: boolean; narrow: boolean }) => phaseDuration('boot', o)! + phaseDuration('hello', o)!
    expect(total(normal)).toBeLessThanOrEqual(5000)
    expect(total({ reduced: false, narrow: true })).toBeLessThan(total(normal))
    expect(total({ reduced: true, narrow: false })).toBeLessThan(total({ reduced: false, narrow: true }))
  })
})
