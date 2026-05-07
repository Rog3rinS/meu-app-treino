# Performance audit (device)

This app is React Native (Expo + expo-router) with list-heavy screens (Home, History) and local DB (WatermelonDB). CI tests are not a substitute for device profiling.

## Quick checklist (5–10 min)

1. Build a dev client (recommended)

- `npx expo run:android` (or iOS equivalent)
- Use a release build when checking jank: `eas build --profile production --platform android` (for final confirmation)

2. Enable RN Performance Monitor

- Open the dev menu
- Turn on **Performance Monitor**
- Watch **JS FPS** and **UI FPS** while scrolling

3. Use React DevTools Profiler

- Start React DevTools
- Record while:
  - Opening Home
  - Scrolling Home list
  - Opening History
  - Scrolling History list
- Look for:
  - Large commits during scroll
  - Unnecessary re-renders of row components

## What to verify in this codebase

- Home list

  - Rows should be memoized (avoid re-render when unrelated state changes)
  - DB writes (toggle favorite/delete) should be wrapped in try/catch and not block UI

- History list

  - DB reads should be parallelized (`Promise.all`)
  - `FlatList` tuning: `initialNumToRender`, `windowSize`, `removeClippedSubviews` (Android)

- Session save
  - Ensure payload is validated/sanitized before DB writes
  - Avoid blocking UI with heavy synchronous work

## Red flags

- JS FPS drops < 45 on simple scroll
- UI FPS drops while JS FPS stays high (layout/rendering pressure)
- Row components re-render on every scroll tick
- Large synchronous JSON parsing on main thread during navigation

## Notes

- If you see periodic stalls, capture a trace with the platform profiler and correlate with DB queries and navigation transitions.
- Avoid adding heavy debug tooling in production builds.
