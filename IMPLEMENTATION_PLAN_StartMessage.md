# Implementation Plan: StartMessage View

## Overview

The StartMessage view is a pre-game screen that appears before starting a new game (when enabled in settings). It shows pin positioning instructions and allows quick game rule adjustments.

## 🔑 Important Note

**All components should be copied from the old project** (`c:\Users\eeros\git\old_molkkylaskuri\react-app\Views\StartMessage\`) **with MINIMAL changes**. Only make changes that are strictly necessary for Expo/React Native compatibility. The existing code is already tested and working - don't rewrite it unless required.

Common necessary changes:

- Import paths (adjust relative paths as needed)
- Remove any React Native specific imports not compatible with Expo
- Ensure consistency with the new project's structure

## Missing Features

### 1. StartMessage View Components

#### Files to Create:

**`src/Views/StartMessage/index.tsx`**

- **Copy from:** `old_molkkylaskuri/react-app/Views/StartMessage/index.tsx`
- Main component that contains the entire start message screen
- Displays PinPositions component
- Displays GameSettings component
- Has "Back" and "Start Game" buttons at the bottom
- On "Start Game", navigates to Playing view (ApplicationView.Playing)
- On "Back", returns to player selection (ApplicationView.returnToStart)
- **Changes needed:** Update import paths for new project structure
  **Copy from:** `old_molkkylaskuri/react-app/Views/StartMessage/PinPositions.tsx`
- SVG diagram showing the mölkky pin formation
- Visual representation of 12 pins arranged in specific pattern:
    ```
    Row 1:    7    9    8
    Row 2:  5   11   12   6
    Row 3:    3   10    4
    Row 4:      1    2
    ```
- Uses react-native-svg (Circle and Text components)
- Styled with current color theme
- Includes header: "Järjestele mölkyt aloituskuvioon" (Finnish) / "Arrange pins in starting formation" (English)
- **Changes needed:** Update import paths only (if any
- Styled with current color theme
- Includes header: "Järjestele mölkyt aloituskuvioon" (Finnish) / "Arrange pins in starting formation" (English)
  **Copy from:** `old_molkkylaskuri/react-app/Views/StartMessage/GameSettings.tsx`
- Quick settings toggle component
- Shows two toggles:
    1. "Drop from three misses" (dropFromThreeMisses)
    2. "Show start game message" (showStartGameMessage)
- Uses existing SettingToggle component from `../Common/SettingsToggle`
- Header: "Pelin asetukset" (Finnish) / "Game settings" (English)
- **Changes needed:** Update import paths only (if any
- Uses existing SettingToggle component from `../Common/SettingsToggle`
- Header: "Pelin asetukset" (Finnish) / "Game settings" (English)

### 2. Application Store Updates

**`src/store/Application/index.ts`**

Current behavior:

```typescript
startGame: state => {
    state.previousViews.unshift(state.currentView);
    state.currentView = ApplicationView.Playing;
},
```

Need to update to:

```typescript
startGame: state => {
    state.previousViews.unshift(state.currentView);
    if (
        settingsUtils.getSettings().showStartGameMessage &&
        state.currentView !== ApplicationView.StartMessage
    ) {
        state.currentView = ApplicationView.StartMessage;
    } else {
        state.currentView = ApplicationView.Playing;
    }
},
```

**Don't forget to:**

- Import `settingsUtils` at the top of the file: `import {settingsUtils} from "../../Views/SettingsUtils";`

### 3. Main App Navigation

**`app/index.tsx`**

Update the Application component to handle StartMessage view:

Current code (around line 60-75):

```typescript
export const Application: React.FC<{}> = () => {
    const currentView = useSelector(
        (state: StoreState) => state.application.currentView,
    );
    if (currentView === ApplicationView.PlayerSelection) {
        return <AddPlayersView />;
    } else if (currentView === ApplicationView.Playing) {
        return <PlayView />;
    } else if (currentView === ApplicationView.EndResults) {
        return <ResultsView />;
    } else if (currentView === ApplicationView.Settings) {
        return <SettingsView />;
    } else {
        return <Text>Unknown error</Text>;
    }
};
```

Add StartMessage case:

```typescript
} else if (currentView === ApplicationView.Settings) {
    return <SettingsView />;
} else if (currentView === ApplicationView.StartMessage) {
    return <StartMessageView />;
} else {
    return <Text>Unknown error</Text>;
}
```

**Don't forget to:**

- Import Staropy PinPositions Component

1. **Copy** `old_molkkylaskuri/react-app/Views/StartMessage/PinPositions.tsx` to `src/Views/StartMessage/PinPositions.tsx`
2. Update import paths if needed (likely just `../Styles` and `../../Localization/StringContext`)
3. Test that SVG renders correctly

### Step 2: Copy GameSettings Component

1. **Copy** `old_molkkylaskuri/react-app/Views/StartMessage/GameSettings.tsx` to `src/Views/StartMessage/GameSettings.tsx`
2. Update import paths for:
    - `../Styles`
    - `../Common/SettingsToggle`
    - `../SettingsUtils`
    - `../../Localization/StringContext`
3. Test that toggles work properly

### Step 3: Copy Main StartMessage Component

1. **Copy** `old_molkkylaskuri/react-app/Views/StartMessage/index.tsx` to `src/Views/StartMessage/index.tsx`
2. Update import paths for:
    - `../../store`
    - `../../store/Application`
    - `../Common/Buttons`
    - `./PinPositions`
    - `./GameSettings`
    - `../../Localization/StringContext`
3. Test that buttons and navigation work correctly
    - PinPositions (in scrollable area)
    - GameSettings (in scrollable area)
    - Bottom buttons (Back, Start Game)
4. Connect buttons to appropriate dispatch actions

### Step 4: Update Application Store

1. Open `src/store/Application/index.ts`
2. Import settingsUtils
3. Modify startGame reducer to check showStartGameMessage setting
4. Navigate to StartMessage if enabled, otherwise directly to Playing

### Step 5: Update Main App Router

1. Open `app/index.tsx`
2. Import StartMessageView component
3. Add case for ApplicationView.StartMessage in Application component

### Step 6: Export the Component

1. Ensure `src/Views/StartMessage/index.tsx` exports the main component
2. Can export as `StartMessageView` or `StartMessage` (just be consistent)

## Testing Checklist

- [ ] Pin diagram displays correctly with all 12 pins
- [ ] Pin numbers are readable and positioned correctly
- [ ] Game settings toggles work and update settings
- [ ] "Back" button returns to player selection
- [ ] "Start Game" button starts the game (goes to Playing view)
- [ ] When `showStartGameMessage` is disabled, startGame goes directly to Playing
- [ ] When `showStartGameMessage` is enabled, startGame goes to StartMessage first
- [ ] Toggling `showStartGameMessage` OFF in StartMessage view still allows completing that game
- [ ] Layout looks good on different screen sizes
- [ ] Colors match the current theme (light/dark mode)
- [ ] Finnish and English localizations work correctly

## Reference Files from Old Project

Located in: `c:\Users\eeros\git\old_molkkylaskuri\react-app\Views\StartMessage\`

- `index.tsx` - Main component structure
- `PinPositions.tsx` - SVG pin diagram implementation
- `GameSettings.tsx` - Settings toggle implementation

## Localization Strings

These strings should already exist in `src/Localization/index.ts`:

- `pinPositionHeader` - "Järjestele mölkyt aloituskuvioon"
- `gameSettings` - "Pelin asetukset"
- `startGame` - "Aloita peli"
- `back` - "Takaisin"
- `dropFromThreeMisses` - "Kolmesta hudista tippuu"
- `showStartGameMessage` - "Näytä ohjeet ja pika-asetukset ennen peliä"

## Notes

- The StartMessage view is OPTIONAL - it only shows when the setting is enabled
- Users can disable it from the StartMessage view itself
- The pin diagram uses react-native-svg which is already installed
- The SettingToggle component already exists in Common
- This feature helps new players understand the game setup
- Experienced players can disable it for faster game start

## Dependencies

All required dependencies are already installed:

- `react-native-svg` - For pin diagram
- `@react-navigation/native` - Already configured
- Redux store - Already set up

No additional packages needed!
