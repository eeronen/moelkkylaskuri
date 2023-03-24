import React from "react";
import {StyleSheet, Text, View} from "react-native";
import {i18n} from "../../Localization";
import {useColors, useFontSizes} from "../Styles";
import {NonPlayingPlayerList, PlayingPlayerList} from "./Player";

export const PlayerList: React.FC<{}> = () => {
    const styles = useStyles();
    return (
        <View style={styles.container}>
            <Text style={styles.header}>
                {i18n.getString("playingPlayersTitle")}
            </Text>
            <PlayingPlayerList />
            <Text style={styles.header}>
                {i18n.getString("nonPlayingPlayersTitle")}
            </Text>
            <NonPlayingPlayerList />
        </View>
    );
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        header: {
            margin: 5,
            fontSize: fontSize.large,
            color: colors.black,
        },
        container: {
            flex: 1,
        },
    });
};
