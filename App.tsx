import React, { useEffect } from "react";
import { SafeAreaView, StatusBar, Text } from "react-native";

import { Provider, useSelector } from "react-redux";
import { store, StoreState } from "./react-app/store";
import { ApplicationView } from "./react-app/store/Application";
import { AddPlayersView } from "./react-app/Views/AddPlayers";
import { useColors } from "./react-app/Views/Styles";
import { PlayView } from "./react-app/Views/Play";
import { ResultsView } from "./react-app/Views/Results";
import { SettingsView } from "./react-app/Views/Settings";
import { useSettings } from "./react-app/Views/SettingsUtils";
import { StartMessage } from "./react-app/Views/StartMessage";
import { StringsProvider } from "./react-app/Localization/StringContext";
import { getPlayers } from "./react-app/Views/Database/Players";
import { playersActions } from "./react-app/store/Players";
import { initializeDatabase } from "./react-app/Views/Database/utils/CreateDatabase";
import { runMaintenanceIfNeeded } from "./react-app/Views/Database/utils/DatabaseMaintenance";

initializeDatabase();

// Run database maintenance if needed (once per week)
runMaintenanceIfNeeded();

const App: React.FC<{}> = () => {
    const colors = useColors();
    const settings = useSettings();
    const backgroundStyle = {
        backgroundColor: colors.backgroundGreen,
    };

    useEffect(() => {
        getPlayers().then(players => {
            store.dispatch(playersActions.initializePlayers(players));
        });
    }, []);

    return (
        <SafeAreaView style={backgroundStyle}>
            <Provider store={store}>
                <StringsProvider>
                    <StatusBar
                        barStyle={
                            settings.colorTheme === "light"
                                ? "light-content"
                                : "dark-content"
                        }
                        backgroundColor={colors.green}
                    />
                    <Application />
                </StringsProvider>
            </Provider>
        </SafeAreaView>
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
    } else if (currentView === ApplicationView.StartMessage) {
        return <StartMessage />;
    } else {
        return <Text>Unknown error</Text>;
    }
};

export default App;
