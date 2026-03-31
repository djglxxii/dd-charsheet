# DragonLance Sheet -- Implementation Plan

## Overview

This plan breaks the MVP into 13 milestones. Each milestone is independently verifiable, builds on previous work, and is scoped for a focused coding session.

Refer to `docs/design_guide.md` for product behavior and `docs/tech_stack.md` for technology choices.

---

## Progress Tracking

**All progress is tracked in `docs/milestones/PROGRESS.md`.**

Coding agents MUST read `PROGRESS.md` at the start of every session to determine the current milestone and task. Progress is never tracked in conversation context or memory — `PROGRESS.md` is the single source of truth.

### Workflow

1. Agent reads `PROGRESS.md` to find the active milestone and task
2. Agent reads the corresponding `milestone-XX-*.md` file for task details
3. Agent completes the task and checks off the box in the milestone file
4. Agent updates `PROGRESS.md` with the new active task
5. When all tasks in a milestone are complete, agent sets status to `awaiting_verification`
6. **Human verifies** using the acceptance criteria in the milestone file
7. Human updates `PROGRESS.md` to `verified` (or `needs_rework` with notes)
8. Agent proceeds to the next milestone

---

## Milestone Dependency Graph

```
M1 (Scaffolding)
 │
M2 (Domain Layer)
 │
M3 (Persistence)
 │
M4 (State Management)
 │
M5 (UI Shell)
 │
M6 (Core Systems: Dice, HP, Conditions)
 │
 ├── M7 (Combat Dashboard)
 ├── M8 (Spells & Features)
 ├── M9 (Inventory)
 └── M10 (Notes)
 │
M11 (Rest Workflows) ── depends on M6 + M8
 │
M12 (PWA/Offline)
 │
M13 (Testing & Polish)
```

Milestones 7-10 can be developed in any order after Milestone 6. Milestone 11 depends on both M6 and M8 (spell slots and features must exist for rest recharge logic).

---

## Milestones

| #  | Name                             | File                               | Depends On |
|----|----------------------------------|-------------------------------------|------------|
| 1  | Project Scaffolding and Tooling  | `milestone-01-scaffolding.md`       | —          |
| 2  | Domain Layer -- Data Models      | `milestone-02-domain-layer.md`      | M1         |
| 3  | Persistence Layer (Dexie.js)     | `milestone-03-persistence.md`       | M2         |
| 4  | State Management (Zustand)       | `milestone-04-state-management.md`  | M3         |
| 5  | UI Shell -- Layout and Nav       | `milestone-05-ui-shell.md`          | M4         |
| 6  | Core Systems -- Dice, HP, etc.   | `milestone-06-core-systems.md`      | M5         |
| 7  | Combat Dashboard                 | `milestone-07-combat-dashboard.md`  | M6         |
| 8  | Spells and Features              | `milestone-08-spells-features.md`   | M6         |
| 9  | Inventory                        | `milestone-09-inventory.md`         | M6         |
| 10 | Notes System                     | `milestone-10-notes.md`             | M6         |
| 11 | Rest Workflows                   | `milestone-11-rest-workflows.md`    | M6, M8     |
| 12 | PWA and Offline Support          | `milestone-12-pwa-offline.md`       | M1-M11     |
| 13 | Testing and Polish               | `milestone-13-testing-polish.md`    | M1-M12     |

---

## File Organization

```
app/
  layout.tsx
  page.tsx                            -- Character list (home)
  characters/
    new/page.tsx                      -- Creation wizard
    [id]/
      page.tsx                        -- Play screen
      combat/page.tsx                 -- Combat dashboard
      spells/page.tsx                 -- Spells & features
      inventory/page.tsx              -- Inventory
      notes/page.tsx                  -- Notes

components/
  nav-bar.tsx, page-header.tsx, stat-block.tsx, hp-display.tsx,
  hp-tracker.tsx, condition-badge.tsx, conditions-panel.tsx,
  concentration-tracker.tsx, dice-roller.tsx, death-saves.tsx,
  offline-indicator.tsx
  combat/    -- initiative, action economy, movement, attacks, quick cast
  spells/    -- slot tracker, spell list
  features/  -- feature list
  inventory/ -- list, detail, encumbrance, attunement, add form, currency
  notes/     -- list, editor
  rest/      -- dialog, short rest, long rest, summary

domain/
  constants/ -- abilities, skills, spell-slots, conditions
  models/    -- character, session, spell, feature, equipment, note
  rules/     -- derived-stats, hp, death-saves, exhaustion

store/       -- character, session, derived-stats, dice, notes

lib/
  db.ts
  repositories/ -- character, session
  utils/        -- id generation

schemas/     -- character validation
tests/       -- domain/, store/, lib/, e2e/
```

---

## Design Principles (from design guide)

1. **Support, don't enforce** — Never block actions due to rules
2. **Speed over completeness** — Optimize for common actions
3. **Source vs derived** — Store base inputs, compute everything else
4. **Offline first** — All functionality works without network
5. **One-handed operation** — Core actions reachable with a thumb, 2 taps max
