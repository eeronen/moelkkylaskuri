import React from "react";
import {StyleSheet, View} from "react-native";
import {useGetString} from "../../Localization/StringContext";
import {useAppDispatch} from "../../store";
import {applicationActions} from "../../store/Application";
import {Header} from "../Common/Header";
import {SettingToggle} from "../Common/SettingsToggle";
import {settingsUtils, useSettings} from "../SettingsUtils";
import {LanguageSelector} from "./LanguageSelector";

export const SettingsView: React.FC<{}> = () => {
    const dispatch = useAppDispatch();
    const getString = useGetString();
    const {
        dropFromThreeMisses,
        colorTheme,
        useLargerFontSize,
        showStartGameMessage,
    } = useSettings();
    const styles = useStyles();

    console.log("Rendering SettingsView with settings:", {
        dropFromThreeMisses,
        colorTheme,
        useLargerFontSize,
        showStartGameMessage,
    });

    const toggleDropFromThreeMisses = React.useCallback(() => {
        settingsUtils.dropFromThreeMisses = !dropFromThreeMisses;
    }, [dropFromThreeMisses]);

    const toggleColorTheme = React.useCallback(() => {
        settingsUtils.colorTheme = colorTheme === "light" ? "dark" : "light";
    }, [colorTheme]);

    const toggleUseLargerFontSize = React.useCallback(() => {
        settingsUtils.useLargerFontSize = !useLargerFontSize;
    }, [useLargerFontSize]);

    const toggleShowStartGameMessage = React.useCallback(() => {
        settingsUtils.showStartGameMessage = !showStartGameMessage;
    }, [showStartGameMessage]);

    const goBack = React.useCallback(() => {
        dispatch(applicationActions.goBack());
    }, [dispatch]);

    return (
        <View>
            <Header
                title={getString("settings")}
                buttons={[
                    {
                        text: getString("back"),
                        onPress: goBack,
                        testID: "settings:back",
                    },
                ]}
            />
            <View style={styles.body}>
                <LanguageSelector />
                <SettingToggle
                    name={getString("dropFromThreeMisses")}
                    onToggle={toggleDropFromThreeMisses}
                    value={dropFromThreeMisses}
                />
                <SettingToggle
                    name={getString("useDarkTheme")}
                    onToggle={toggleColorTheme}
                    value={colorTheme === "dark"}
                />
                <SettingToggle
                    name={getString("useLargeFont")}
                    onToggle={toggleUseLargerFontSize}
                    value={useLargerFontSize}
                />
                <SettingToggle
                    name={getString("showStartGameMessage")}
                    onToggle={toggleShowStartGameMessage}
                    value={showStartGameMessage}
                    testID="settings:toggle:showStartGameMessage"
                />
            </View>
        </View>
    );
};

const useStyles = () => {
    return StyleSheet.create({
        body: {
            padding: 10,
            gap: 20,
            height: "100%",
        },
    });
};
