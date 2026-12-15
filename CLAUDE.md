# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A personal portfolio site that looks and behaves like a Mac.

- On load, a macOS-style boot screen appears: logo with a loading bar.
- The boot screen hands off to a desktop. Resume, projects and other portfolio sections are desktop icons.
- Clicking an icon opens a new Finder-style window with that section's content. Windows are layered, so several can be open at once.

The old single-page resume UI is being replaced entirely, not extended. Do not carry its layout, styling or scroll-reveal code forward.

Stack: TypeScript, React 19, Vite. No router or linter yet; Vitest covers the pure logic.

## Design

`DESIGN.md` is the visual reference (Apple design tokens: colors, typography, radii, spacing, components). Follow it for UI work and prefer its tokens over ad-hoc values.

## Commands

- `npm run dev` — dev server
- `npm run build` — typecheck (`tsc -b`) then production build to `dist/`
- `npm run typecheck` — typecheck only
- `npm test` — unit tests (Vitest)
- `npm run preview` — serve the production build

## Architecture

- Content lives in `src/data/resume.ts` (typed `Resume` object). UI code stays free of hard-coded content.
- `src/App.tsx` runs the start-up phases (boot, hello, login, desktop). Phase logic is in `src/os/bootSequence.ts`.
- `src/os/` holds the desktop: `Desktop.tsx` (state via `windowsReducer` in `windowManager.ts`), `MenuBar`, `DesktopIcons`, `Dock`, `Window` (draggable, red button closes), and `windows/` (one component per section, wired in `windows/index.tsx`).
- AI, Unity and algorithm windows use `windows/ProjectGallery.tsx`: a Photos-style thumbnail grid, and an overview (media, title, description, facts, action) when one is opened. Descriptions are optional `description` fields in `resume.ts` written by the owner; the UI shows "설명 준비 중" while empty. The algorithm document viewer (`DocModal` on `PopupShell`) stays a modal above the windows.
- Below 768px windows are full screen, one at a time, and dragging is off.
- Pure logic (`windowManager`, `bootSequence`) is unit-tested with Vitest (`npm test`). UI is checked in the browser.
- Design docs and plans live in `docs/superpowers/` (git-ignored).

## Conventions

- Site language: Korean.
- Content facts (employers, dates, titles, metrics) come only from the owner. Never invent or embellish; use clearly marked placeholders when information is missing.
- Carried over from the old setup (drop if no longer wanted): email and phone in `resume.ts` are placeholders, and home address, age and gender are intentionally not published.
