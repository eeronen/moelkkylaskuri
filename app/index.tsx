import React from "react";
import { StatusBar, Text } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Provider, useSelector } from "react-redux";
import { store, StoreState } from "../src/store";
import { ApplicationView } from "../src/store/Application";
import { StringsProvider } from "../src/Localization/StringContext";
import { AddPlayersView } from "../src/Views/AddPlayers";
import { PlayView } from "../src/Views/Play";
import { ResultsView } from "../src/Views/Results";
import { SettingsView } from "../src/Views/Settings";
import { useSettings } from "../src/Views/SettingsUtils";
import { useColors } from "../src/Views/Styles";

const App: React.FC<{}> = () => {
  const colors = useColors();
  const settings = useSettings();
  const backgroundStyle = {
    backgroundColor: colors.backgroundGreen,
    flex: 1,
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={backgroundStyle}>
        <Provider store={store}>
          <StringsProvider>
            <StatusBar
              barStyle={
                settings.colorTheme === "light" ? "dark-content" : "light-content"
              }
              backgroundColor={colors.green}
            />
            <Application />
          </StringsProvider>
        </Provider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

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

export default App;
