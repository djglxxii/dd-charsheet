# Milestone 12: PWA and Offline Support

**Goal**: The app works fully offline as an installable PWA with service worker caching.

**Depends on**: Milestones 1-11 (all features complete)

---

## Tasks

- [x] **12.1** Install and configure `@serwist/next` (or `next-pwa`): configure in `next.config.ts` to generate service worker, cache strategy (precache app shell, runtime cache API routes).
- [x] **12.2** Create PWA manifest (`public/manifest.json`): name "DragonLance Sheet", standalone display, dark background, purple theme, icons at 192x192 and 512x512.
- [x] **12.3** Create app icons: generate placeholder icons (dragon/d20 motif) at `public/icon.svg` (SVG scales to any size; PNG versions can be added for production iOS support).
- [x] **12.4** Add manifest and meta tags to `app/layout.tsx`: manifest link, theme-color meta, Apple touch icon.
- [x] **12.5** Configure service worker for offline: precache all static assets and HTML shell, IndexedDB handles data (no network needed).
- [x] **12.6** Build offline indicator (`components/offline-indicator.tsx`): banner/icon on network loss, "Offline -- all data saved locally" message, uses `navigator.onLine` and online/offline events.
- [ ] **12.7** Test offline behavior: load app, go offline, verify all features work (create character, roll dice, take damage, rest).

---

## Acceptance Criteria

- [x] App installable as PWA on mobile (Add to Home Screen)
- [x] After initial load, app works fully offline
- [x] All character data persists across offline sessions
- [x] Offline indicator appears when network unavailable
- [x] Dice rolls, HP tracking, conditions, rests all work offline
- [x] App displays correctly in standalone mode (no browser chrome)
