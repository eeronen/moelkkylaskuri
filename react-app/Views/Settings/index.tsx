import React from "react";
import {StyleSheet, Switch, Text, View} from "react-native";
import {i18n} from "../../Localization";
import {useAppDispatch} from "../../store";
import {applicationActions} from "../../store/Application";
import {Header} from "../Common/Header";
import {settingsUtils, useSettings} from "../SettingsUtils";
import {useColors, useFontSizes} from "../Styles";

export const SettingsView: React.FC<{}> = () => {
    const dispatch = useAppDispatch();
    const {dropFromThreeMisses, dropTo25, colorTheme, useLargerFontSize} =
        useSettings();
    const styles = useStyles();

    const toggleDropFromThreeMisses = React.useCallback(() => {
        settingsUtils.dropFromThreeMisses = !dropFromThreeMisses;
    }, [dropFromThreeMisses]);

    const toggleDropTo25 = React.useCallback(() => {
        settingsUtils.dropTo25 = !dropTo25;
    }, [dropTo25]);

    const toggleColorTheme = React.useCallback(() => {
        settingsUtils.colorTheme = colorTheme === "light" ? "dark" : "light";
    }, [colorTheme]);

    const toggleUseLargerFontSize = React.useCallback(() => {
        settingsUtils.useLargerFontSize = !useLargerFontSize;
    }, [useLargerFontSize]);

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
                    name={i18n.getString("dropTo25")}
                    onToggle={toggleDropTo25}
                    value={dropTo25}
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
            </View>
        </View>
    );
};

const SettingToggle: React.FC<{
    name: string;
    explanation?: string;
    onToggle: () => void;
    value: boolean;
}> = ({name, onToggle, value, explanation}) => {
    const styles = useStyles();
    return (
        <View style={styles.settingContainer}>
            <View style={styles.settingTextContainer}>
                <Text style={styles.settingName}>{name}</Text>
                {explanation && (
                    <Text style={styles.settingExplanation}>{explanation}</Text>
                )}
            </View>
            <Switch onValueChange={onToggle} value={value} />
        </View>
    );
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        body: {
            padding: 10,
            gap: 20,
            height: "100%",
        },
        settingContainer: {
            justifyContent: "space-between",
            alignItems: "center",
            flexDirection: "row",
            gap: 20,
        },
        settingTextContainer: {},
        settingName: {
            fontSize: fontSize.default,
            color: colors.black,
        },
        settingExplanation: {
            fontSize: fontSize.small,
            color: colors.darkGray,
        },
    });
};
