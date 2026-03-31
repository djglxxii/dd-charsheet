# Milestone 8: Spells and Features

**Goal**: Full spell management with slot tracking, preparation, concentration, ritual casting, and class feature usage tracking.

**Depends on**: Milestone 6
**Parallel with**: Milestones 7, 9, 10

---

## Tasks

- [ ] **8.1** Create spells page (`app/characters/[id]/spells/page.tsx`): accessible via bottom nav "Spells" tab, spell slot display at top, spell list grouped by level below.
- [ ] **8.2** Create spell data model (`domain/models/spell.ts`): `SpellEntry` with id, name, level, school, casting time, range, components (V/S/M), duration, concentration, ritual, description, isPrepared, isFavorite, isCustom.
- [ ] **8.3** Build spell slot tracker (`components/spells/spell-slot-tracker.tsx`): row per spell level, visual circles (filled = available, empty = used), tap to toggle. Data from derived stats + session store.
- [ ] **8.4** Build spell list (`components/spells/spell-list.tsx`): filterable (All, Prepared, Favorites, By Level, By School), each card shows key info, tap to expand detail, "Cast" button expends slot (with level selector for upcasting), concentration spells drop previous concentration.
- [ ] **8.5** Build ritual casting flow: ritual spells show "Cast as Ritual" option, does NOT expend slot, shows "+10 minutes" indicator.
- [ ] **8.6** Build spell preparation toggle: prepare/unprepare spells, show "X / Y prepared" count, unprepared spells visually dimmed.
- [ ] **8.7** Create feature data model (`domain/models/feature.ts`): `FeatureEntry` with id, name, source, description, maxUses, rechargeOn (short/long/never), isFavorite, isCustom.
- [ ] **8.8** Build feature list (`components/features/feature-list.tsx`): list all features with usage trackers (X / Y remaining), "Use" button, recharge labels, favorites can be pinned to play screen.
- [ ] **8.9** Add spell and feature management: "Add Spell" and "Add Feature" forms supporting custom/homebrew entries.

---

## Acceptance Criteria

- [ ] Spell slots display correctly for character's class and level
- [ ] Tapping a spell slot marks it as used
- [ ] Casting a concentration spell sets concentration in session
- [ ] Casting a new concentration spell drops previous (with confirmation)
- [ ] Ritual casting does not consume a spell slot
- [ ] Spells filterable by prepared, favorites, level
- [ ] Class features with limited uses show remaining and can be decremented
- [ ] Custom spells and features can be added manually
- [ ] Spell preparation count respects class rules
