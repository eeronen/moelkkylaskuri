# Maestro E2E Tests

## What is Maestro?

[Maestro](https://maestro.mobile.dev/) drives a real device or emulator exactly as a user would, giving you confidence that the fully-built app works end-to-end — SQLite on-device, real renders, real tap targets.

## Prerequisites

1. **Install Maestro CLI**
   ```bash
   curl -Ls "https://get.maestro.mobile.dev" | bash
   ```

2. **Build and install the test APK** on a connected device / running emulator:
   ```bash
   npx expo run:android --variant releaseTest
   ```
   The `releaseTest` variant behaves like `release` (JS bundle compiled, Hermes optimized, no Metro server needed) but uses the app ID `eeronen.molkkylaskuri.test`, so it installs alongside the real app without touching its data. Debug signing is used so you don't need the release keystore.

3. **Confirm the device is visible:**
   ```bash
   adb devices
   ```

## Running the flows

Run a single flow:
```bash
maestro test .maestro/flows/01_full_game.yaml
```

Run all flows sequentially:
```bash
maestro test .maestro/flows/
```

Run in CI (exits with non-zero on failure):
```bash
maestro test --format junit --output results.xml .maestro/flows/
```

## Flows

| File | What it covers |
|---|---|
| `01_full_game.yaml` | Full happy-path game from player selection to results |
| `02_player_management.yaml` | Adding/removing players, duplicate name validation |
| `03_undo_redo.yaml` | Undo and redo during a game |
| `04_settings.yaml` | Toggling settings, verifying the effect, and persistence after app restart |
| `05_resume_game.yaml` | Closing the app mid-game and resuming with scores intact |

## Notes

- Every flow uses `clearState: true` on launch so they are fully independent and can be run in any order.
- The flows use **Finnish UI strings** (`fi` locale). If the device language is not Finnish, change it in the device system settings, or open the app's Settings screen and switch the language to Finnish before running the flows.
- Maestro's `tapOn` with `text` performs a case-insensitive substring search across all visible text elements.
- For the undo/redo flow the undo button renders as the Unicode arrow `↶` — Maestro matches it via its text content.
- JS changes require a full rebuild (`npx expo run:android --variant release`) since the release build does not connect to Metro.
  For rapid iteration during development, `npx expo run:android` (debug build) also works with Maestro and supports hot reload.
