---
name: azure-delivery
description: Use when evaluating or implementing Azure deployment, identity, storage, sync, or operational setup for this repository. Prefer the Microsoft Learn MCP server and official Microsoft documentation, keep hosting decisions aligned with the current architecture, and avoid premature cloud-specific coupling in the domain layer.
---

# Azure Delivery

## Use this skill when

- planning deployment on Azure
- selecting hosting, auth, data, or storage services
- implementing Azure-specific adapters, CI, or runtime configuration
- validating Azure operational limits, pricing-sensitive choices, or service support

## Required sources

Prefer official Microsoft documentation via the `microsoft-learn` MCP server when available.

Use it for:

- Azure App Service and deployment choices
- identity and authentication decisions
- storage, database, and networking questions
- current service capabilities and constraints

## Project-specific guidance

1. Keep the app architecture local-first even if Azure services are added later.
2. Do not push cloud concerns into `domain/`.
3. Prefer changes in `lib/` and configuration layers for infrastructure integration.
4. If Azure-only decisions force a major architecture shift, update:
   - `docs/design_guide.md`
   - `docs/tech_stack.md`

## Current repo position

- primary hosting target is Vercel; Azure is an option for future backend services (auth, storage, sync)
- Supabase is the planned database/sync layer when cloud features are introduced
- no production cloud adapter should be treated as settled until explicitly documented

## Helpful checks

- verify current Azure service support before recommending it
- prefer documented, supportable deployment paths over clever shortcuts
- document any service lock-in or operational tradeoffs in the same change
