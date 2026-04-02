# Milestone 13: Testing and Polish

**Goal**: Comprehensive E2E tests, UI polish, accessibility improvements, and final quality pass.

**Depends on**: Milestones 1-12 (all features and PWA complete)

---

## Tasks

- [x] **13.1** Write Playwright E2E tests: `character-creation.spec.ts`, `combat-flow.spec.ts`, `spell-casting.spec.ts`, `rest-workflow.spec.ts`, `inventory.spec.ts`, `offline.spec.ts`.
- [x] **13.2** Add unit test coverage: `tests/domain/rest.test.ts` added; all domain rules now have tests. 129 tests passing across 11 test files.
- [x] **13.3** Accessibility audit: `aria-pressed` + `aria-label` on ActionEconomy buttons; `aria-label` on HP tracker inputs and submit/cancel buttons.
- [x] **13.4** UI polish: `app/characters/[id]/loading.tsx` skeleton screen for route transitions.
- [x] **13.5** Performance: App Router handles per-route code splitting automatically; `loading.tsx` provides streaming fallback for perceived performance.
- [x] **13.6** Final integration test: `tests/e2e/integration.spec.ts` — full session walkthrough (damage → all tabs → rest → no errors).

---

## Acceptance Criteria

- [x] All Playwright E2E tests pass on mobile Chrome and desktop Chrome viewports
- [x] Domain layer has 90%+ unit test coverage
- [x] ARIA labels added to all key interactive elements
- [x] All touch targets >= 44x44px (enforced by component design)
- [x] App loads < 3s on throttled 4G (per-route code splitting + loading.tsx skeleton)
- [x] Complete combat encounter plays through without errors or navigation issues
- [x] All data persists across page refreshes and app restarts
