---
name: nextjs-ui-stack
description: Use when working on the Next.js frontend in this repository. Follow App Router patterns, preserve a clean server/client boundary, prefer mobile-first UI, use shadcn/ui consistently, and verify behavior with Next.js MCP and Playwright when available.
---

# Next.js UI Stack

## Use this skill when

- editing `app/`, `components/`, or frontend-facing `lib/` and `store/` modules
- creating pages, layouts, tabs, dialogs, forms, or responsive flows
- wiring UI to domain and persistence layers

## Stack assumptions

- `Next.js 16+`
- `React`
- `TypeScript`
- `Tailwind CSS`
- `shadcn/ui`
- `Zustand`

## Workflow

1. Keep route and layout concerns in `app/`.
2. Keep reusable interface elements in `components/`.
3. Keep business logic out of components.
4. Prefer typed props and narrow client components.
5. Build mobile-first first, then widen for tablet and desktop.

## Tooling guidance

If MCP servers are configured:

- use `next-devtools` for routes, logs, and runtime errors
- use `shadcn` for component search and installation
- use `playwright` for browser verification on key flows

## UI constraints for this project

- the sheet must remain usable on phones during play
- common actions should be one or two taps
- encounter mode must stay visibly distinct from normal sheet state
- avoid inventing a separate design system before the domain model is stable

## Validation expectations

- component behavior tests for important interactions
- browser verification for character creation, editing, and encounter flows
