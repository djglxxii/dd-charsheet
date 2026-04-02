# Milestone 1: Project Scaffolding and Tooling

**Goal**: A running Next.js app with all tooling configured, rendering a blank shell.

**Depends on**: Nothing (first milestone)

---

## Tasks

- [x] **1.1** Initialize Next.js project with TypeScript, Tailwind, ESLint, App Router. Ensure `tsconfig.json` has `"strict": true`.
- [x] **1.2** Install core dependencies: `zustand`, `dexie`. Dev dependencies: `playwright`, `@playwright/test`.
- [x] **1.3** Initialize shadcn/ui. Install initial components: button, card, dialog, input, label, tabs, sheet, badge, separator, scroll-area.
- [x] **1.4** Create directory skeleton with `.gitkeep` files: `domain/models/`, `domain/rules/`, `domain/constants/`, `store/`, `lib/`, `schemas/`, `tests/`.
- [x] **1.5** Configure Playwright: create `playwright.config.ts` with mobile Chrome (390x844) and desktop Chrome projects. Add `test:e2e` script to `package.json`.
- [x] **1.6** Create root layout (`app/layout.tsx`): HTML lang="en", mobile viewport meta, app title "DragonLance Sheet", Tailwind globals import.
- [x] **1.7** Create home page (`app/page.tsx`): centered heading "DragonLance Sheet" with placeholder subtitle.
- [x] **1.8** Verify `npm run dev` starts successfully, `npm run build` completes with zero errors.

---

## Acceptance Criteria

- [ ] `npm run dev` starts the app on localhost:3000
- [ ] The home page renders "DragonLance Sheet" in a browser
- [ ] `npm run build` succeeds with zero TypeScript errors
- [ ] `npx playwright test` runs without crashing (even with no test files)
- [ ] All directories from the skeleton exist
- [ ] shadcn/ui components are installed in `components/ui/`
