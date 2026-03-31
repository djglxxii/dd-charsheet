# Milestone 13: Testing and Polish

**Goal**: Comprehensive E2E tests, UI polish, accessibility improvements, and final quality pass.

**Depends on**: Milestones 1-12 (all features and PWA complete)

---

## Tasks

- [ ] **13.1** Write Playwright E2E tests: `character-creation.spec.ts` (create through wizard, verify list and stats), `combat-flow.spec.ts` (initiative, attacks, damage, death saves), `spell-casting.spec.ts` (cast, concentration, ritual), `rest-workflow.spec.ts` (short/long rest resource changes), `inventory.spec.ts` (add/equip items, AC changes), `offline.spec.ts` (core actions work offline).
- [ ] **13.2** Add unit test coverage: ensure all domain rule functions have tests, target 90%+ coverage on `domain/` directory.
- [ ] **13.3** Accessibility audit: ARIA labels on all interactive elements, WCAG AA color contrast, focus management (dialog trap/return), touch targets >= 44x44px.
- [ ] **13.4** UI polish: consistent spacing/typography/color, loading states for async ops, error states with recovery, smooth transitions, empty states for all lists.
- [ ] **13.5** Performance optimization: app loads < 3s on mobile, lazy load non-critical pages, minimize bundle size.
- [ ] **13.6** Final integration test: play through a full combat encounter end-to-end (initiative, attacks, damage, spells, concentration, death saves, short rest) without errors.

---

## Acceptance Criteria

- [ ] All Playwright E2E tests pass on mobile Chrome and desktop Chrome viewports
- [ ] Domain layer has 90%+ unit test coverage
- [ ] No accessibility violations detected by axe-core or Playwright
- [ ] All touch targets >= 44x44px
- [ ] App loads < 3s on throttled 4G
- [ ] Complete combat encounter plays through without errors or navigation issues
- [ ] All data persists across page refreshes and app restarts
