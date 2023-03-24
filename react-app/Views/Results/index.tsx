import React from "react";
import {ScrollView, StyleSheet, Text, View} from "react-native";
import {useSelector} from "react-redux";
import {i18n} from "../../Localization";
import {StoreState, useAppDispatch} from "../../store";
import {applicationActions} from "../../store/Application";
import {Button} from "../Common/Buttons";
import {Header} from "../Common/Header";
import {useColors, useFontSizes} from "../Styles";
import {getRankedPlayers} from "./utils";

export const ResultsView: React.FC<{}> = () => {
    const styles = useStyles();
    const players = useSelector((state: StoreState) =>
        getRankedPlayers(state.scores.present.playingPlayers),
    );

    return (
        <View style={styles.container}>
            <Header title={i18n.getString("resultsHeader")} buttons={[]} />
            <ScrollView contentContainerStyle={styles.scoreBoardContainer}>
                {players.map(player => (
                    <View style={styles.scoreContainer} key={player.playerName}>
                        <Text style={styles.place}>{player.place}</Text>
                        <View style={styles.nameContainer}>
                            <Text style={styles.playerName}>
                                {player.playerName}
                            </Text>
                            <View style={styles.KPIContainer}>
                                <Text style={styles.KPIText}>
                                    {i18n.getString("average")}:{" "}
                                    {player.average}
                                </Text>
                                <Text style={styles.KPIText}>
                                    {i18n.getString("misses")}: {player.misses}
                                </Text>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
            <Footer />
        </View>
    );
};

const Footer: React.FC<{}> = () => {
    const styles = useStyles();
    const dispatch = useAppDispatch();
    const returnToStart = React.useCallback(
        () => dispatch(applicationActions.returnToStart()),
        [dispatch],
    );
    const startGame = React.useCallback(
        () => dispatch(applicationActions.startGame()),
        [dispatch],
    );
    return (
        <View style={styles.footer}>
            <Button onPress={startGame}>{i18n.getString("playAgain")}</Button>
            <Button onPress={returnToStart}>
                {i18n.getString("returnToStart")}
            </Button>
        </View>
    );
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();

    return StyleSheet.create({
        container: {
            height: "100%",
        },
        scoreBoardContainer: {
            flexGrow: 1,
        },
        scoreContainer: {
            flexDirection: "row",
            padding: 10,
            alignItems: "center",
            gap: 10,
        },
        nameContainer: {},
        KPIContainer: {
            flexDirection: "row",
            gap: 20,
        },
        KPIText: {
            color: colors.darkGray,
            fontSize: fontSize.small,
        },
        place: {
            fontSize: fontSize.extraLarge,
            color: colors.darkGray,
        },
        playerName: {
            fontSize: fontSize.large,
            color: colors.black,
        },
        footer: {
            padding: 5,
            flexDirection: "row",
            justifyContent: "space-evenly",
        },
    });
};
