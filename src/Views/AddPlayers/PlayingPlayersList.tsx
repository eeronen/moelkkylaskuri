import React from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import {useSelector} from "react-redux";
import {useGetString} from "../../Localization/StringContext";
import {StoreState, useAppDispatch} from "../../store";
import {Direction, scoreActions} from "../../store/Scores";
import {DeleteIcon, DownIcon, UpIcon} from "../Common/Icons";
import {useColors, useFontSizes} from "../Styles";

export const PlayingPlayerList: React.FC<{}> = () => {
    const getString = useGetString();
    const styles = useStyles();
    const playingPlayers = useSelector(
        (state: StoreState) => state.scores.present.playingPlayers,
    );

    if (playingPlayers.length === 0) {
        return (
            <View style={styles.playingPlayersContainer}>
                <Text style={styles.noPlayers}>
                    {getString("noPlayersSelected")}
                </Text>
            </View>
        );
    } else {
        return (
            <View style={styles.playingPlayersContainer}>
                {playingPlayers.map(player => (
                    <PlayingPlayer
                        key={player.playerName}
                        playerName={player.playerName}
                    />
                ))}
            </View>
        );
    }
};

const PlayingPlayer: React.FC<{playerName: string}> = ({playerName}) => {
    const dispatch = useAppDispatch();
    const styles = useStyles();

    const remove = React.useCallback(() => {
        dispatch(scoreActions.removePlayer(playerName));
    }, [dispatch, playerName]);

    return (
        <View style={styles.container}>
            <TouchableOpacity
                onPress={remove}
                style={styles.playerNameContainer}>
                <Text numberOfLines={1} style={styles.playerName}>
                    {playerName}
                </Text>
            </TouchableOpacity>
            <PlayingPlayerControls playerName={playerName} />
        </View>
    );
};

const PlayingPlayerControls: React.FC<{playerName: string}> = ({
    playerName,
}) => {
    const dispatch = useAppDispatch();
    const styles = useStyles();
    const colors = useColors();

    const moveUp = React.useCallback(() => {
        dispatch(
            scoreActions.movePlayer({playerName, direction: Direction.Up}),
        );
    }, [dispatch, playerName]);

    const moveDown = React.useCallback(() => {
        dispatch(
            scoreActions.movePlayer({playerName, direction: Direction.Down}),
        );
    }, [dispatch, playerName]);

    const remove = React.useCallback(() => {
        dispatch(scoreActions.removePlayer(playerName));
    }, [dispatch, playerName]);

    return (
        <View style={styles.controls}>
            <Pressable onPress={moveUp}>
                <UpIcon color={colors.darkGray} />
            </Pressable>
            <Pressable onPress={moveDown}>
                <DownIcon color={colors.darkGray} />
            </Pressable>
            <Pressable onPress={remove} testID={`playing:${playerName}:remove`}>
                <DeleteIcon color={colors.darkGray} />
            </Pressable>
        </View>
    );
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        container: {
            flexDirection: "row",
            justifyContent: "space-between",
            padding: 10,
            overflow: "hidden",
        },
        playerNameContainer: {
            flexShrink: 1,
            flexGrow: 0,
        },
        playerName: {
            fontSize: fontSize.default,
            color: colors.black,
        },
        noPlayers: {
            fontSize: fontSize.default,
            color: colors.darkGray,
            marginLeft: 10,
        },
        controls: {
            flexDirection: "row",
            gap: 15,
            alignItems: "center",
            flexShrink: 0,
        },
        playingPlayersContainer: {
            marginBottom: 10,
        },
    });
};
