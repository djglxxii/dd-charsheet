---
name: dragonlance-domain
description: Use when working on Dungeons & Dragons 5e rules, Dragonlance-specific content, feat chains, rest logic, or encounter state in this repository. Re-open the product spec and research summary, keep rules data-driven, preserve separation between persistent character state and encounter state, and add tests for all non-trivial rule behavior.
---

# Dragonlance Domain

## Use this skill when

- editing `domain/`, `schemas/`, `store/`, or `tests/` for game mechanics
- implementing race, background, feat, spell, subclass, or level-up logic
- touching encounter start, merge, reset, or rest behavior

## Required documents

Read these first:

- `docs/specs/product-spec.md`
- `docs/research/dragonlance-research-summary.md`
- `docs/architecture/technical-architecture.md`

## Working rules

1. Treat standard 5e as the baseline and Dragonlance as a content and rules layer.
2. Put content definitions and rule evaluators in domain-oriented modules, not UI components.
3. Preserve the distinction between:
   - content definitions
   - character instances
   - encounter-session state
4. Keep calculations pure where possible.
5. Every non-trivial rules change needs tests.

## Specific project guardrails

- `Kender Taunt` scales from proficiency bonus and resets on long rest.
- `Kender Aptitude` must grant a constrained skill proficiency choice.
- Dragonlance feat prerequisites must be validated in the domain layer, not just in forms.
- Dragonlance mode grants an extra feat workflow at level 4.
- Encounter state must merge back through explicit policy rather than mutating the base character opportunistically.

## Minimum test expectations

- calculation correctness
- feat prerequisite correctness
- reset behavior
- encounter merge behavior
- Dragonlance progression triggers
