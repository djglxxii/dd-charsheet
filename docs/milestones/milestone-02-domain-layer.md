# Milestone 2: Domain Layer -- Data Models and Rules Engine

**Goal**: Pure TypeScript types, constants, and calculation functions for D&D 5e character mechanics. No UI, no storage -- just domain logic with tests.

**Depends on**: Milestone 1

---

## Tasks

- [x] **2.1** Create ability score types and constants (`domain/constants/abilities.ts`): ability enum, proficiency bonus table (level 1-20), `calculateModifier(score)` function.
- [x] **2.2** Create skill definitions (`domain/constants/skills.ts`): all 18 skills mapped to their associated ability.
- [x] **2.3** Create character data model (`domain/models/character.ts`): `Character` interface with id, name, species, background, alignment, classes (multiclass support), ability scores, proficiencies, equipment, spells, features, notes, portraitUrl, overrides, timestamps.
- [x] **2.4** Create session state model (`domain/models/session.ts`): `SessionState` interface with currentHp, tempHp, usedSpellSlots, usedHitDice, usedFeatures, conditions, exhaustionLevel, concentrationSpellId, deathSaves, actionEconomy, inspiration.
- [x] **2.5** Create derived stats engine (`domain/rules/derived-stats.ts`): functions for character level, proficiency bonus, ability modifiers, skill bonuses, save bonuses, AC, initiative, max HP, spell save DC, spell attack bonus, passive perception, carrying capacity. All functions return `DerivedValue` with `value` and `sources` array. All functions check `character.overrides` first.
- [x] **2.6** Create spell slot tables (`domain/constants/spell-slots.ts`): full/half/third caster tables, `getSpellSlots(character)` with multiclass calculation.
- [x] **2.7** Create condition definitions (`domain/constants/conditions.ts`): all 15 conditions with name, description, and mechanical effects.
- [x] **2.8** Create HP rules (`domain/rules/hp.ts`): `applyDamage`, `applyHealing`, `setTempHp`, `isBloodied`, `isDying`.
- [x] **2.9** Create death save rules (`domain/rules/death-saves.ts`): `rollDeathSave` (nat 1 = 2 failures, nat 20 = revive at 1 HP, 3 successes = stable, 3 failures = death), `resetDeathSaves`.
- [x] **2.10** Create exhaustion rules (`domain/rules/exhaustion.ts`): d20 penalty, speed penalty, lethal check at level 6.
- [x] **2.11** Write unit tests (`tests/domain/`): derived-stats, hp, death-saves, exhaustion, spell-slots. All tests pass.

---

## Acceptance Criteria

- [ ] All domain files compile with `npm run build` (zero TypeScript errors)
- [ ] All unit tests pass
- [ ] `calculateModifier(10)` returns 0, `calculateModifier(20)` returns 5
- [ ] `applyDamage` with temp HP absorbs temp HP first, then reduces current HP
- [ ] Death save with nat 20 resets saves and sets HP to 1
- [ ] Multiclass spell slot calculation returns correct values
- [ ] No imports from `react`, `next`, `dexie`, or `zustand` in any `domain/` file
