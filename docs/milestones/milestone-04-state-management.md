# Milestone 4: State Management (Zustand Stores)

**Goal**: Zustand stores that bridge the domain layer and persistence layer, providing reactive state to UI components.

**Depends on**: Milestone 3

---

## Tasks

- [ ] **4.1** Create character store (`store/character-store.ts`): state for `characters`, `activeCharacterId`, `loading`, `error`. Actions: `loadCharacters`, `setActiveCharacter`, `createCharacter`, `updateCharacter`, `deleteCharacter`. All actions persist to Dexie via repositories.
- [ ] **4.2** Create session store (`store/session-store.ts`): state for active `session`. Actions: `loadSession`, `takeDamage`, `heal`, `setTempHp`, `toggleCondition`, `setExhaustion`, `useSpellSlot`, `restoreSpellSlot`, `rollDeathSave`, `setConcentration`, `useAction`, `resetActionEconomy`, `toggleInspiration`, `shortRest`, `longRest`, `saveSession`. All mutations use domain rule functions. Auto-save to Dexie via `subscribe`.
- [ ] **4.3** Create derived stats store (`store/derived-stats-store.ts`): read-only store that recomputes when character store changes. Exposes all derived values (modifiers, skills, saves, AC, initiative, max HP, spell DC, spell slots, carrying capacity, passive perception) as `DerivedValue` objects.
- [ ] **4.4** Create dice store (`store/dice-store.ts`): `lastRoll`, `rollHistory`, `roll(config)`, `clearHistory`. Handles advantage (roll 2, take higher), disadvantage (roll 2, take lower), and advantage + disadvantage cancellation.
- [ ] **4.5** Write tests (`tests/store/`): `session-store.test.ts` (damage/heal, rests, death saves), `dice-store.test.ts` (roll mechanics, advantage/disadvantage).

---

## Acceptance Criteria

- [ ] Character store loads characters from Dexie, creates, updates, deletes
- [ ] Session store mutations call domain rule functions (not raw math)
- [ ] Session auto-saves to Dexie on every mutation
- [ ] Taking damage with temp HP uses domain logic (temp absorbs first)
- [ ] Long rest restores HP, spell slots, and half hit dice correctly
- [ ] Dice store handles advantage/disadvantage correctly
- [ ] Advantage + disadvantage cancel to a normal roll
- [ ] Derived stats recompute when character data changes
- [ ] All store tests pass
