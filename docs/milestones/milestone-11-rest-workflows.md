# Milestone 11: Rest Workflows

**Goal**: Guided short rest and long rest workflows that correctly reset resources and show an audit summary of what changed.

**Depends on**: Milestones 6, 8 (spell slots + features)

---

## Tasks

- [x] **11.1** Build rest dialog (`components/rest/rest-dialog.tsx`): triggered from play screen via "Rest" button, two options: Short Rest, Long Rest.
- [x] **11.2** Build short rest workflow (`components/rest/short-rest-flow.tsx`): Step 1 -- select hit dice to spend (shows available by type, e.g. "3/5 d10"), Step 2 -- roll hit dice (each die + CON mod, show individual results, apply total healing capped at max HP), Step 3 -- summary of all changes (HP healed, dice spent, features recharged).
- [x] **11.3** Build long rest workflow (`components/rest/long-rest-flow.tsx`): Step 1 -- confirmation, Step 2 -- auto-apply (HP to max, all spell slots restored, half total hit dice recovered min 1, exhaustion -1, short+long rest features restored), Step 3 -- summary with before/after values.
- [x] **11.4** Add feature recharge logic to domain layer: `getShortRestRecharges(features)` and `getLongRestRecharges(features)`.
- [x] **11.5** Build rest summary component (`components/rest/rest-summary.tsx`): reusable audit list showing "HP: 15 -> 45", "Spell Slots (1st): 0 -> 4", etc.
- [x] **11.6** Update session store `shortRest` and `longRest` actions to use domain rule functions and recharge features correctly.

---

## Acceptance Criteria

- [x] Short rest allows selecting and rolling hit dice
- [x] Hit dice rolls add CON modifier and cap healing at max HP
- [x] Short rest recharges features marked `rechargeOn: 'short'`
- [x] Long rest restores HP to max
- [x] Long rest restores all spell slots
- [x] Long rest recovers exactly half total hit dice (rounded down, min 1)
- [x] Long rest reduces exhaustion by 1
- [x] Both rest types show summary of all changes
- [x] Used hit dice count persists correctly across multiple short rests
- [x] All state changes persist to IndexedDB
