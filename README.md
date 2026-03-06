# Molkkylaskuri

A Mölkky scoring app built with React Native and Expo. Tracks scores, enforces game rules, and persists game history to a local database.

## Features

- **Score tracking** — tap buttons 1–12 or Miss to record throws
- **Automatic rule enforcement** — reaching 50 wins, going over 50 resets to 25, three consecutive misses drops the player (configurable)
- **Undo/redo** — up to 10 levels of undo history during a game
- **Player management** — persistent player roster with add, remove, rename, and reorder
- **Game resumption** — detects unfinished games on app start and offers to continue
- **Results screen** — ranked results with final scores, averages, and miss counts
- **Pre-game screen** — pin position diagram and quick settings before starting
- **Localization** — Finnish and English with device locale auto-detection
- **Dark/light theme** — follows system preference
- **Large font option** — accessibility setting for larger text
- **SQLite persistence** — all players, games, throws, and placements stored locally

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Android Studio (for Android development) or Xcode (for iOS)

### Install dependencies

```bash
npm install
```

### Run the app

```bash
# Start Expo dev server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

### Run tests

```bash
npm test
npm run test:watch
npm run test:coverage
```

## Project Structure

```
app/                    Expo Router entry points
src/
  Localization/         Finnish & English string dictionaries
  store/                Redux store
    Application/        View navigation state
    Players/            Player roster & DB sync
    Scores/             Game scoring logic, undo/redo, DB sync
  Views/
    AddPlayers/         Player selection screen
    Play/               Active game (scoreboard + score buttons)
    Results/            End-of-game rankings
    Settings/           App settings & language selector
    StartMessage/       Pre-game pin diagram & quick settings
    Common/             Shared UI components (Header, Buttons, Icons)
    Database/           SQLite operations & migrations
```

## Tech Stack

- **React Native** with **Expo** (SDK 54, New Architecture)
- **Redux Toolkit** for state management
- **expo-sqlite** for local database
- **expo-localization** for language detection
- **react-native-svg** for pin position diagrams
- **Jest** for testing

## Building for Release

```bash
# Android APK
npm run build:apk

# Android App Bundle
npm run build:aab
```

See [ANDROID_SIGNING.md](ANDROID_SIGNING.md) for release signing setup.
