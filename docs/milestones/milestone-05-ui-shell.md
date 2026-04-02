# Milestone 5: UI Shell -- Layout, Navigation, and Character List

**Goal**: Working navigation, character list screen, character creation wizard, and play screen showing stats. A user can create a character and see it in the list.

**Depends on**: Milestone 4

---

## Tasks

- [x] **5.1** Create app layout (`app/layout.tsx`): mobile-first viewport, dark/light theme support via `next-themes` (dark default), bottom navigation bar with icons for Play, Combat, Spells, Inventory, Notes. Nav bar is fixed at bottom, thumb-reachable.
- [x] **5.2** Create character list page (`app/page.tsx`): lists all saved characters (name, class, level), "Create New Character" button, tapping a character opens play screen, empty state message.
- [x] **5.3** Create character creation wizard (`app/characters/new/page.tsx`): multi-step form -- Step 1: Name/Species/Background/Alignment, Step 2: Class and Level, Step 3: Ability Scores with modifier preview, Step 4: Proficiencies (auto from class, manual toggles), Step 5: Review and Create. On submit: create character + default session, navigate to play screen.
- [x] **5.4** Create play screen (`app/characters/[id]/page.tsx`): header with name/class/level, ability scores with modifiers, derived stats (AC, Initiative, Speed, Passive Perception), HP display (current/max, static for now), placeholder sections for conditions/resources/quick actions.
- [x] **5.5** Create reusable UI components: `components/stat-block.tsx`, `components/hp-display.tsx`, `components/condition-badge.tsx`, `components/nav-bar.tsx`, `components/page-header.tsx`.
- [x] **5.6** Wire stores to UI: character list uses `useCharacterStore`, play screen uses character + session + derived stats stores. All data loads from Dexie on mount.

---

## Acceptance Criteria

- [ ] The app renders a character list on the home page
- [ ] "Create New Character" opens the multi-step wizard
- [ ] Completing the wizard creates a character in IndexedDB
- [ ] The new character appears in the list
- [ ] Tapping a character navigates to a play screen showing their stats
- [ ] Bottom navigation bar is visible and fixed
- [ ] The app is usable on a 390px viewport (mobile)
- [ ] Ability scores display with correct modifiers (e.g., STR 16 shows +3)
