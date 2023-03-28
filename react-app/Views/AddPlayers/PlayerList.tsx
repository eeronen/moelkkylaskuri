import React from "react";
import {ScrollView, StyleSheet, Text, View} from "react-native";
import {i18n} from "../../Localization";
import {useColors, useFontSizes} from "../Styles";
import {NonPlayingPlayerList} from "./OtherPlayersList";
import {PlayingPlayerList} from "./PlayingPlayersList";

export const PlayerList: React.FC<{}> = () => {
    const styles = useStyles();
    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>
                {i18n.getString("playingPlayersTitle")}
            </Text>
            <PlayingPlayerList />
            <Text style={styles.header}>
                {i18n.getString("nonPlayingPlayersTitle")}
            </Text>
            <NonPlayingPlayerList />
        </ScrollView>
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
            marginLeft: 10,
            marginRight: 10,
        },
    });
};
