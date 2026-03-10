import React, {useEffect} from "react";
import {StatusBar, Text} from "react-native";
import {SafeAreaProvider, SafeAreaView} from "react-native-safe-area-context";
import {Provider, useSelector} from "react-redux";
import {StringsProvider} from "../src/Localization/StringContext";
import {AddPlayersView} from "../src/Views/AddPlayers";
import {getPlayers} from "../src/Views/Database/Players";
import {initializeDatabase} from "../src/Views/Database/utils/CreateDatabase";
import {runMaintenanceIfNeeded} from "../src/Views/Database/utils/DatabaseMaintenance";
import {PlayView} from "../src/Views/Play";
import {ResultsView} from "../src/Views/Results";
import {SettingsView} from "../src/Views/Settings";
import {useSettings} from "../src/Views/SettingsUtils";
import {StartMessageView} from "../src/Views/StartMessage";
import {StatisticsView} from "../src/Views/Statistics";
import {useColors} from "../src/Views/Styles";
import {store, StoreState} from "../src/store";
import {ApplicationView} from "../src/store/Application";
import {playersActions} from "../src/store/Players";

// Initialize database on app start
initializeDatabase();

// Run database maintenance if needed (once per month)
runMaintenanceIfNeeded();

const App: React.FC<{}> = () => {
    const colors = useColors();
    const settings = useSettings();
    const backgroundStyle = {
        backgroundColor: colors.backgroundGreen,
        flex: 1,
    };

    useEffect(() => {
        // Load players from database and initialize Redux store
        getPlayers().then(players => {
            store.dispatch(playersActions.initializePlayers(players));
        });
    }, []);

    return (
        <SafeAreaProvider>
            <SafeAreaView style={backgroundStyle}>
                <Provider store={store}>
                    <StringsProvider>
                        <StatusBar
                            barStyle={
                                settings.colorTheme === "light"
                                    ? "dark-content"
                                    : "light-content"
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
    } else if (currentView === ApplicationView.StartMessage) {
        return <StartMessageView />;
    } else if (currentView === ApplicationView.Statistics) {
        return <StatisticsView />;
    } else {
        return <Text>Unknown error</Text>;
    }
};

export default App;
