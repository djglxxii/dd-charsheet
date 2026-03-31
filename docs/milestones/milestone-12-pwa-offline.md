# Milestone 12: PWA and Offline Support

**Goal**: The app works fully offline as an installable PWA with service worker caching.

**Depends on**: Milestones 1-11 (all features complete)

---

## Tasks

- [ ] **12.1** Install and configure `@serwist/next` (or `next-pwa`): configure in `next.config.ts` to generate service worker, cache strategy (precache app shell, runtime cache API routes).
- [ ] **12.2** Create PWA manifest (`public/manifest.json`): name "DragonLance Sheet", standalone display, dark background, purple theme, icons at 192x192 and 512x512.
- [ ] **12.3** Create app icons: generate placeholder icons (dragon/d20 motif) at 192x192 and 512x512 in `public/`.
- [ ] **12.4** Add manifest and meta tags to `app/layout.tsx`: manifest link, theme-color meta, Apple touch icon.
- [ ] **12.5** Configure service worker for offline: precache all static assets and HTML shell, IndexedDB handles data (no network needed).
- [ ] **12.6** Build offline indicator (`components/offline-indicator.tsx`): banner/icon on network loss, "Offline -- all data saved locally" message, uses `navigator.onLine` and online/offline events.
- [ ] **12.7** Test offline behavior: load app, go offline, verify all features work (create character, roll dice, take damage, rest).

---

## Acceptance Criteria

- [ ] App installable as PWA on mobile (Add to Home Screen)
- [ ] After initial load, app works fully offline
- [ ] All character data persists across offline sessions
- [ ] Offline indicator appears when network unavailable
- [ ] Dice rolls, HP tracking, conditions, rests all work offline
- [ ] App displays correctly in standalone mode (no browser chrome)
