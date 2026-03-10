import React, {useEffect, useState} from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {useSelector} from "react-redux";
import {useGetString} from "../../Localization/StringContext";
import {StoreState, useAppDispatch} from "../../store";
import {applicationActions} from "../../store/Application";
import {scoreActions} from "../../store/Scores";
import {Button} from "../Common/Buttons";
import {Header} from "../Common/Header";
import {endActiveGames, getUnfinishedGame} from "../Database/Games";
import {reconstructGameState} from "../Database/utils/ResumeGame";
import {useColors, useFontSizes} from "../Styles";
import {PlayerList} from "./PlayerList";

export const AddPlayersView: React.FC<{}> = () => {
    const getString = useGetString();
    const dispatch = useAppDispatch();
    const canStartGame = useSelector(
        (state: StoreState) => state.scores.present.playingPlayers.length > 1,
    );

    const [hasUnfinishedGame, setHasUnfinishedGame] = useState(false);
    const [unfinishedGameId, setUnfinishedGameId] = useState<number | null>(
        null,
    );

    useEffect(() => {
        const checkForUnfinishedGame = async () => {
            const result = await getUnfinishedGame();
            if (result) {
                setHasUnfinishedGame(true);
                setUnfinishedGameId(result.gameId);
            }
        };
        checkForUnfinishedGame();
    }, []);

    const continueGame = React.useCallback(async () => {
        const result = await getUnfinishedGame();
        if (result && unfinishedGameId) {
            const gameState = reconstructGameState(result.throws);
            if (gameState) {
                // Set game ID in application state
                dispatch(applicationActions.setCurrentGameId(unfinishedGameId));
                // Resume the game state (this sets the scores)
                dispatch(scoreActions.oldGameResumed(gameState));
                // Navigate to appropriate view WITHOUT calling startGame
                // (startGame would reset all scores to 0)
                if (
                    gameState.playingPlayers.every(
                        p => p.finishedOn !== undefined,
                    )
                ) {
                    dispatch(applicationActions.endGame());
                } else {
                    // Manually navigate to Playing view without resetting scores
                    dispatch(applicationActions.goToPlayingView());
                }
            }
        }
        setHasUnfinishedGame(false);
    }, [dispatch, unfinishedGameId]);

    const startNewGame = React.useCallback(async () => {
        // End the unfinished game in database
        await endActiveGames();
        setHasUnfinishedGame(false);
        setUnfinishedGameId(null);
    }, []);

    const startGame = React.useCallback(() => {
        if (canStartGame) {
            dispatch(applicationActions.startGame());
        }
    }, [dispatch, canStartGame]);

    const openSettings = React.useCallback(
        () => dispatch(applicationActions.openSettings()),
        [dispatch],
    );

    const openStatistics = React.useCallback(
        () => dispatch(applicationActions.openStatistics()),
        [dispatch],
    );

    return (
        <View style={styles.viewContainer}>
            <Header
                title={getString("playerSelectionTitle")}
                buttons={[
                    {
                        text: getString("statistics"),
                        onPress: openStatistics,
                    },
                    {
                        text: getString("openSettings"),
                        onPress: openSettings,
                    },
                ]}
            />
            {hasUnfinishedGame && (
                <UnfinishedGameNotification
                    onContinue={continueGame}
                    onStartNew={startNewGame}
                />
            )}
            <PlayerList />
            <View style={styles.footer}>
                <Button onPress={startGame} disabled={!canStartGame}>
                    {getString("startGame")}
                </Button>
            </View>
        </View>
    );
};

const UnfinishedGameNotification: React.FC<{
    onContinue: () => void;
    onStartNew: () => void;
}> = ({onContinue, onStartNew}) => {
    const getString = useGetString();
    const colors = useColors();
    const fontSize = useFontSizes();

    const notificationStyles = StyleSheet.create({
        container: {
            backgroundColor: colors.lightGreen,
            padding: 12,
            marginHorizontal: 8,
            marginTop: 10,
            borderRadius: 10,
            gap: 8,
        },
        title: {
            fontSize: fontSize.large,
            fontWeight: "bold",
            color: colors.black,
            textAlign: "center",
        },
        buttonRow: {
            flexDirection: "row",
            gap: 10,
        },
        button: {
            flex: 1,
            padding: 10,
            backgroundColor: colors.lightGreen,
            borderRadius: 10,
            alignItems: "center",
            borderWidth: 0,
        },
        primaryButton: {
            backgroundColor: colors.green,
            borderWidth: 2,
            borderColor: colors.darkGreen,
        },
        buttonText: {
            color: colors.black,
            fontSize: fontSize.default,
        },
    });

    return (
        <View style={notificationStyles.container}>
            <Text style={notificationStyles.title}>
                {getString("unfinishedGameFound")}
            </Text>
            <View style={notificationStyles.buttonRow}>
                <Pressable
                    style={notificationStyles.button}
                    onPress={onStartNew}>
                    <Text style={notificationStyles.buttonText}>
                        {getString("close")}
                    </Text>
                </Pressable>
                <Pressable
                    style={[
                        notificationStyles.button,
                        notificationStyles.primaryButton,
                    ]}
                    onPress={onContinue}>
                    <Text style={notificationStyles.buttonText}>
                        {getString("continueGame")}
                    </Text>
                </Pressable>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    viewContainer: {
        height: "100%",
    },
    footer: {
        paddingTop: 10,
        paddingBottom: 10,
        paddingLeft: 20,
        paddingRight: 20,
    },
});
