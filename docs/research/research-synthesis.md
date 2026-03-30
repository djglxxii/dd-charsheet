# D&D 5e/5.5e Digital Character Sheet - Synthesized Research

*Consolidated from three independent research reports (ChatGPT, Grok, Gemini) covering the D&D 2024 rules revision and its implications for a real-time, mobile-first character sheet application.*

---

## 1. The Game Loop and Why It Matters for App Architecture

D&D operates on a continuous recursive loop: the DM describes a situation, players declare intentions, the DM adjudicates outcomes (sometimes calling for dice rolls), and the cycle repeats. The character sheet is the primary interface through which players translate narrative intentions into mechanical inputs.

### The Three Pillars Are Fluid, Not Discrete

All play falls under three pillars -- **Combat**, **Exploration**, and **Social Interaction** -- but these are not separate modes. A single scene can oscillate: negotiating with a guard (social) can escalate to a chase (exploration) and then a skirmish (combat). The app cannot assume a single active mode. Fast switching or a unified "quick actions" surface is required.

Community data suggests combat consumes ~40-60% of session time (and is the most mechanically dense), while exploration and social each take ~20-30%. However, many campaigns feature only 1-2 combats per session, meaning the sheet is frequently used for non-combat tasks: skill checks, inventory, roleplay notes, and travel resources.

### Four Temporal Scales Drive Tracking Requirements

| Temporal Scale | Duration | What Changes |
|---|---|---|
| **Combat Round** | 6 seconds | Actions, bonus actions, reactions, movement, concentration checks |
| **Exploration Turn** | ~10 minutes | Utility spell durations, light sources, short-term buffs |
| **Short Rest** | 1 hour | Hit dice spending, class-specific pool recovery (e.g., Focus Points) |
| **Long Rest** | 8 hours | Full HP, half total hit dice recovered, all spell slots, exhaustion -1 |

Time state must be first-class in the app -- it determines which resources are relevant, what actions are available, and which rules apply.

---

## 2. Stakeholder Roles and Design Constraints

### The DM as Final Arbiter

The DM determines target numbers (DCs), decides when mechanics trigger, and adjudicates actions not covered by the rules. This means: **the app cannot hard-enforce the game**. Rigidity (e.g., blocking a roll type or enforcing a single DC interpretation) creates friction with the DM's adjudication role. The app should be a "Decision Support System," not a rules engine that prevents play.

The 2024 revision helps by codifying previously ambiguous actions (Study, Search, Influence), but DM override must always be possible.

A DM should ideally be able to view a "live feed" of a player's HP and resource usage to reduce cognitive overload during complex encounters.

### Players as Tactical Decision-Makers

Players operate by declaring intent and selecting from constrained game objects: skills, attacks, spells, equipment, and class features. The rules present actions as mutually exclusive in time-sensitive moments, suggesting a "what are you doing right now?" UI pattern even outside initiative.

### NPC Interaction (2024 Influence Action)

The 2024 rules formalize social mechanics with the Influence Action. NPC attitude directly affects check difficulty:

| NPC Attitude | Interaction | DC Logic |
|---|---|---|
| **Friendly** | Will help if reasonable | Advantage on Influence checks |
| **Indifferent** | Needs convincing | Standard d20 test |
| **Hostile** | Actively opposes | Disadvantage; failure may trigger conflict |

The app should surface relevant Charisma skills (Deception, Intimidation, Performance, Persuasion) plus Insight as one-tap roll buttons, with optional NPC notes fields.

---

## 3. Character Creation (2024 "Character Origins")

The 2024 revision overhauls character creation, shifting mechanical weight from species (formerly "race") to **Background**.

### 2024 Creation Flow
1. **Choose Class** -- defines hit die, saves, proficiencies, starting features, weapon mastery eligibility
2. **Determine Origin** (Background + Species):
   - Background grants: ability score increases (+2/+1 or +1/+1/+1), an Origin Feat, two skill proficiencies, one tool proficiency, and starting equipment
   - Species grants innate traits (no fixed ASIs)
3. **Determine Ability Scores** -- standard array, point buy (27 points), or 4d6-drop-lowest; then apply background-linked increases (cannot exceed 20)
4. **Choose Alignment**
5. **Fill in Details** -- backstory, appearance (no mandatory Ideals/Bonds/Flaws in 2024)

### Origin Feat

Every character now starts with a level-1 feat from their background. This is one of the most significant 2024 changes -- feats like *Magic Initiate* can give a non-magical character cantrips and a spell at level 1, fundamentally broadening early-game options.

### App Implication

The character creation flow should be a guided wizard that walks through each step in order, with the background selection front-and-center since it now carries the heaviest mechanical payload.

---

## 4. Core Statistics and the Derived Value Engine

The sheet must separately store **source stats** and **derived stats**, recomputing derived values instantly when a source changes.

### Dependency Chain
```
Ability Scores (STR, DEX, CON, INT, WIS, CHA)
  -> Modifiers: floor((score - 10) / 2)
    -> Skill Bonuses: modifier + proficiency (if proficient) or + 2x proficiency (if expert)
    -> Save Bonuses: modifier + proficiency (if proficient)
    -> Attack Bonuses: modifier + proficiency (if proficient with weapon)
    -> Spell Save DC: 8 + proficiency + spellcasting modifier
    -> Spell Attack Bonus: proficiency + spellcasting modifier
  -> AC: base formula (varies by armor type/class features) -- mutually exclusive if multiclassed
  -> Initiative: DEX modifier (+ possible feat/feature bonuses)
  -> HP Max: hit die + CON modifier per level (+ possible features)
  -> Carrying Capacity: 15 x STR (standard encumbrance)
```

### Proficiency Bonus by Level Tier

| Tier | Levels | PB | Gameplay Focus |
|---|---|---|---|
| 1 | 1-4 | +2 | Local heroes; learning core mechanics |
| 2 | 5-10 | +3 to +4 | Heroes of the Realm; Extra Attack, 3rd-level spells |
| 3 | 11-16 | +5 | Masters of the Realm; Epic Boons, world-shaping magic |
| 4 | 17-20 | +6 | Masters of the World; near-godlike power |

**Critical rule**: Proficiency bonus never stacks on a single roll. Expertise doubles it (once). The app must prevent accidental double-application.

---

## 5. Leveling, Multiclassing, and Progression

Leveling follows structured steps: choose class (or add a new one), adjust HP/hit dice, record new features, update proficiency bonus, recalculate derived values if ability modifiers changed. This maps to a "level-up wizard" that guides each mutation and runs a consistency check.

### Multiclassing Edge Cases

Multiclassing introduces the highest-risk automation scenarios:

- **Prerequisites**: 13+ in the primary ability of both current and new class
- **Proficiencies**: Only partial proficiency gains when adding a new class
- **AC Calculation**: Multiple methods are mutually exclusive -- must choose one
- **Extra Attack**: Does NOT stack across classes
- **Spell Slots**: Computed by combining caster levels:
  - Full casters (Bard, Cleric, Druid, Sorcerer, Wizard): full class level
  - Half casters (Paladin, Ranger): half class level, **rounded UP in 2024** (was rounded down in 2014)
  - Third casters: one-third class level
  - Pact Magic (Warlock): has special interoperability rules, tracked separately

### Spell Slot Progression Tables

The app must store the correct slot table per caster category. Full casters gain slots up to 9th level, half casters up to 5th, and third casters up to 4th. (Full tables documented in research-chat.md.)

---

## 6. During-Play Mechanics: The High-Frequency Interactions

### The D20 Test (Unified Resolution)

The 2024 rules unify all rolls under "D20 Tests": roll 1d20, add ability modifier (+ proficiency if applicable), compare to target (DC for checks/saves, AC for attacks). Typical DCs range from 5 (very easy) to 30 (nearly impossible).

**Advantage/Disadvantage** is the most frequently toggled transient state:
- Multiple sources of advantage = still just two d20s (take higher)
- Multiple sources of disadvantage = still just two d20s (take lower)
- Any advantage + any disadvantage = they cancel, roll one d20 (regardless of source count)
- Reroll effects (like Heroic Inspiration) replace only one of the two dice

The app needs a persistent "Roll State" indicator (Normal/Advantage/Disadvantage) with an "explain" drawer listing active sources.

### Combat Action Economy

Each turn provides:
1. **Action** (Attack, Magic, Dash, Disengage, Dodge, Help, Hide, Influence, Search, Study, Utilize)
2. **Bonus Action** (only if a rule grants one)
3. **Reaction** (one per round, resets at start of your turn)
4. **Movement** (speed in feet)
5. **One free object interaction** (additional requires the Utilize action)

2024 changes:
- **Weapon switching**: Draw/stow one weapon as part of *each* attack (enabling "weapon juggling" for different mastery properties)
- **Reckless Attack** (Barbarian): Now applies to Opportunity Attacks until next turn
- **Surprise**: Disadvantage on initiative roll (not a lost turn as in 2014)

### Weapon Mastery (New in 2024)

Martial weapons now have Mastery Properties that only proficient characters from eligible classes (Fighter, Barbarian, Paladin, Ranger) can unlock. This is the biggest mechanical addition for martial characters.

| Mastery | Typical Weapon | Effect |
|---|---|---|
| **Topple** | Maul, Battleaxe | Target makes CON save or falls Prone (advantage to melee allies) |
| **Nick** | Dagger, Scimitar | Extra dual-wield attack is part of the Action (not Bonus Action) |
| **Vex** | Rapier, Shortbow | Hit grants advantage on your *next* attack against that target |
| **Graze** | Greatsword | On a miss, deal damage equal to ability modifier |
| **Push** | Warhammer | Push Large or smaller creature 10 feet (no save) |
| **Cleave** | Greataxe | On a hit, make a second attack against an adjacent target (no ability mod to damage) |

Characters learn a limited number of masteries and can swap one on a Long Rest. The app should show mastery properties next to weapon damage and provide one-click buttons for triggered effects (e.g., "Request CON Save" for Topple).

### HP State Machine

```
Full HP
  |-- take damage --> Current HP reduced (check for Bloodied at <= 50%)
  |-- temp HP absorbs first (doesn't stack; choose higher if new source)
  |-- drop to 0 HP:
      |-- melee attacker can choose to knock out (Unconscious, not dying)
      |-- otherwise: Unconscious + Death Saving Throws
          |-- each turn at 0 HP: roll d20
              |-- 10+ = success
              |-- 1-9 = failure
              |-- nat 1 = TWO failures
              |-- nat 20 = regain 1 HP (conscious)
          |-- 3 successes = Stable (unconscious but not dying)
          |-- 3 failures = Death
      |-- any healing at 0 HP = conscious at healed amount
  |-- temp HP does NOT count as healing (won't wake at 0 HP)
```

**Bloodied** (reintroduced from 4th Edition): at or below half max HP. Some 2024 features (e.g., Life Domain Cleric) trigger on Bloodied targets. Must be always-visible.

### Concentration

Concentration breaks if:
- You cast another concentration spell
- You take damage and fail a CON save (DC = 10 or half damage taken, minimum 10, capped at 30)
- You become incapacitated or die

The app needs a concentration widget tied to the active spell, with a "take damage" flow that auto-computes the save DC.

### Conditions

The 2024 rules define 14+ conditions (Blinded, Charmed, Deafened, Exhaustion, Frightened, Grappled, Incapacitated, Invisible, Paralyzed, Petrified, Poisoned, Prone, Restrained, Stunned, Unconscious). They don't stack with themselves except **Exhaustion**.

**2024 Exhaustion** (simplified from 2014):
- Each level: -2 to all d20 tests AND -5 feet movement speed
- Cumulative per level (e.g., Exhaustion 3 = -6 to d20 tests, -15 ft speed)
- Level 6 = death
- Decreased by 1 on Long Rest

This linear penalty model is ideal for a persistent UI overlay that auto-applies to every dice roll.

### Rests and Recovery

**Short Rest** (1 hour):
- Must have >= 1 HP to start
- Spend hit dice: roll die + CON modifier per die
- Some class features recharge
- Interrupted by: rolling initiative, casting non-cantrip, taking damage

**Long Rest** (8+ hours, 6 sleep + 2 light activity):
- Must have >= 1 HP to start
- Regain all HP
- Recover half total hit dice (minimum 1)
- All spell slots restored
- Exhaustion -1
- Must wait 16 hours before next Long Rest
- Interrupted by: initiative, non-cantrip casting, damage, or 1 hour walking/exertion

The app should provide a guided "Rest" workflow that shows exactly what changed (audit list).

### Magic and Spellcasting

Key tracking requirements:
- **Spell slots** by level (varies by class category)
- **Prepared vs. Known** spells (class-dependent)
- **Concentration** (one spell at a time)
- **Ritual Casting**: prepared ritual-tagged spells can be cast with +10 minutes, no slot expended, not at higher level
- **Components**: verbal, somatic, material (with cost tracking for consumed components)
- **One leveled spell per turn** (2024 rule)
- **Multi-turn casting**: spells with casting time > 1 action require the Magic action each turn and maintaining concentration; if concentration breaks, spell fails but slot is NOT expended

2024 spell redesigns:
- **Summoning spells** (e.g., *Conjure Animals*): no longer summon individual creatures; create area effects instead
- **Condition spells** (e.g., *Sleep*, *Color Spray*): now use saves instead of HP pools
- **Healing spells**: values roughly doubled (e.g., *Cure Wounds* = 2d8 + mod)

---

## 7. Exploration, Travel, and Inventory

### Travel Paces

| Pace | Distance/Hour | Distance/Day | Effect |
|---|---|---|---|
| **Fast** | 4 miles | 30 miles | Disadvantage on Perception checks |
| **Normal** | 3 miles | 24 miles | -- |
| **Slow** | 2 miles | 18 miles | Advantage on Stealth; can use stealth |

### Light and Vision
- **Bright light**: Normal vision
- **Dim light**: Disadvantage on sight-based Perception
- **Darkness**: Effectively Blinded for sight

### Encumbrance
- **Standard**: Carry up to 15 x STR lbs
- **Variant Encumbrance** (optional):
  - 5 x STR = Encumbered (-10 ft speed)
  - 10 x STR = Heavily Encumbered (-20 ft speed + disadvantage on d20 tests)
- Push/drag/lift: up to 30 x STR lbs (speed limited to 5 ft)

### Attunement
- Some magic items require attunement (a bond)
- Maximum 3 attuned items at any time
- The app should track attunement slots and warn at capacity

---

## 8. Edge Cases Requiring Special Handling

- **Wild Shape (2024)**: Druid maintains own HP but uses beast's physical stats. Requires managing two stat sets simultaneously (changed from 2014's "free health pool" model)
- **Controlled Mounts**: Share initiative with rider; restricted to Dash, Disengage, Dodge unless rider is incapacitated. Needs a "mount stat block" sub-view
- **Unarmed Strike**: Multi-outcome action (damage OR grapple OR shove), each with different mechanics. Shove DC = 8 + proficiency + STR modifier
- **Heroic Inspiration**: Can be passed to another player if you gain it while already having it -- requires real-time party notification

---

## 9. Legal and Licensing Framework

### What You Can Use
- **SRD 5.1** (2014 rules): Released under CC-BY-4.0
- **SRD 5.2** (2024 rules): Released 2025 under CC-BY-4.0
- Both can be used together with proper attribution
- Creative Commons license is "irrevocable" -- safer than the old OGL
- You may add a "compatible with fifth edition" statement

### What You Cannot Use
- **Product Identity**: Beholders, Mind Flayers, characters like Strahd and Tiamat, and other WotC-exclusive IP
- To include Product Identity, you must publish through **DMsGuild** (revenue-sharing agreement)
- Full book text reproduction (use rule summaries and mechanical references only)

### Integration Restrictions
- **D&D Beyond**: No public API exists; scraping violates ToS
- **Roll20**: API does not expose compendium (IP/publisher restrictions)
- **Design principle**: Build around user-provided data and SRD content; import/export via user-authored JSON files, not platform connectors

### Labeling
D&D Beyond now labels 2024 content as "5.5e" and 2014 content as "5e". The app should support **ruleset profiles** for both, implemented as formula/behavior switches, not code forks.

---

## 10. Prioritized Feature Roadmap

### Must-Have (Core MVP)

These address the highest-frequency mechanics and the most common pain points across all research:

1. **Auto-Calculating Stats Engine** -- ability scores through all derived values, with instant recomputation on any source change
2. **HP Tracker** -- current/max/temp HP, bloodied indicator, death saves state machine with nat 1/nat 20 shortcuts
3. **Dice Roller** -- integrated with all modifiers, advantage/disadvantage management with proper cancellation logic
4. **Condition Toggles** -- with auto-applied mechanical effects (e.g., Poisoned = disadvantage on attacks/ability checks)
5. **Exhaustion Tracker** -- 2024 linear penalty model, auto-applied to all d20 rolls
6. **Spell Slot Tracker** -- correct tables per caster category (full/half/third), tap-to-expend, Long Rest reset
7. **Concentration Widget** -- tied to active spell, auto-compute save DC on damage
8. **Rest Workflows** -- guided Short/Long Rest with audit list of what refreshed
9. **Combat Dashboard** -- initiative entry, action/bonus/reaction availability, movement tracking
10. **Inventory** -- weight tracking, encumbrance warnings, attunement slots (max 3)
11. **2024 Origin Support** -- background-driven ASIs and Origin Feat selection in character creation
12. **Offline-First Storage** -- local database; works without connectivity
13. **Homebrew Flexibility** -- custom fields, manual override for any calculated value, house-rule toggles (flanking, encumbrance variant, etc.)
14. **Ruleset Profiles** -- 2014 (5e) and 2024 (5.5e) toggle, affecting formulas and available options

### Should-Have (Enhanced Play)

15. **Weapon Mastery Dashboard** -- per-weapon mastery label, effect reminders, triggered save buttons, Long Rest swap flow
16. **Multiclass Support** -- prerequisite validator, AC formula chooser, non-stacking Extra Attack guard, multiclass spell slot calculator
17. **Integrated Dice Roller with Presets** -- attack buttons with all bonuses pre-computed, save buttons, skill check buttons
18. **Concentration Timer** -- visual indicator with auto "Con Save" prompt on damage
19. **Inventory Weight Tracker** -- real-time encumbrance alerts
20. **Party Sharing** -- DM can view player HP/conditions/resources in real-time

### Nice-to-Have (Innovation)

21. **Exploration Mode** -- travel pace selector with auto roll-state effects, marching order, light/vision toggles
22. **Social Toolkit** -- NPC attitude notes, Charisma skill shortcuts, Influence Action helper
23. **Wild Shape / Mount Sub-Sheets** -- switchable stat blocks with proper 2024 Wild Shape rules
24. **Visual Status Indicators** -- HP bars, condition chips, concentration badges (inspired by VTT UX)
25. **Real-Time Party Feed** -- shared view of HP, Inspiration, Bloodied status for all players
26. **Export/Import** -- PDF export, JSON structured export for user-authored characters
27. **Predictive Tools** -- "next level" HP preview, level-up planning
28. **Accessibility** -- high contrast for dim environments, one-handed navigation, customizable layouts, screen reader support
29. **AI-Generated Portraits** -- integration with character art generation tools

---

## 11. Key Design Principles

1. **Support, don't enforce** -- the app is a decision support system, not a rules engine. DM override must always be possible.
2. **Source vs. derived** -- store raw values; compute everything else. Never let users manually enter a derived stat without flagging it as an override.
3. **Temporal awareness** -- the app should know whether the character is in combat, exploring, resting, or in social interaction, and surface relevant information accordingly.
4. **Reduce cognitive load** -- auto-apply conditions, auto-compute save DCs, auto-track advantage/disadvantage cancellation. The #1 user pain point is manual math errors and forgetting temporary modifiers.
5. **Mobile-first, one-handed** -- players hold dice or snacks in one hand. Primary rolls should be one-thumb operations.
6. **Offline is non-negotiable** -- game stores, basements, and remote cabins have poor connectivity. All core functionality must work without internet.
7. **Legal safety** -- build on SRD 5.2 (CC-BY-4.0), treat non-SRD content as user-provided, never scrape proprietary platforms.
8. **Flexibility over rigidity** -- toggleable house rules, customizable layouts, homebrew fields. Every table plays differently.
