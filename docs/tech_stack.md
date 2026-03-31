## D&D Character Sheet App — Tech Stack

---

## 1. Language

**TypeScript** across the entire codebase. Type safety provides guardrails for both developers and AI coding agents, reducing hallucinations and catching errors at compile time.

---

## 2. Framework

**Next.js (App Router)**

* Built-in MCP endpoint (v16+) for AI agent integration
* Auto-generates `AGENTS.md` and `CLAUDE.md` for agent context
* Server components and API routes in one project
* Strong PWA support via `next-pwa` or `@serwist/next`

---

## 3. UI

**shadcn/ui + Tailwind CSS**

* Official MCP server — agents can fetch latest component source, docs, and props
* Components are copied into the project as editable files, not abstracted behind `node_modules`
* Tailwind utility classes for rapid, consistent styling
* Mobile-first responsive design out of the box

---

## 4. State Management

**Zustand**

* Lightweight, minimal boilerplate store for React
* Supports middleware (persist, devtools, immer)
* Clean separation of character data stores and session state stores
* Works well with TypeScript — fully typed stores out of the box

---

## 5. Local Storage (Primary)

**IndexedDB via Dexie.js**

* Offline-first — all functionality works without network
* Structured storage for character data and session state
* Supports the persistent vs volatile data separation outlined in the design guide
* Observable queries for reactive UI updates

---

## 6. Database (Future — Optional Sync)

**Supabase (PostgreSQL)**

* Official MCP server with OAuth, branching, and migrations
* Built-in auth, storage (for character portraits), and real-time subscriptions
* Only activated when sync/sharing features are implemented
* Not required for MVP

---

## 7. ORM (Future — Optional Sync)

**Prisma**

* Official MCP server for schema management, migrations, and queries
* Type-safe database access generated from schema
* Only relevant when cloud sync is introduced

---

## 8. Hosting

**Vercel**

* Official MCP server for deployment monitoring and project management
* Native Next.js support (zero-config)
* Edge functions for future API needs
* Free tier sufficient for initial deployment

---

## 9. Testing

**Playwright**

* Official Microsoft MCP server
* Accessibility-tree-based interaction (lightweight, reliable)
* Cross-browser and mobile viewport testing
* E2E testing for critical user flows (combat turns, rest workflows, dice rolls)

---

## 10. Summary

| Layer | Tool | MCP Server |
|-------|------|------------|
| Language | TypeScript | — |
| Framework | Next.js (App Router) | next-devtools-mcp |
| UI | shadcn/ui + Tailwind CSS | shadcn MCP |
| State | Zustand | — |
| Local Storage | Dexie.js (IndexedDB) | — |
| Database | Supabase (future) | Supabase MCP |
| ORM | Prisma (future) | Prisma MCP |
| Hosting | Vercel | Vercel MCP |
| Testing | Playwright | Playwright MCP |

---

## 11. Guiding Principle

Every layer was chosen for strong AI coding agent support (MCP servers, large training corpus, type safety) while meeting the app's core requirements: offline-first, mobile-first, and zero-friction gameplay.
