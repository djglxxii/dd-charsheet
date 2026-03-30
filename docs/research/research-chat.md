# Deep Research for a Real-Time D&D 5e Character Sheet App

## Game fundamentals and structure

A D&D campaign is best modeled as a repeating “scene loop” inside a longer series of adventures, with the Dungeon Master (DM) presenting situations and adjudicating outcomes. The 2024 rules glossary defines a **campaign** as “a series of adventures,” which is directly relevant to how you should model persistent character state over weeks/months of play (equipment, relationships, long-term conditions, XP, etc.). citeturn30view0

The 2024 “Rhythm of Play” section describes the table-facing loop in a way that maps cleanly to software UX: the DM describes a situation, the players say what they attempt, the DM decides whether that attempt succeeds automatically or calls for a roll, and then the DM narrates the result—repeat. citeturn5view0 This loop is mechanically “anchored” by **D20 Tests** (ability checks, saving throws, and attack rolls). citeturn25view3

D&D’s rules repeatedly frame play through the **three pillars**—combat, exploration, and social interaction—and the free 2024 rules explicitly point to those as the major modes a session can shift between, often mid-scene. citeturn5view0 The practical implication for a character sheet app is that your UI cannot assume a single mode. “Combat mode,” “travel mode,” and “conversation mode” need fast switching (or a unified “quick actions” surface) because the same scene may oscillate: e.g., negotiate with a suspicious guard (social) → chase through dim alleys (exploration + stealth checks) → initiative and a round-based skirmish (combat). citeturn11view0turn10view4turn7view0

Session composition is highly table-dependent (and the rules do not prescribe a ratio). Community discussions demonstrate wide variance—some groups report sessions that swing from mostly roleplay to mostly combat depending on the scenario and player choices. citeturn14search2turn14search9 That said, there are common pacing realities with direct UX consequences: combat can consume large amounts of real-world time, sometimes 30–60 minutes for a single battle when maps/minis come out, and it can feel “slow” when players deliberate or aren’t prepared on their turns. citeturn14search28turn14search30 Players also often report only ~1–2 combats per session in many campaigns, which implies the character sheet is frequently used for **non-combat navigation** (skills, tools, roleplay hooks, inventory, travel resources) rather than continuous initiative tracking. citeturn14search13

Time scales materially change what must be tracked:

- **Combat** is round/turn-based. A round is 6 seconds in-game, and initiative organizes turn order. citeturn7view1turn7view0  
- **Exploration** often runs in minutes/hours/days. The rules explicitly support the DM summarizing travel without exact distance math, but also provide structured travel pace rules when needed. citeturn10view1  
- **Rests** are key time gates for resource refresh: a Short Rest is 1 hour, a Long Rest is at least 8 hours (with additional constraints). citeturn13view1turn13view2  

A character sheet app should therefore treat “time state” as first-class: **in combat (round)** vs **in exploration (travel pace)** vs **resting** is not cosmetic; it changes available actions, the relevance of counters, and which rules apply. citeturn7view0turn10view2turn13view2

Notable 2024 revision shifts that directly impact sheet design during play include:

- Terminology and structure changes emphasizing “D20 Tests” as the umbrella for checks/saves/attacks, with a consistent step sequence and clear DC/AC targets. citeturn25view3  
- Character origin changes that tie ability score increases and a starting feat to **background**, and use “species” language; these affect character builders, level-up flows, and data modeling. citeturn16view0turn17view3turn32news43  
- Combat option expansions/clarifications (e.g., unarmed strikes explicitly covering damage, grappling, or shoving; weapon switching rules inside the Attack action), which change what “one button” should do in a combat panel. citeturn29view2turn29view0turn32news43  
- New martial-facing subsystem **Weapon Mastery**, including rules about learning, using per-weapon mastery properties, and swapping learned masteries on a Long Rest. citeturn28view0turn32news43  

## Roles and interactions

The DM is not just a narrator; the rules repeatedly position the DM as the final arbiter of *when* mechanics trigger and *what* target number matters. For D20 Tests, the DM determines target numbers (DC) and tells players whether rolls succeed; ability check DCs are “ultimately” set by the DM even when typical ranges are provided. citeturn25view3 The same pattern appears in action coverage: when a player describes an action not detailed in the rules, the DM decides whether it’s possible and what kind of D20 Test is required, if any. citeturn9view2

For app design, this means: **a character sheet cannot “hard enforce” the game.** It must support DM variance and table rulings. When an app is too rigid (e.g., enforcing a single DC rule, or preventing a roll type), it increases friction with the DM’s adjudication role.

Players, on the other hand, mostly operate by declaring intent and selecting from a constrained set of game objects: skills, attacks, spells, equipment interactions, and class features. The rules’ “one thing at a time” framing is especially useful for UX: even outside combat, the rules present actions as mutually exclusive in time-sensitive moments (e.g., in a social exchange, you might attempt to Influence someone or Search for body language, but not both simultaneously). citeturn9view2 This suggests a high-value UI pattern: **turn-like micro-structures** even outside initiative (a “what are you doing right now?” quick selector that prevents double-counting bonuses).

NPCs and the world are explicitly run by the DM. In social interaction, the rules state the DM assumes the roles of NPCs, and NPC attitude is categorized as Friendly, Indifferent, or Hostile. citeturn11view0 Social interaction proceeds both by roleplaying and by ability checks, and the text emphasizes that roleplay and the NPC’s personality strongly influence outcomes—even before dice are considered. citeturn11view0turn11view2 The sheet app’s job, therefore, is not to “auto-resolve” social scenes but to reduce cognitive load: surface relevant skills, proficiencies, and conversational levers quickly.

Persistent world-state changes often hinge on mechanical choices embedded in the rules. For example, the 2024 damage/healing rules explicitly discuss **knocking out** a creature rather than killing it when dropping it to 0 HP with a melee attack, and tie that to an Unconscious condition and a Short Rest-like recovery. citeturn12view0 That single option can create large downstream story differences (captives, interrogation, faction response), and it’s also a common “I forgot that rule existed” moment—ideal for contextual UI prompts.

## Character creation and sheet essentials

The 2024 free rules lay out character origin and ability score determination in a way that strongly informs app onboarding flows.

Character origin in 2024 explicitly consists of **background, species, and languages**. citeturn16view0 Background choice has multiple mechanical payloads: it influences ability score adjustments in Step 3, grants a feat, grants proficiencies (two skills + one tool), and provides starting equipment options. citeturn16view0turn19view0turn19view3

Ability scores in 2024 can be generated using three DM-approved methods: standard array, random generation (4d6 drop lowest), or point cost (27 points with a specified cost table). citeturn17view2turn17view1 After assigning scores, the rules instruct players to adjust ability scores **according to background**: increase one of three background-linked abilities by 2 and another by 1, or increase all three by 1, with the constraint that these increases can’t raise a score above 20. citeturn17view3 Ability modifiers are then obtained from a score→modifier table. citeturn18view0

### What must be represented on the sheet

A real-time character sheet needs to separately store **source stats** vs **derived stats** (and be able to recompute derived stats instantly when a source changes):

- **Six ability scores** and their modifiers. citeturn18view0  
- **Proficiency bonus** (changes with level; used widely). citeturn27view1turn20view2  
- **Skill proficiencies** and resulting bonuses; the rules provide the canonical skill list with example uses. citeturn27view1  
- **Saving throw proficiencies** and bonuses. citeturn27view1turn25view4  
- **Attacks and attack rolls**, which combine D20 Test structure with weapon proficiency rules. citeturn25view3turn27view1  
- **Armor Class**, including multiclass caveats when multiple features offer alternative AC calculations. citeturn24view0turn25view3  
- **Hit points**, maximum hit points, and hit point dice (hit dice) for rests/leveling. citeturn13view0turn20view2  
- **Initiative** (combat entry), plus turn/round context. citeturn7view0turn13view0  
- **Conditions** (binary except exhaustion) and other temporary states like concentration. citeturn13view3  
- **Inventory**, including carrying capacity and attunement. citeturn30view0turn30view2  

### Leveling and multiclassing as “sheet mutation events”

The 2024 level advancement rules provide a structured set of steps for gaining a level: choose class (or multiclass), adjust hit points and hit dice, record new class features, adjust proficiency bonus, and adjust derived numbers if ability modifiers changed. citeturn20view2turn20view3 This is a blueprint for a safe “level-up wizard” UX: your app should guide the user through each state mutation and then run a consistency check (“what else must update because my Con mod changed?”). citeturn20view1

Multiclassing introduces several high-risk edge cases for automation:

- Prerequisites: to qualify for a new class, you need at least 13 in the primary ability of the new class and your current classes. citeturn23view0  
- Proficiencies: you only gain some new class proficiencies when you take your first level in another class. citeturn24view2  
- AC: if you have multiple AC calculation methods, you must choose only one at a time. citeturn24view0  
- Extra Attack: Extra Attack features do not stack across classes. citeturn24view0  
- Multiclass spell slots: spell slots are computed by combining levels across caster classes using explicit rules (full caster levels + half caster levels rounded up), and pact magic has special interoperability. citeturn23view4turn24view0  

A practical design principle: treat multiclassing as a **rules-validated configuration** that selects from mutually exclusive formula paths (AC formula chooser, spell slot calculator type, resource recovery schedules), rather than as “just add another class block.”

## During-play mechanics and tracking needs

This section focuses on mechanics that regularly change mid-session and therefore require the fastest UX loops: a tap, a slider, a toggle, or a single roll button.

### Core resolution system

A D20 Test is used when outcomes are uncertain: roll 1d20 (or two dice if advantage/disadvantage), add relevant modifiers (ability modifier and sometimes proficiency bonus), then compare to a target number (DC for checks/saves; AC for attacks). citeturn25view3turn25view2 The rules provide typical DC bands (very easy 5 through nearly impossible 30). citeturn25view3

Advantage/disadvantage has very specific stacking and cancellation behavior: multiple sources of advantage still mean only two d20s; multiple sources of disadvantage still mean only two d20s; if you have both advantage and disadvantage, you have neither (roll one d20), regardless of how many sources exist. citeturn25view1 If a reroll/replacement effect is used while rolling with advantage/disadvantage, you reroll/replace only one die, not both (and the rules use Heroic Inspiration as an example reroll resource). citeturn25view2

**Why this matters for the sheet:** advantage/disadvantage is one of the most frequently toggled transient states in actual play, and mistakes are common when players juggle multiple sources. The UI must make it hard to “double advantage” or forget cancellation.

**High-value app features:**
- A persistent “Roll State” strip (Normal / Advantage / Disadvantage) applied to all relevant rolls until cleared, with an “explain” drawer listing user-entered sources (e.g., “Invisible target,” “Help action,” “Fast travel pace penalty”). citeturn25view1turn10view2  
- A roll resolution component that enforces the “doesn’t stack / cancels out” behavior automatically. citeturn25view1  

### Combat flow and high-frequency updates

Combat’s round/turn engine creates the highest interaction frequency. Initiative is central, rounds are 6 seconds, and the rules define turn structure and actions taken. citeturn7view1turn7view0

The 2024 rules explicitly define: you normally take one action at a time; bonus actions exist only if a rule grants one; and a reaction is an instant response to a trigger, limited to one until the start of your next turn. citeturn9view2turn9view0turn9view1 Critically, the rules also reinforce improvisation—players can do things beyond the action list, and the DM adjudicates. citeturn9view2

The rules glossary adds two combat-facing details with direct UI implications:

- The Attack action allows equipping or unequipping one weapon as part of the action, either before or after the attack. citeturn29view0  
- If you have multiple attacks (e.g., Extra Attack), you can move between those attacks. citeturn29view0  

**Why this matters for the sheet:** weapon switching, multiple attacks, and movement-between-attacks are common “turn math” pain points; an app can reduce turn time by making legal sequences obvious.

**High-value app features:**
- A “Turn Composer” that displays: Action (Attack/Magic/etc.), Bonus Action, Reaction availability, Movement remaining, and a simple “weapon equipped” indicator that can be toggled once per Attack action. citeturn9view0turn29view0  
- Auto-generated attack buttons that incorporate proficiency bonus rules (and warn if the character lacks weapon proficiency). citeturn27view1  

### Hit points, death saves, temporary HP, and “bloodied”

The damage/healing rules contain several state machines your app should model explicitly:

- Healing adds to current HP but cannot exceed max. citeturn12view4  
- Dropping to 0 HP triggers Unconscious (unless instant death applies), and then death saving throws: roll 1d20 each turn at 0 HP; 10+ is a success; track successes/failures until three of one kind; nat 1 counts as two failures; nat 20 restores 1 HP. citeturn12view0  
- Temporary hit points are a buffer; you lose them first; they don’t stack; and receiving temp HP does not count as healing (and doesn’t wake you at 0 HP). citeturn12view4  
- The glossary defines “Bloodied” as half HP or fewer, and notes elsewhere that it may trigger game effects even if it has no effect by itself. citeturn30view2turn12view3  

**Why this matters for the sheet:** players update HP constantly; mis-tracking death saves and temp HP is common during chaotic combats.

**High-value app features:**
- A single HP widget supporting: current HP (slider), temp HP (secondary field), max HP, and an always-visible “bloodied” indicator when at ≤50% HP. citeturn12view3turn30view2  
- A “Death Saves” mini-state machine with three success pips and three failure pips, plus rule-correct nat 1/nat 20 shortcuts. citeturn12view0  

### Concentration and conditions

Concentration is a high-cognitive-load rule because it interacts with damage, incapacitation, and casting another concentration effect. The glossary defines: concentration breaks if you start another concentration effect, if you take damage and fail a Constitution saving throw (DC 10 or half damage, capped at DC 30), or if you become incapacitated or die. citeturn13view3

Conditions are defined as temporary game states; they do not stack with themselves (except exhaustion), and the glossary enumerates a core condition list (e.g., Blinded, Charmed, Grappled, Prone, Unconscious). citeturn13view3turn29view3

**Why this matters for the sheet:** conditions are the primary source of advantage/disadvantage and turn restrictions.

**High-value app features:**
- A condition tray where each condition has: (1) a toggle, (2) an auto-applied mechanical summary (for user reference), and (3) an “end condition” note field for DM rulings. citeturn13view3turn29view3turn29view4  
- A concentration widget tied to a specific spell/effect with a one-tap “take damage” flow that computes the DC and prompts the saving throw. citeturn13view3  

### Rests and recovery

Rests are one of the most important “reset levers” for app automation.

A Short Rest is a 1-hour downtime period (with a requirement that you have at least 1 HP to start), and it allows spending hit dice: roll the die and add Constitution modifier per die spent; certain features recharge on a Short Rest; and the rest is interrupted by rolling initiative, casting a non-cantrip spell, or taking damage. citeturn13view1

A Long Rest is at least 8 hours (sleep at least 6 and at most 2 hours light activity), you must have at least 1 HP to start, you regain all HP and all spent hit dice, and exhaustion decreases by 1; you must wait at least 16 hours before starting another Long Rest; and it can be interrupted by initiative, casting a non-cantrip, taking damage, or 1 hour of walking/physical exertion. citeturn13view2turn13view0

**Why this matters for the sheet:** “per Short Rest” vs “per Long Rest” vs “per day” resources are among the most frequently forgotten elements.

**High-value app features:**
- A rest workflow that (a) asks the user what type of rest occurred, (b) performs rule-correct refresh actions, and (c) generates an “audit list” of what changed (HP, hit dice, features that recharge, exhaustion -1 on long rest). citeturn13view1turn13view2  

### Exploration and travel

Exploration includes sensing, navigation, object interaction, and hazards. The rules provide travel structure: a party can move at Fast/Normal/Slow pace, with explicit distances per minute/hour/day and mechanical tradeoffs such as disadvantage or advantage on Perception/Survival/Stealth checks depending on pace. citeturn10view2 The rules also recommend establishing marching order to help determine trap effects, who spots threats, and who is closest when a fight breaks out. citeturn10view1

Object interactions are time-sensitive: when time is short (such as combat), you get one free interaction per turn; additional interactions require the Utilize action. citeturn10view0 Vision and light rules matter frequently for exploration and stealth: dim light imposes disadvantage on sight-based Perception checks; darkness/heavy obscure effectively blinds you for trying to see into it. citeturn10view4

Carrying capacity is defined by size and Strength, with explicit carry and push/drag/lift multipliers, and speed limited to 5 feet when dragging/lifting/pushing more than carry capacity. citeturn30view0

**High-value app features:**
- A travel panel with pace selection (Fast/Normal/Slow), auto showing the mechanical effect and party distance per hour/day. citeturn10view2  
- A marching order quick list (“front/middle/back”) that can be updated outside combat. citeturn10view1  
- A light/visibility quick toggle that informs Stealth/Perception roll UI. citeturn10view4  
- Inventory that tracks total weight and flags carry thresholds. citeturn30view0  

### Social interaction support

The 2024 social interaction rules emphasize that NPC attitude (Friendly/Indifferent/Hostile) matters, and that social interactions progress through roleplaying and ability checks. citeturn11view0 The DM uses NPC personality and the character’s approach to determine reactions; roleplay can shift attitude and influence whether the DM even calls for dice. citeturn11view2

**High-value app features:**
- A “social toolkit” that surfaces Charisma-linked skills (Deception/Intimidation/Performance/Persuasion) plus Insight, with one-tap roll buttons and space for “NPC goals / leverage” notes. citeturn27view1turn11view2  

### Magic and spell slots

Spell rules create significant tracking load. The 2014 basic spellcasting rules explain the core slot mechanic: casting a spell expends a spell slot of that spell’s level or higher (a “groove” metaphor), and higher-level slots can be used for lower-level spells. citeturn33search10

The 2024 rules glossary defines **Ritual** casting as prepared ritual-tag spells cast with +10 minutes and without expending a spell slot (and not cast at a higher level). citeturn13view4 It also defines the **Magic action** and clarifies that spells with casting time 1 minute+ require the Magic action each turn and require maintaining concentration during the casting; if concentration is broken, the spell fails but the spell slot is not expended. citeturn13view2turn13view3

Spell slot progressions differ by class category. The 2024 free rules provide explicit spell slot tables for full casters, half casters, and third casters. citeturn37view0turn36view1turn35view4

**Spell slots table (Full caster)** citeturn37view0  

| Character level | 1st | 2nd | 3rd | 4th | 5th | 6th | 7th | 8th | 9th |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 2 | — | — | — | — | — | — | — | — |
| 2 | 3 | — | — | — | — | — | — | — | — |
| 3 | 4 | 2 | — | — | — | — | — | — | — |
| 4 | 4 | 3 | — | — | — | — | — | — | — |
| 5 | 4 | 3 | 2 | — | — | — | — | — | — |
| 6 | 4 | 3 | 3 | — | — | — | — | — | — |
| 7 | 4 | 3 | 3 | 1 | — | — | — | — | — |
| 8 | 4 | 3 | 3 | 2 | — | — | — | — | — |
| 9 | 4 | 3 | 3 | 3 | 1 | — | — | — | — |
| 10 | 4 | 3 | 3 | 3 | 2 | — | — | — | — |
| 11 | 4 | 3 | 3 | 3 | 2 | 1 | — | — | — |
| 12 | 4 | 3 | 3 | 3 | 2 | 1 | — | — | — |
| 13 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | — | — |
| 14 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | — | — |
| 15 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | — |
| 16 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | — |
| 17 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | 1 |
| 18 | 4 | 3 | 3 | 3 | 3 | 1 | 1 | 1 | 1 |
| 19 | 4 | 3 | 3 | 3 | 3 | 2 | 1 | 1 | 1 |
| 20 | 4 | 3 | 3 | 3 | 3 | 2 | 2 | 1 | 1 |

**Spell slots table (Half caster)** citeturn36view1turn37view0  

| Character level | 1st | 2nd | 3rd | 4th | 5th |
|---:|---:|---:|---:|---:|---:|
| 1 | 2 | — | — | — | — |
| 2 | 2 | — | — | — | — |
| 3 | 3 | — | — | — | — |
| 4 | 3 | — | — | — | — |
| 5 | 4 | 2 | — | — | — |
| 6 | 4 | 2 | — | — | — |
| 7 | 4 | 3 | — | — | — |
| 8 | 4 | 3 | — | — | — |
| 9 | 4 | 3 | 2 | — | — |
| 10 | 4 | 3 | 2 | — | — |
| 11 | 4 | 3 | 3 | — | — |
| 12 | 4 | 3 | 3 | — | — |
| 13 | 4 | 3 | 3 | 1 | — |
| 14 | 4 | 3 | 3 | 1 | — |
| 15 | 4 | 3 | 3 | 2 | — |
| 16 | 4 | 3 | 3 | 2 | — |
| 17 | 4 | 3 | 3 | 3 | 1 |
| 18 | 4 | 3 | 3 | 3 | 1 |
| 19 | 4 | 3 | 3 | 3 | 2 |
| 20 | 4 | 3 | 3 | 3 | 2 |

**Spell slots table (Third caster)** citeturn35view4  

| Character level | 1st | 2nd | 3rd | 4th |
|---:|---:|---:|---:|---:|
| 3 | 2 | — | — | — |
| 4 | 3 | — | — | — |
| 5 | 3 | — | — | — |
| 6 | 3 | — | — | — |
| 7 | 4 | 2 | — | — |
| 8 | 4 | 2 | — | — |
| 9 | 4 | 2 | — | — |
| 10 | 4 | 3 | — | — |
| 11 | 4 | 3 | — | — |
| 12 | 4 | 3 | — | — |
| 13 | 4 | 3 | 2 | — |
| 14 | 4 | 3 | 2 | — |
| 15 | 4 | 3 | 2 | — |
| 16 | 4 | 3 | 3 | — |
| 17 | 4 | 3 | 3 | — |
| 18 | 4 | 3 | 3 | — |
| 19 | 4 | 3 | 3 | 1 |
| 20 | 4 | 3 | 3 | 1 |

**High-value app features:**
- Spell slot counters with “tap to expend” and a structured reset on Long Rest. citeturn13view2turn37view0  
- A casting UI that captures: casting time, concentration requirement, ritual option, and component notes. citeturn13view2turn13view4turn13view3  

### Inventory, carrying, attunement

The glossary defines attunement as a bond required by some magic items, and caps attunement at **three magic items at a time**. citeturn30view2 Carrying capacity is explicitly formula-driven by size and Strength, making it feasible to automate weight calculations and warnings. citeturn30view0

## Practical pain points and app opportunities

### Observed friction points in real play

Combat frequently bogs down due to players taking too long on turns, often from indecision or not knowing their class/features; community discussion highlights this as a common frustration. citeturn14search30 Many DMs also anticipate battles taking substantial real-world time when tactical mapping is used, which amplifies the cost of “searching the sheet.” citeturn14search28

Another major usability fact: a large portion of tables prefer tactical grid combat (or at least structured maps), while others prefer theater-of-the-mind, suggesting your app should work equally well with or without a battlemat-style interface. citeturn14search10

### UI/UX opportunities that directly reduce cognitive load

A high-performing sheet app can improve play by reducing mechanical lookup time and preventing common arithmetic/state mistakes implied by the rules:

- **Derived-value correctness**: Proficiency bonus is used in many places but “doesn’t stack” on a single roll; expertise doubles it only once. A sheet app should compute bonuses without letting users accidentally add proficiency twice. citeturn27view1  
- **Rapid advantage/disadvantage management**: Since advantage/disadvantage cancels out even if there are multiple sources, an app should show the *net* state and let players record sources for clarity. citeturn25view1  
- **Rest-based refresh**: Since Long Rest and Short Rest have explicit interruption rules and different refresh effects, manual tracking is error-prone; a guided “Rest” action can make tables much smoother. citeturn13view1turn13view2  

image_group{"layout":"carousel","aspect_ratio":"16:9","query":["D&D 5e character sheet official","D&D Beyond character sheet interface","Roll20 D&D 5e character sheet","Foundry VTT D&D 5e character sheet"],"num_per_query":1}

### Innovation targets suited to a “live play” app

Weapon Mastery is an especially strong innovation hook because it introduces per-weapon tactical effects and a learn/swap loop: mastery properties are tied to weapons; eligible classes learn a limited number, can use them repeatedly, and can swap a learned option on a Long Rest. citeturn28view0 This supports UI patterns like “attack button + mastery rider” and a Long Rest “swap mastery” wizard. citeturn28view0turn13view2

Another inspiration point comes from VTT UX: Foundry’s D&D 5e system describes token rings and visual indications for damage/healing/status/targeting, demonstrating the value of **status visualization** over text-only tracking. citeturn34search2 Translating that into a character sheet app suggests: large, glanceable HP bars; condition chips; and “concentration active” badges.

### Edge cases and flexibility requirements

Some rules complexities are explicitly present in the 2024 text and should be supported flexibly:

- Multiclassing special rules (non-stacking Extra Attack; choose one AC calculation; mixed spell slot computations; pact magic interoperability). citeturn24view0turn23view4  
- Unarmed strike as a multi-outcome action (damage vs grapple vs shove, with shove DC formula using proficiency and Strength modifier). citeturn29view2turn25view4  
- Travel pace changing roll states (fast pace imposing disadvantage on certain checks; slow pace granting advantage). citeturn10view2turn25view1  

For table-dependent or optional rules, the safest design is “toggleable rules modules.” For example, flanking is widely discussed as an optional rule in the DMG (commonly implemented as advantage on melee attacks when positioned appropriately), and many tables adopt house variations; that kind of rule should be a campaign setting toggle rather than hardcoded. citeturn31search3turn31search1

### Integration and offline constraints without violating terms

Legal/ToS constraints materially shape integration strategy:

- D&D Beyond staff have stated there is **no public API**, and they point users back to Terms of Service; other forum history notes that until an API exists they must block scripts/bots from scraping the website. citeturn34search7turn34search12  
- Community discussion indicates character pages sometimes expose a “/json” view but that it may be incomplete for practical export needs, making “screen scrape HTML” an unreliable and likely ToS-sensitive approach. citeturn34search0turn34search8  
- Roll20 community discussion suggests the Roll20 API does not expose compendium access, explicitly citing IP/publisher agreement concerns; treat this as a strong signal not to design around extracting licensed compendium text from Roll20. citeturn34search5  

Practical implication: design imports/exports around **user-provided files and user-entered data**, and around rules text you are legally allowed to redistribute (see SRD guidance below), rather than “connectors” that pull proprietary content. citeturn34search7turn32search9

## Sources and best practices

### Using official rules safely in a digital product

For D&D-compatible tools, the most legally robust path is to build from SRD content that’s explicitly licensed for reuse and treat non-SRD content as user-provided or separately licensed.

Wizards released **SRD 5.1** under Creative Commons Attribution 4.0 (CC‑BY‑4.0), and the SRD PDF includes an explicit attribution statement guideline (and indicates you may add a “compatible with fifth edition” statement). citeturn32search4

For the 2024 rules revision, D&D Beyond announced SRD **5.2** as a modernization/expansion of SRD 5.1 aligned to the revised core rulebooks, and stated it would be available under Creative Commons. citeturn32search3turn32search2 D&D Beyond’s SRD page confirms both SRD 5.1 and 5.2 are available under CC‑BY‑4.0 and can be used together with proper attribution, while noting SRD 5.2 is based on the 5.5e rules. citeturn32search9

This matters because the 2024 ecosystem is often presented as an update rather than a brand-new edition. Polygon’s coverage describes multiple changes intended to streamline or shift mechanics while remaining compatible with 2014 material, including background-driven ability score increases and origin feats, weapon mastery, and terminology updates like “species.” citeturn32news43

### Practical handling of 2014 vs 2024 rules in the app

A subtle but important ecosystem update: D&D Beyond content labeling has shifted over time; the Weapon Mastery guide includes an editor’s note (dated March 2, 2026) stating that what the article calls “2024” is now labeled “5.5e” on D&D Beyond, with 2014 labeled “5e,” and that both remain supported and compatible. citeturn28view0

From an app perspective, the safest architecture is “ruleset profiles”:

- **Ruleset profile: 2014 (5e)** with formulas and text consistent to SRD 5.1 + the user’s own purchased/reference material. citeturn32search4  
- **Ruleset profile: 2024 (updated/5.5e)** with rules consistent to SRD 5.2 + 2024 free rules + the user’s own content. citeturn32search9turn25view3  

Additionally, implement “patch layers” for table options (flanking, encumbrance strictness, etc.) as toggles, not forks. citeturn31search3turn30view0

### MVP feature priorities grounded in the research

**Must-have MVP capabilities (player-facing, real-time use)**  
These are directly tied to the highest-frequency rules operations: D20 Tests, combat turn economy, HP/conditions, rests, and spell slots. citeturn25view3turn9view0turn12view0turn13view2turn37view0  

- Fast roll surface for ability checks, saving throws, and attack rolls, including advantage/disadvantage rules and “proficiency doesn’t stack” correctness. citeturn25view1turn27view1  
- Core derived stats engine: ability modifiers, proficiency bonus, skill bonuses, save bonuses, and equipped-weapon attack buttons. citeturn18view0turn27view1turn29view0  
- Combat dashboard: initiative entry, action/bonus action/reaction availability, movement reminders, and quick access to Attack/Magic actions. citeturn7view0turn9view0turn13view2  
- HP state machine: current/max HP, temp HP, bloodied indicator, death saves tracker, and stabilization helpers. citeturn12view0turn12view4turn30view2  
- Condition + concentration tracking with rule summaries and “take damage → concentration check DC” helper. citeturn13view3turn29view4  
- Rest workflows: Short Rest (hit dice spending) and Long Rest (full recovery and exhaustion -1), including interruption reminders. citeturn13view1turn13view2  
- Spell slot tracker using the correct class-category table (full/half/third), plus ritual markers and concentration flags. citeturn37view0turn36view1turn13view4turn13view3  
- Inventory with attunement slots (max 3) and carry capacity warnings. citeturn30view2turn30view0  
- Local-first storage and offline access for character data (critical for in-person play, poor Wi‑Fi, and travel), designed so rules text beyond SRD is optional or user-provided. citeturn34search7turn32search9  

**Nice-to-have enhancements (high leverage, but not required for MVP)**  
These amplify flow, immersion, and “reduce admin,” and several are explicitly enabled by 2024 changes.

- Weapon Mastery support: per-weapon mastery label, trigger reminder, and a Long Rest “swap mastery” flow. citeturn28view0turn13view2  
- Multiclass correctness features: prerequisite validator, AC calculation chooser, non-stacking Extra Attack guardrails, and multiclass spell slot calculator. citeturn23view0turn24view0turn23view4  
- Exploration mode tools: travel pace selector (with auto-roll-state effects), marching order notes, light/vision toggles, and hazard timers. citeturn10view2turn10view1turn10view4turn30view0  
- Social mode tools: NPC attitude notes (Friendly/Indifferent/Hostile), “approach/goal” fields, and skill shortcuts. citeturn11view0turn27view1  
- Visual “status ring” concepts (HP/conditions/targeted) inspired by VTT UX patterns, adapted for a mobile sheet UI. citeturn34search2  
- Export/share modes: PDF export, read-only share links, or structured JSON export for the *character you authored in your app*—without scraping proprietary platforms. citeturn34search7turn34search0  
- House-rule toggles (e.g., flanking variants) implemented as campaign settings, not hard assumptions. citeturn31search3turn31search1
