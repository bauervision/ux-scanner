## Central development standards

Read and apply [Bauervision Development Standards](C:/Bauer/Bauervision-Standards/AGENTS.md)
and its referenced engineering, workflow, registry, operator, and applicable procedure
documents alongside these UX Scanner-specific instructions.

## Permanent port block

**UX Scanner contiguous port block: `5900–5907`** (registered in `C:\Bauer\Bauervision-Standards\applications.json`):

- `5901` (`+1`): Local development server (`pnpm dev`, binds `127.0.0.1:5901`).
- `5902` (`+2`): Agent testing and browser verification (`pnpm dev:test` / `pnpm start:test`, binds `127.0.0.1:5902`).
- `5903–5907` (`+3..+7`): Reserved for future Firebase Auth/Firestore emulators.

## Local-first data & security

- Workspace state lives in ignored `.ux-scanner-data/workspace.json` and local provider keys live in ignored `.ux-scanner-data/secrets.local.json` (server-only).
- Never expose `GEMINI_API_KEY` or `TAVILY_API_KEY` to client bundles.
- Desktop pages fit within `h-dvh` without page-level vertical or horizontal scrolling; internal panes scroll cleanly.
- Destructive actions use inline two-step `Cancel` / `Confirm` controls, never confirmation modals or browser dialogs.
