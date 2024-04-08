import React from "react";
import {StyleSheet, Text, View} from "react-native";
import {useColors, useFontSizes} from "../Styles";
import {i18n} from "../../Localization";
import {SettingToggle} from "../Common/SettingsToggle";
import {settingsUtils, useSettings} from "../SettingsUtils";

export const GameSettings: React.FC<{}> = () => {
    const styles = useStyles();

    const {dropFromThreeMisses, showStartGameMessage} = useSettings();

    const toggleDropFromThreeMisses = React.useCallback(() => {
        settingsUtils.dropFromThreeMisses = !dropFromThreeMisses;
    }, [dropFromThreeMisses]);

    const toggleShowStartGameMessage = React.useCallback(() => {
        settingsUtils.showStartGameMessage = !showStartGameMessage;
    }, [showStartGameMessage]);

    return (
        <View style={styles.container}>
            <Text style={styles.header}>{i18n.getString("gameSettings")}</Text>
            <SettingToggle
                name={i18n.getString("dropFromThreeMisses")}
                onToggle={toggleDropFromThreeMisses}
                value={dropFromThreeMisses}
            />
            <SettingToggle
                name={i18n.getString("showStartGameMessage")}
                onToggle={toggleShowStartGameMessage}
                value={showStartGameMessage}
            />
        </View>
    );
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        container: {
            gap: 10,
        },
        header: {
            color: colors.black,
            fontSize: fontSize.extraLarge,
            textDecorationColor: colors.darkGray,
            textDecorationLine: "underline",
        },
    });
};
