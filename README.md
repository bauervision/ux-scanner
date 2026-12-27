# UX Scanner

> Discover emerging and battle-tested UX best practices, ask real-world UX questions, and spin up live interactive test projects in seconds.

UX Scanner is a RADAR-inspired UX research intelligence studio built for evaluating UX principles and rapidly testing them before shipping them into your own applications.

## Core capabilities

- **UX Discovery Scanner**: Runs structured 4-stage research cycles (`plan → retrieve → evaluate → recommend`) with an inspectable Research Trace, live web citations (Gemini Google Search grounding + optional Tavily), and portfolio-aware applicability.
- **Battle-Hardened UX Q&A ("Ask UX")**: Ask UX design or interaction questions and get direct, opinionated answers backed by real-world product examples (Linear, Stripe, Figma, Vercel, Notion, Apple HIG, etc.), tradeoffs, anti-patterns, and WCAG checklists.
- **UX Pattern Library**: Track both emerging UX innovations and timeless industry-tested principles with evaluation states (`New`, `Evaluating`, `Adopt`, `Watch`, `Dismissed`).
- **Sandbox Lab & Test Project Spawner**:
  - Instant live interactive A/B prototypes ("Before / Conventional" vs. "After / UX Principle") inside an isolated preview iframe with Desktop/Tablet/Mobile viewports and live code editing.
  - One-click **Download Runnable Starter (`.zip`)** (Vite + React + TypeScript + `UX-BRIEF.md`).
  - One-click **Scaffold Local Project** into a standalone local folder (default `C:\dev\ux-sandboxes\<slug>`).
  - One-click **Copy AI Agent Brief** to apply the pattern directly inside your own apps.

## Getting started

```bash
pnpm install
cp .env.example .env.local   # optional: add GEMINI_API_KEY (or configure in Settings)
pnpm dev                     # http://127.0.0.1:5901
```

## Scripts

| Script          | Purpose                                                                              |
| --------------- | ------------------------------------------------------------------------------------ |
| `pnpm dev`      | Start local development server on `127.0.0.1:5901`                                   |
| `pnpm dev:test` | Start agent test server on `127.0.0.1:5902`                                          |
| `pnpm verify`   | Run ESLint → TypeScript (`tsc --noEmit`) → Prettier check → Next.js production build |
| `pnpm test`     | Run Vitest unit test suite                                                           |
