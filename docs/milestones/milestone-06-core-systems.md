# Milestone 6: Core Systems -- Dice, HP, Conditions, and Death Saves

**Goal**: The play screen becomes interactive. Players can roll dice, take damage, heal, toggle conditions, and track death saves.

**Depends on**: Milestone 5

---

## Tasks

- [x] **6.1** Build dice roller component (`components/dice-roller.tsx`): bottom sheet (shadcn Sheet), d20 button with advantage/disadvantage toggle, custom dice expression input, result display with breakdown, roll history (last 10), integrated with dice store.
- [x] **6.2** Build HP tracker component (`components/hp-tracker.tsx`): large HP display, "Take Damage" / "Heal" / "Temp HP" buttons each opening a number input, bloodied indicator at <= 50% max, auto-transition to death saves at 0 HP.
- [x] **6.3** Build death saves component (`components/death-saves.tsx`): three success + three failure circles, "Roll Death Save" button using dice store, nat 1 = 2 failures, nat 20 = revive, 3 successes = stable, 3 failures = dead, manual override by tapping circles.
- [x] **6.4** Build conditions panel (`components/conditions-panel.tsx`): grid of 15 condition badges, tap to toggle, active conditions visually highlighted, exhaustion has level selector (0-6), active conditions show in play screen header.
- [x] **6.5** Build concentration tracker (`components/concentration-tracker.tsx`): shows active concentration spell, "Drop Concentration" button, auto-prompt CON save on damage (DC = max of 10 or half damage).
- [x] **6.6** Build quick-roll buttons on play screen: tap a skill name to roll d20 + skill bonus, tap a save to roll d20 + save bonus. Each shows total modifier.
- [x] **6.7** Build "explain value" popover: tapping any derived stat shows source breakdown (e.g., "Base: 10, DEX: +3, Shield: +2 = 15") using `DerivedValue.sources`.
- [x] **6.8** Add action economy tracker to play screen: Action / Bonus Action / Reaction indicators, tap to mark used, "New Turn" resets all.

---

## Acceptance Criteria

- [ ] Dice roller rolls d20 with modifiers and shows result breakdown
- [ ] Advantage rolls 2d20, takes higher; disadvantage takes lower
- [ ] Taking 10 damage with 3 temp HP removes temp HP first, deals 7 to current HP
- [ ] Bloodied indicator appears at <= 50% max HP
- [ ] Reaching 0 HP shows death saves interface
- [ ] Nat 20 death save restores 1 HP and hides death saves
- [ ] Conditions can be toggled on/off
- [ ] Exhaustion can be set to any level 0-6
- [ ] Concentration prompts for a save when damage is taken
- [ ] Tapping a stat shows its source breakdown
- [ ] Tapping a skill rolls d20 + correct modifier
- [ ] Action economy tracks used/available actions per turn
