# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A personal website that serves as the owner's resume (replacing a traditional resume document). The audience is recruiters and hiring managers, so content clarity, fast load, and print/PDF-friendliness matter more than visual complexity.

Stack: TypeScript, React 19, Vite. No router, test runner, or linter yet.

## Commands

- `npm run dev` — dev server
- `npm run build` — typecheck (`tsc -b`) then production build to `dist/`
- `npm run typecheck` — typecheck only
- `npm run preview` — serve the production build

## Architecture

All resume content lives in `src/data/resume.ts` (typed `Resume` object). `src/App.tsx` renders it section by section using `src/components/Section.tsx`. To change resume content, edit only the data file; keep layout code free of hard-coded resume facts. `src/index.css` has light/dark theming via CSS variables and a `@media print` block so the page prints cleanly as a PDF.

Content in `resume.ts` was filled from `docs/이력서_20261008.pdf`. Home address, age and gender from the PDF are intentionally NOT published. The email and phone shown on the site are placeholders (example@example.com, 010-1234-5678), not the real ones from the PDF. Site language is Korean.

## Conventions

- Language: Korean-only for now (resume content is in Korean).
- Resume facts (employers, dates, titles, metrics) come only from the owner. Never invent or embellish content; use clearly marked placeholders when information is missing.
