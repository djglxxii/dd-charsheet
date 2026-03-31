# D&D Character Sheet App (DragonLance Sheet)

## Project Overview

A mobile-first, offline-first D&D 5e/5.5e character sheet app designed to reduce friction during live play. Core principle: "Reduce thinking, reduce tapping, reduce remembering."

## Key Documents

- `docs/design_guide.md` — What the app does and how it behaves
- `docs/tech_stack.md` — Technology choices and rationale
- `docs/research/` — Original research documents and synthesis

## Tech Stack

- **Framework**: Next.js (App Router) + React + TypeScript
- **UI**: shadcn/ui + Tailwind CSS
- **State**: Zustand
- **Local Storage**: Dexie.js (IndexedDB)
- **Testing**: Playwright
- **Hosting**: Vercel
- **Future**: Supabase (sync), Prisma (ORM)

## Project Structure

```
app/          — Next.js routes and layouts
components/   — Reusable UI components (shadcn/ui based)
domain/       — Game rules, character data models, calculations
store/        — Zustand state management
lib/          — Shared utilities, infrastructure adapters
schemas/      — Data validation schemas
tests/        — Test files
docs/         — Design guide, tech stack, research
```

## Design Principles

1. **Support, don't enforce** — Never block actions due to rules; DM overrides always win
2. **Speed over completeness** — Optimize for common actions, defer edge cases
3. **Source vs derived** — Store base inputs, compute everything else, allow overrides
4. **Offline first** — All functionality works without network
5. **One-handed operation** — Core actions reachable with a thumb, 2 taps max

## Architecture Rules

- Keep domain logic out of UI components
- Separate persistent character data from volatile session state
- Keep calculations pure where possible
- Never store derived values permanently
- Cloud/infrastructure concerns stay in `lib/`, never in `domain/`

## MCP Servers Available

- `shadcn` — Component search and installation
- `next-devtools` — Routes, logs, runtime errors
- `playwright` — Browser verification and E2E testing
- `microsoft-learn` — Azure and Microsoft documentation

## Implementation Progress

**Read `docs/milestones/PROGRESS.md` at the start of every session.** This file is the single source of truth for what milestone and task is currently active. Do not rely on conversation context or memory for progress state.

- `docs/implementation_plan.md` — Overall plan and milestone dependency graph
- `docs/milestones/PROGRESS.md` — Current milestone, task, and status
- `docs/milestones/milestone-XX-*.md` — Detailed tasks and acceptance criteria per milestone

### Workflow

1. Read `PROGRESS.md` to find the active milestone and task
2. Read the corresponding milestone file for task details
3. Complete the task and check off the box in the milestone file
4. Update `PROGRESS.md` with the new active task
5. When all tasks in a milestone are done, set status to `awaiting_verification`
6. Wait for human verification before proceeding to the next milestone

## Conventions

- TypeScript strict mode
- Mobile-first responsive design
- All non-trivial rules logic needs tests
- Prefer editing existing files over creating new ones
