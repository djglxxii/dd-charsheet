# Milestone 7: Combat Dashboard

**Goal**: A dedicated combat screen with initiative, action economy, movement tracking, and quick-access combat actions.

**Depends on**: Milestone 6
**Parallel with**: Milestones 8, 9, 10

---

## Tasks

- [ ] **7.1** Create combat page (`app/characters/[id]/combat/page.tsx`): full-screen combat layout, visually distinct from play screen (different accent), accessible via bottom nav "Combat" tab.
- [ ] **7.2** Build initiative tracker (`components/combat/initiative-tracker.tsx`): input field for result, "Roll Initiative" button (d20 + initiative bonus), display current value prominently.
- [ ] **7.3** Build action economy panel (`components/combat/action-economy.tsx`): large thumb-friendly buttons for Action/Bonus Action/Reaction, available (bright) vs used (dimmed), "New Turn" resets all.
- [ ] **7.4** Build movement tracker (`components/combat/movement-tracker.tsx`): total movement (speed - exhaustion penalty), 5ft decrement buttons, reset on new turn, visual remaining movement indicator.
- [ ] **7.5** Build attack panel (`components/combat/attack-panel.tsx`): list of equipped weapons with pre-calculated attack bonus and damage dice, tap to roll attack, then roll damage on hit.
- [ ] **7.6** Build quick spell casting (`components/combat/spell-quick-cast.tsx`): list of prepared combat spells (favorites first), shows slot cost and casting time, tap to cast (expends slot, sets concentration), cantrips section.
- [ ] **7.7** Integrate death saves: death saves component appears automatically when HP is 0, replaces combat action panels.
- [ ] **7.8** Build combat status bar at top: HP (with bloodied), AC, active conditions, concentration status. Always visible.

---

## Acceptance Criteria

- [ ] Combat screen accessible from bottom navigation
- [ ] Initiative can be rolled or manually entered
- [ ] Action/bonus action/reaction can be marked used and reset with "New Turn"
- [ ] Movement decrements in 5ft steps and resets on new turn
- [ ] Exhaustion speed penalty applied to total movement
- [ ] Equipped weapons appear as attack buttons with correct modifiers
- [ ] Tapping an attack button rolls and displays result
- [ ] Death saves appear when HP reaches 0
- [ ] Combat screen is visually distinct from play screen
- [ ] All interactions work on 390px viewport with one-handed operation
