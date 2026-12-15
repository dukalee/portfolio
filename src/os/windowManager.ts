import type { SectionId } from './sections'

export interface Viewport { w: number; h: number }
export interface OsWindow { id: SectionId; x: number; y: number; z: number }
export interface WindowsState { windows: OsWindow[]; topZ: number }

// Windows scale with the screen: 62% of the width and 70% of the height, within 720x480 and 1080x780.
export function windowSize(v: Viewport): { w: number; h: number } {
  return {
    w: Math.min(1080, Math.max(720, Math.round(v.w * 0.62))),
    h: Math.min(780, Math.max(480, Math.round(v.h * 0.7))),
  }
}
export const MENU_BAR_H = 28
const GRAB_W = 80 // horizontal sliver that must stay on screen
const GRAB_H = 40 // vertical room kept below a window's top edge
const CASCADE = 28
const ORIGIN = { x: 120, y: 64 }

// Small screens (phones, short landscape windows) get one full-screen window at a time.
export const NARROW_BELOW_W = 768
export const NARROW_BELOW_H = 560
export const isNarrowViewport = (v: Viewport): boolean => v.w < NARROW_BELOW_W || v.h < NARROW_BELOW_H

export const initialWindows: WindowsState = { windows: [], topZ: 0 }

export type WindowAction =
  | { type: 'open'; id: SectionId; viewport: Viewport; single: boolean }
  | { type: 'focus'; id: SectionId }
  | { type: 'close'; id: SectionId }
  | { type: 'move'; id: SectionId; x: number; y: number; viewport: Viewport }
  | { type: 'clamp'; viewport: Viewport }

// Keeps the title bar reachable so a window can never be lost off-screen.
export function clampPosition(x: number, y: number, viewport: Viewport): { x: number; y: number } {
  return {
    x: Math.min(Math.max(x, -(windowSize(viewport).w - GRAB_W)), viewport.w - GRAB_W),
    y: Math.min(Math.max(y, MENU_BAR_H), viewport.h - GRAB_H),
  }
}

function focus(state: WindowsState, id: SectionId): WindowsState {
  const topZ = state.topZ + 1
  return { topZ, windows: state.windows.map((w) => (w.id === id ? { ...w, z: topZ } : w)) }
}

export function windowsReducer(state: WindowsState, action: WindowAction): WindowsState {
  switch (action.type) {
    case 'open': {
      if (action.single) {
        const topZ = state.topZ + 1
        const pos = clampPosition(ORIGIN.x, ORIGIN.y, action.viewport)
        return { topZ, windows: [{ id: action.id, ...pos, z: topZ }] }
      }
      if (state.windows.some((w) => w.id === action.id)) return focus(state, action.id)
      const topZ = state.topZ + 1
      const n = state.windows.length
      const pos = clampPosition(ORIGIN.x + CASCADE * n, ORIGIN.y + CASCADE * n, action.viewport)
      return { topZ, windows: [...state.windows, { id: action.id, ...pos, z: topZ }] }
    }
    case 'focus':
      return focus(state, action.id)
    case 'close':
      return { ...state, windows: state.windows.filter((w) => w.id !== action.id) }
    case 'move': {
      const pos = clampPosition(action.x, action.y, action.viewport)
      return { ...state, windows: state.windows.map((w) => (w.id === action.id ? { ...w, ...pos } : w)) }
    }
    case 'clamp':
      return { ...state, windows: state.windows.map((w) => ({ ...w, ...clampPosition(w.x, w.y, action.viewport) })) }
  }
}
