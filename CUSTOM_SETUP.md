# Custom Setup Documentation

This document describes all customizations and differences from a standard React Native setup to help with future upgrades.

## Overview

Molkkylaskuri is a bare React Native app with Expo modules integration for SQLite database functionality.

---

## 1. Expo Modules Integration (Bare React Native)

### Why?

We use `expo-sqlite` for database functionality in a bare React Native project (not Expo managed).

### Required Package

- `expo` - Core package for Expo modules infrastructure
- `expo-sqlite` - SQLite database with modern synchronous API

### Native Android Changes

#### `android/settings.gradle`

```gradle
// Added after plugins and extensions
apply from: new File(["node", "--print", "require.resolve('expo/package.json')"].execute(null, rootDir).text.trim(), "../scripts/autolinking.gradle")
useExpoModules()
```

#### `android/app/src/main/java/com/molkkylaskuri/MainApplication.kt`

```kotlin
import expo.modules.ApplicationLifecycleDispatcher

class MainApplication : Application(), ReactApplication {
  override fun onCreate() {
    super.onCreate()
    ApplicationLifecycleDispatcher.onApplicationCreate(this)  // Added
    loadReactNative(this)
  }
}
```

#### `android/app/src/main/java/com/molkkylaskuri/MainActivity.kt`

```kotlin
import android.os.Bundle
import expo.modules.ReactActivityDelegateWrapper

class MainActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    setTheme(R.style.AppTheme);  // Required for expo-splash-screen
    super.onCreate(null)
  }

  override fun createReactActivityDelegate(): ReactActivityDelegate =
    ReactActivityDelegateWrapper(this, DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled))
}
```

---

## 2. Database Architecture

### expo-sqlite Usage

- **Synchronous API**: All database operations use `runSync()`, `getAllSync()`, `getFirstSync()`
- **No async/await**: Database functions are **synchronous** (not async)
- **Single instance**: Database connection is cached in `getGameDatabase()`

### Key Files

- `react-app/Views/Database/utils/GameDatabase.ts` - Database initialization
- `react-app/Views/Database/utils/CreateDatabase.ts` - Table creation and migrations
- `react-app/Views/Database/Games.ts` - Game operations
- `react-app/Views/Database/Players.ts` - Player operations
- `react-app/Views/Database/Throws.ts` - Throw tracking
- `react-app/Views/Database/Placements.ts` - Game results

### Redux Middleware Integration

Database operations are triggered by Redux actions via middleware:

- `react-app/store/Scores/syncGamesToDatabase.ts`
- `react-app/store/Scores/SyncThrowsToDatabase.ts`
- `react-app/store/Players/SyncPlayersToDatabase.ts`

---

## 3. Testing Configuration

### `jest.config.js`

```javascript
transformIgnorePatterns: [
  'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo-sqlite)/)',
];
```

**Why**: Expo modules need to be transformed by Babel/Jest.

### `testSetup.ts`

```javascript
jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(),
}));
```

**Why**: Mock expo-sqlite for unit tests.

---

## 4. Dependencies

### Core Dependencies (Beyond Standard RN)

```json
{
  "expo": "^53.0.13",
  "expo-sqlite": "^55.0.8",
  "@reduxjs/toolkit": "^2.11.2",
  "react-redux": "^9.2.0",
  "react-native-localize": "^2.2.6",
  "react-native-linear-gradient": "^2.6.2",
  "react-native-svg": "^15.15.1",
  "react-native-safe-area-context": "^5.5.2"
}
```

### Type Definition Adjustments

Due to compatibility issues with React Native 0.83:

```json
{
  "@types/react-redux": "^7.1.33", // NOT v9.x - doesn't exist
  "@types/react-test-renderer": "^19.0.0" // Matches React 19
}
```

---

## 5. Package Manager Configuration

### npm vs yarn

Project uses **npm** with `package-lock.json`. The `yarn.lock` exists but may be outdated.

### Installation Commands

```bash
npm install  # Standard, no --legacy-peer-deps needed after fixing types
```

---

## 6. State Management

### Redux Toolkit Setup

- Store: `react-app/store/index.ts`
- Slices:
  - `Application` - Navigation and game state
  - `Players` - Player management
  - `Scores` - Game scores with undo/redo support (uses immer for time travel)

### Middleware Chain

1. Redux Toolkit default middleware
2. Database sync middleware (Games, Throws, Players)
3. Redux Logger (development only)

---

## 7. Build Configuration

### Android

- **Namespace**: `eeronen.molkkylaskuri`
- **Min SDK**: Inherited from root project
- **Target SDK**: Inherited from root project
- **Version Code**: 20
- **Version Name**: 2026.3.0

### Gradle

- Uses Kotlin for MainActivity and MainApplication
- Expo modules autolinking via settings.gradle
- React Native autolinking for standard RN modules

---

## 8. Common Upgrade Issues & Solutions

### Issue: "No apps connected" to Metro

**Solution**: Ensure Expo modules are properly configured in native Android code (see Section 1).

### Issue: expo-sqlite import errors in tests

**Solution**: Update `transformIgnorePatterns` in jest.config.js (see Section 3).

### Issue: Type definition conflicts

**Symptom**: `@types/react-redux@^9.0.0` not found
**Solution**: Use `^7.1.33` - v9 doesn't exist yet (see Section 4).

### Issue: Database functions fail

**Check**:

1. All database functions should be synchronous (no async/await)
2. Use `runSync()`, `getAllSync()`, `getFirstSync()` instead of `executeSql()`
3. Access `result.lastInsertRowId` instead of `result[0].insertId`

---

## 9. Development Workflow

### Starting Development

```bash
npm start                    # Start Metro bundler
npx react-native run-android # Build and run on Android
```

### Testing

```bash
npm test                     # Run all tests
npm test -- Games.test       # Run specific test file
```

### Database Debugging

Enable Chrome DevTools debugging and check console for database logs.

---

## 10. Future Upgrade Checklist

When upgrading React Native:

- [ ] Check if expo-sqlite API has changed
- [ ] Verify Expo modules compatibility with new RN version
- [ ] Update `@types/react` and related type definitions
- [ ] Test database operations thoroughly
- [ ] Update Expo autolinking in settings.gradle if needed
- [ ] Verify MainActivity and MainApplication still have correct Expo imports
- [ ] Run full test suite
- [ ] Test on physical device (not just emulator)
- [ ] Check for breaking changes in Redux Toolkit
- [ ] Update this document with any new customizations

---

## 11. Migration History

### React Native 0.83 + expo-sqlite Migration (Feb 2026)

- Migrated from `react-native-sqlite-storage` to `expo-sqlite`
- Changed from promise-based to synchronous database API
- Integrated Expo modules infrastructure into bare RN app
- Fixed type definition conflicts with React 19

**Affected Files**: See git history for detailed changes.

---

## Questions or Issues?

Document any new customizations here for future reference.
