# Milestone 9: Inventory

**Goal**: Equipment and inventory management with weight tracking, encumbrance, attunement, and consumable tracking.

**Depends on**: Milestone 6
**Parallel with**: Milestones 7, 8, 10

---

## Tasks

- [x] **9.1** Create inventory page (`app/characters/[id]/inventory/page.tsx`): accessible via bottom nav "Inventory" tab, summary bar at top (total weight / capacity, attunement X/3).
- [x] **9.2** Create equipment data model (`domain/models/equipment.ts`): `EquipmentItem` with id, name, type, weight, quantity, isEquipped, requiresAttunement, isAttuned, charges, properties, damage, armorClass, masteryProperty, description, isCustom.
- [x] **9.3** Build inventory list (`components/inventory/inventory-list.tsx`): grouped by type or equipped/carried, shows name, quantity, weight, equipped status, weapon damage, armor AC, consumable charges.
- [x] **9.4** Build item detail/edit sheet (`components/inventory/item-detail.tsx`): slide-up sheet, toggle equipped/attuned, adjust quantity, use charges, edit all fields, delete. Attunement warns at 4th item (allow override).
- [x] **9.5** Build encumbrance bar (`components/inventory/encumbrance-bar.tsx`): visual bar current vs capacity, color coded (green/yellow/red), uses `getCarryingCapacity`.
- [x] **9.6** Build attunement tracker (`components/inventory/attunement-tracker.tsx`): three visual slots, shows attuned items, warning at capacity.
- [x] **9.7** Build "Add Item" form (`components/inventory/add-item-form.tsx`): full form for custom items, all data model fields, supports homebrew.
- [x] **9.8** Build currency tracker (`components/inventory/currency-tracker.tsx`): CP, SP, EP, GP, PP with quick add/subtract buttons.

---

## Acceptance Criteria

- [x] Items can be added, edited, and removed
- [x] Total weight updates dynamically
- [x] Encumbrance warning at weight > 15 * STR
- [x] Attunement tracker shows 3 slots, warns at capacity
- [x] Equipped weapons appear on combat dashboard
- [x] Equipped armor/shield affects AC calculation
- [x] Consumable charges trackable
- [x] Currency trackable
- [x] All interactions work on mobile viewport
