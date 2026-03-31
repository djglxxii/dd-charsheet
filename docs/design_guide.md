## D&D Character Sheet App — Design Guide (Player-Focused, Low-Friction)

---

## 1. Purpose

This application is a **player companion tool** designed to reduce friction during live Dungeons & Dragons sessions.

It is **not**:

* A full rules engine
* A DM authority system
* A complete rules compendium

It **is**:

* A real-time decision support tool
* A fast-access interface for actions, rolls, and resources
* A system that minimizes thinking overhead and manual tracking

The primary goal:

> Help the player answer, instantly: *“What can I do right now, and what do I roll?”*

---

## 2. Core Design Philosophy

### 2.1 Support, Don’t Enforce

* Never block actions due to rules
* Allow overrides everywhere
* Assume DM rulings supersede system logic

### 2.2 Speed Over Completeness

* Optimize for most common actions
* Avoid deep navigation for frequent tasks
* Defer edge-case correctness when it adds friction

### 2.3 Source vs Derived Data

* Store only base inputs
* Compute everything else
* Allow overrides with clear visibility

### 2.4 Time Awareness

The system must understand context:

* Combat
* Exploration
* Social interaction
* Resting

UI and available actions should adapt accordingly.

### 2.5 One-Handed Operation

* All core actions must be reachable with a thumb
* Minimize typing
* Favor taps over navigation

### 2.6 Offline First

* No network dependency
* All functionality must work locally
* Sync is optional, not required

---

## 3. Player Interaction Model

Players repeatedly perform a small set of actions:

* Roll something
* Take damage or heal
* Use an ability or spell
* Track remaining resources
* Reference a stat or feature
* Apply/remove a condition
* Take a rest

The app must optimize for these high-frequency interactions.

---

## 4. Application Structure

### 4.1 Main Screen (Play Screen)

This is the default and most important screen.

**Must display:**

* Current HP / Max HP / Temp HP
* Armor Class
* Speed
* Passive Perception
* Active conditions
* Concentration status
* Exhaustion level
* Inspiration
* Action / Bonus Action / Reaction availability
* Top actions (attacks, spells, abilities)
* Resource summary (slots, uses, hit dice)

**Goal:**
Zero navigation for 80% of gameplay actions.

---

### 4.2 Character Core

Contains stable character data:

* Class(es) and level(s)
* Ability scores
* Proficiencies
* Saving throws
* Skills
* Feats and features
* Senses, languages
* Character portrait (user-uploaded image)

This is edited infrequently.

---

### 4.3 Combat Dashboard

Focused, high-density interface for combat.

**Features:**

* Initiative tracking
* Attack buttons (pre-calculated)
* Spell casting shortcuts
* Action economy tracker
* Movement tracking
* Concentration tracking
* Death saves UI
* Bloodied indicator

---

### 4.4 Spells & Features

**Requirements:**

* Prepared vs known filtering
* Cast with slot (tap-to-use)
* Ritual casting option
* Concentration toggle
* Usage tracking (per rest)

**Optimization:**

* Favorites/pinned spells at top
* Avoid full detail page for common spells

---

### 4.5 Inventory

**Capabilities:**

* Equipped vs carried distinction
* Weight tracking
* Encumbrance warnings
* Attunement slots (max 3)
* Consumables with quick-use buttons
* Charges/ammo tracking

---

### 4.6 Notes & Campaign Memory

**Include:**

* NPC notes
* Quest tracking
* Location notes
* Player reminders
* Freeform notes

This reduces non-mechanical friction.

---

## 5. Core Systems

---

### 5.1 Derived Stats Engine

**Inputs:**

* Ability scores
* Proficiencies
* Equipment
* Class features

**Outputs:**

* Modifiers
* Skills
* Saving throws
* AC
* Initiative
* Spell DC / attack
* Max HP

**Rules:**

* Always auto-recalculate
* Never store derived values permanently
* Support manual override

---

### 5.2 Dice System

**Must support:**

* Normal roll
* Advantage
* Disadvantage
* Automatic modifier inclusion

**Enhancements:**

* Roll presets (Attack, Skill, Save)
* Roll explanation (breakdown of bonuses)

---

### 5.3 HP System

**Track:**

* Current HP
* Max HP
* Temporary HP

**Behaviors:**

* Temp HP absorbs first
* Bloodied indicator (≤ 50%)
* Auto transition to death saves at 0 HP

---

### 5.4 Death Saves

**Flow:**

* Track successes and failures
* Nat 1 = 2 failures
* Nat 20 = regain 1 HP
* 3 successes = stable
* 3 failures = death

---

### 5.5 Conditions System

**Requirements:**

* Toggleable condition list
* Automatic mechanical effects
* Visual indicators

**Special handling:**

* Exhaustion (stacking, linear penalty)

---

### 5.6 Concentration System

**Track:**

* Active spell
* Damage-triggered save

**Behavior:**

* Auto-calculate DC
* Prompt on damage

---

### 5.7 Resource Tracking

Track:

* Spell slots (by level)
* Class feature uses
* Hit dice
* Item charges

**Must support:**

* Tap-to-use
* Rest-based reset

---

### 5.8 Rest System

#### Short Rest

* Spend hit dice
* Recover applicable features

#### Long Rest

* Restore HP
* Restore spell slots
* Recover hit dice (half total)
* Reduce exhaustion

**UI Requirement:**
Show summary of what changed.

---

## 6. Session State vs Character Data

### 6.1 Character Data (Persistent)

* Ability scores
* Class levels
* Equipment
* Spells
* Features

### 6.2 Session State (Volatile)

* Current HP
* Temp HP
* Used spell slots
* Used abilities
* Conditions
* Concentration
* Action economy state
* Temporary effects

This separation is critical for clean architecture.

---

## 7. Interaction Optimizations

### 7.1 Favorites System

Allow pinning:

* Attacks
* Spells
* Skills
* Features

### 7.2 Explain Values

Tap any number to see:

* Base value
* Modifiers
* Source contributions

### 7.3 Smart Prompts

Examples:

* Damage → prompt concentration check
* 0 HP → switch to death saves
* Rest → show recovery options

### 7.4 Action Economy Tracker

Track:

* Action used
* Bonus action used
* Reaction used

Reset each turn.

---

## 8. Customization & Flexibility

### Must Support:

* Manual overrides
* Custom spells/items/features
* House rules toggles
* Custom notes and fields

### Examples:

* Custom feats
* Homebrew weapons
* Modified spell effects
* Table-specific mechanics

---

## 9. MVP Scope

### Core Features (Required)

1. Character creation/import
2. Derived stats engine
3. HP and death save tracking
4. Dice roller (adv/disadv)
5. Condition tracking
6. Spell slot tracking
7. Concentration tracking
8. Rest workflows
9. Combat dashboard
10. Inventory tracking
11. Notes system
12. Offline storage
13. Manual overrides

---

## 10. Deferred Features

Add later:

* Party sharing / DM view
* Multiclass edge-case automation
* Exploration tools (travel pace, etc.)
* Predictive leveling tools
* Export/print polish
* AI integrations

---

## 11. Technical Architecture Overview

### Layers

**1. Domain Layer**

* Character data
* Rules engine

**2. Session Layer**

* Active play state

**3. Application Layer**

* Use cases (roll, rest, damage, etc.)

**4. UI Layer**

* Screens and interaction

**5. Persistence Layer**

* Local storage (primary)
* Optional sync (future)

---

## 12. Key Success Criteria

The app succeeds if:

* A player can take a full turn without navigating away from the main screen
* No manual math is required during play
* Common actions take ≤ 2 taps
* Players never ask:

  * “What’s my modifier again?”
  * “How many slots do I have left?”
  * “What do I roll for this?”

---

## Final Principle

> Reduce thinking, reduce tapping, reduce remembering.

Everything in the app should serve that goal.
