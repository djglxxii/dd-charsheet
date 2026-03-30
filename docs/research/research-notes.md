# Research Notes - Working Document

## Key Themes Across All Three Sources

### Universal Agreement Points
- All three sources structure analysis around the same 6 sections: game fundamentals, roles/interactions, character creation, during-play mechanics, pain points, and sources/licensing
- All emphasize the 2024 rules revision (sometimes called "5.5e") as the target ruleset, with backward compatibility to 2014 ("5e")
- All identify the "three pillars" (Combat, Exploration, Social) as fluid states that shift mid-scene, not discrete modes
- All stress that the DM is the final arbiter - the app CANNOT hard-enforce rules
- All converge on offline-first/local storage as non-negotiable
- All recommend SRD 5.2 (CC-BY-4.0) as the legal foundation

### Source-Specific Unique Contributions

**research-chat.md (ChatGPT Deep Research)**
- Most detailed on rules mechanics: full spell slot tables for full/half/third casters
- Coined useful UX patterns: "Turn Composer", "Roll State strip", "condition tray"
- Explicit about what CANNOT be done: no D&D Beyond API, no Roll20 compendium scraping
- Detailed advantage/disadvantage cancellation logic
- Weapon Mastery learn/swap loop on Long Rest
- "Toggleable rules modules" for house rules (flanking, etc.)

**research-grok.md (Grok)**
- Most concise and action-oriented
- Unique emphasis on Wild Shape as a switchable temp stats/THP pool edge case
- Mentions accessibility: screen-reader support, high-contrast, voice input
- Notes "one leveled spell per turn" as a 2024 rule
- Highlights predictive calculations ("next level HP") as post-MVP
- Mentions party sharing/export logs for DM visibility in MVP

**research-gemini.pdf (Gemini)**
- Most architecturally oriented - frames everything as system design
- Unique Weapon Mastery properties table: Topple, Nick, Vex, Graze, Push, Cleave with specific weapons and effects
- Temporal scales table: Combat Round (6s), Exploration Turn (10min), Short Rest (1hr), Long Rest (8hr)
- NPC Attitude table with DC logic: Friendly=advantage, Indifferent=standard, Hostile=disadvantage
- Level tier table: Tier 1-4 with PB and gameplay focus
- Key 2024 change: half-casters now round UP for multiclass spell slots (was round down in 2014)
- 2024 Exhaustion simplified: -2 to all d20 tests + -5ft speed per level (was 6 disparate tiers)
- 2024 Surprise changed: disadvantage on initiative roll instead of lost turn
- Spell redesigns: Conjure Animals now "spectral pack" area damage; Sleep/Color Spray use saves not HP pools; healing spells doubled
- Encumbrance: Standard = 15 x STR; Variant more restrictive; Encumbered = -10 speed; Heavily = -20 speed + disadvantage
- Accessibility specifics: high contrast for candlelit environments, one-handed navigation, customizable layouts
- Product Identity restrictions: no Beholders, Mind Flayers, Strahd, Tiamat without DMsGuild
- Heroic Inspiration can be passed to another player (real-time notification need)

### Data Model Implications (Synthesized)
- Source stats vs derived stats must be separated
- Ability scores -> modifiers -> proficiency -> skill/save bonuses -> attack bonuses (dependency chain)
- AC has multiple mutually exclusive calculation methods (multiclass issue)
- HP state machine: current/max/temp/bloodied/death saves/unconscious/stable
- Conditions are toggles (except exhaustion which has levels)
- Resources are categorized by refresh timing: per turn, per short rest, per long rest, per day
- Spell slots vary by class category (full/half/third) and multiclass requires special calculation
- Attunement capped at 3 magic items

### MVP Feature Consensus (All 3 Sources Agree)
1. Auto-calculating derived stats engine
2. Real-time HP tracking (current/max/temp/bloodied/death saves)
3. Condition toggles with auto-applied mechanical effects
4. Advantage/disadvantage management with cancellation logic
5. Integrated dice roller with all modifiers
6. Spell slot tracker (full/half/third caster tables)
7. Rest workflows (short/long) with correct resource refresh
8. Combat dashboard (initiative, action economy tracking)
9. Inventory with weight/encumbrance and attunement (max 3)
10. Offline-first local storage
11. 2024 rules compliance with 2014 toggle option
12. Homebrew/house-rule flexibility (custom fields, toggleable optional rules)

### Post-MVP Consensus
- Weapon Mastery dashboard (all 3 mention but Gemini has most detail)
- Multiclass spell slot calculator
- Real-time party feed / DM live view
- Travel/exploration mode tools
- Social interaction toolkit
- Wild Shape / mount sub-sheets
- VTT integration (where legally possible)
- Export/import (JSON, PDF)

### Legal/Licensing Summary
- SRD 5.1: CC-BY-4.0 (2014 rules base)
- SRD 5.2: CC-BY-4.0 (2024 rules base) - released 2025
- Creative Commons is "irrevocable" - safer than old OGL
- Must avoid Product Identity (Beholders, Mind Flayers, Strahd, Tiamat, etc.)
- DMsGuild required for Product Identity content (revenue-sharing)
- No D&D Beyond public API exists
- No Roll20 compendium API access (IP restrictions)
- Design around user-provided data + SRD content only
