import React from "react";
import {StyleSheet, View} from "react-native";
import {i18n} from "../../Localization";
import {useAppDispatch} from "../../store";
import {applicationActions} from "../../store/Application";
import {Header} from "../Common/Header";
import {settingsUtils, useSettings} from "../SettingsUtils";
import {SettingToggle} from "../Common/SettingsToggle";

export const SettingsView: React.FC<{}> = () => {
    const dispatch = useAppDispatch();
    const {
        dropFromThreeMisses,
        colorTheme,
        useLargerFontSize,
        showStartGameMessage,
    } = useSettings();
    const styles = useStyles();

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
                title={i18n.getString("settings")}
                buttons={[{text: i18n.getString("back"), onPress: goBack}]}
            />
            <View style={styles.body}>
                <SettingToggle
                    name={i18n.getString("dropFromThreeMisses")}
                    onToggle={toggleDropFromThreeMisses}
                    value={dropFromThreeMisses}
                />
                <SettingToggle
                    name={i18n.getString("useDarkTheme")}
                    onToggle={toggleColorTheme}
                    value={colorTheme === "dark"}
                />
                <SettingToggle
                    name={i18n.getString("useLargeFont")}
                    onToggle={toggleUseLargerFontSize}
                    value={useLargerFontSize}
                />
                <SettingToggle
                    name={i18n.getString("showStartGameMessage")}
                    onToggle={toggleShowStartGameMessage}
                    value={showStartGameMessage}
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
