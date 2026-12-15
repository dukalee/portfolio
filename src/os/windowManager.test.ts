import { describe, expect, test } from 'vitest'
import { MENU_BAR_H, clampPosition, initialWindows, isNarrowViewport, windowSize, windowsReducer } from './windowManager'
import type { WindowsState } from './windowManager'
import type { SectionId } from './sections'

const vp = { w: 1280, h: 800 }
const open = (s: WindowsState, id: SectionId, single = false) =>
  windowsReducer(s, { type: 'open', id, viewport: vp, single })

describe('windowsReducer', () => {
  test('open adds a window with the highest z', () => {
    const s = open(open(initialWindows, 'resume'), 'projects')
    expect(s.windows).toHaveLength(2)
    expect(s.windows[1].z).toBeGreaterThan(s.windows[0].z)
  })

  test('open on an already-open section focuses it and does not duplicate', () => {
    const s = open(open(open(initialWindows, 'resume'), 'projects'), 'resume')
    expect(s.windows).toHaveLength(2)
    const exp = s.windows.find((w) => w.id === 'resume')!
    const sk = s.windows.find((w) => w.id === 'projects')!
    expect(exp.z).toBeGreaterThan(sk.z)
  })

  test('open with single:true replaces all other windows', () => {
    const s = open(open(initialWindows, 'resume'), 'lectures', true)
    expect(s.windows.map((w) => w.id)).toEqual(['lectures'])
  })

  test('new windows cascade by 28px from (120, 64)', () => {
    const s = open(open(initialWindows, 'resume'), 'projects')
    expect([s.windows[0].x, s.windows[0].y]).toEqual([120, 64])
    expect([s.windows[1].x, s.windows[1].y]).toEqual([148, 92])
  })

  test('focus raises z above all others', () => {
    let s = open(open(initialWindows, 'resume'), 'projects')
    s = windowsReducer(s, { type: 'focus', id: 'resume' })
    const exp = s.windows.find((w) => w.id === 'resume')!
    const sk = s.windows.find((w) => w.id === 'projects')!
    expect(exp.z).toBeGreaterThan(sk.z)
  })

  test('close removes only that window', () => {
    const s = windowsReducer(open(open(initialWindows, 'resume'), 'projects'), { type: 'close', id: 'resume' })
    expect(s.windows.map((w) => w.id)).toEqual(['projects'])
  })

  test('move clamps', () => {
    const s = windowsReducer(open(initialWindows, 'resume'), { type: 'move', id: 'resume', x: -9999, y: -9999, viewport: vp })
    expect([s.windows[0].x, s.windows[0].y]).toEqual([-(windowSize(vp).w - 80), MENU_BAR_H])
  })

  test('clamp action re-clamps every window after a viewport shrink', () => {
    let s = open(open(initialWindows, 'resume'), 'projects')
    s = windowsReducer(s, { type: 'move', id: 'projects', x: 1100, y: 700, viewport: vp })
    s = windowsReducer(s, { type: 'clamp', viewport: { w: 800, h: 500 } })
    for (const w of s.windows) {
      expect(w.x).toBeLessThanOrEqual(800 - 80)
      expect(w.y).toBeLessThanOrEqual(500 - 40)
    }
  })
})

describe('clampPosition', () => {
  test('keeps the title bar reachable', () => {
    expect(clampPosition(-9999, -9999, vp)).toEqual({ x: -(windowSize(vp).w - 80), y: MENU_BAR_H })
    expect(clampPosition(9999, 9999, vp)).toEqual({ x: 1280 - 80, y: 800 - 40 })
  })
})

describe('isNarrowViewport', () => {
  test('narrow below 768px wide or below 560px tall, desktop otherwise', () => {
    expect(isNarrowViewport({ w: 767, h: 900 })).toBe(true)
    expect(isNarrowViewport({ w: 1280, h: 559 })).toBe(true)
    expect(isNarrowViewport({ w: 844, h: 390 })).toBe(true)
    expect(isNarrowViewport({ w: 768, h: 560 })).toBe(false)
    expect(isNarrowViewport({ w: 1440, h: 900 })).toBe(false)
  })
})

describe('windowSize', () => {
  test('grows with the viewport between 720x480 and 1080x780', () => {
    expect(windowSize({ w: 1024, h: 768 })).toEqual({ w: 720, h: 538 })
    expect(windowSize({ w: 1440, h: 900 })).toEqual({ w: 893, h: 630 })
    expect(windowSize({ w: 3000, h: 2000 })).toEqual({ w: 1080, h: 780 })
    expect(windowSize({ w: 800, h: 560 })).toEqual({ w: 720, h: 480 })
  })
})
