import React from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import {useSelector} from "react-redux";
import {i18n} from "../../Localization";
import {StoreState, useAppDispatch} from "../../store";
import {applicationActions} from "../../store/Application";
import {playersActions} from "../../store/Players";
import {Direction, scoreActions} from "../../store/Scores";
import {AddIcon, DeleteIcon, DownIcon, EditIcon, UpIcon} from "../Common/Icons";
import {useColors, useFontSizes} from "../Styles";

export const PlayingPlayerList: React.FC<{}> = () => {
    const styles = useStyles();
    const playingPlayers = useSelector(
        (state: StoreState) => state.scores.present.playingPlayers,
    );

    if (playingPlayers.length === 0) {
        return (
            <View style={styles.playingPlayersContainer}>
                <Text style={styles.noPlayers}>
                    {i18n.getString("noPlayersSelected")}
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
    const styles = useStyles();
    return (
        <View style={styles.container}>
            <Text style={styles.playerName}>{playerName}</Text>
            <PlayingPlayerControls playerName={playerName} />
        </View>
    );
};

export const NonPlayingPlayerList: React.FC<{}> = () => {
    const styles = useStyles();
    const playingPlayers = useSelector(
        (state: StoreState) => state.scores.present.playingPlayers,
    );
    const allPlayers = useSelector((state: StoreState) => state.players);
    const nonPlayingPlayers = React.useMemo(
        () =>
            allPlayers.filter(
                player =>
                    playingPlayers.findIndex(
                        playingPlayer =>
                            playingPlayer.playerName === player.name,
                    ) === -1,
            ),
        [allPlayers, playingPlayers],
    );

    const editablePlayerName = useSelector(
        (state: StoreState) => state.application.editedPlayerName,
    );

    return (
        <ScrollView style={styles.allPlayersContainer}>
            {nonPlayingPlayers.map(player => (
                <View key={player.name} style={styles.container}>
                    {editablePlayerName === player.name ? (
                        <EditPlayerInput playerName={player.name} />
                    ) : (
                        <>
                            <Text style={styles.playerName}>{player.name}</Text>
                            <NonPlayingPlayerControls
                                playerName={player.name}
                            />
                        </>
                    )}
                </View>
            ))}
            <NewPlayerInput />
        </ScrollView>
    );
};

const EditPlayerInput: React.FC<{playerName: string}> = ({playerName}) => {
    const dispatch = useAppDispatch();
    const styles = useStyles();
    const [draftValue, setDraftValue] = React.useState(playerName);
    const onChangeText = React.useCallback(
        (newValue: string) => setDraftValue(newValue),
        [setDraftValue],
    );
    const onEndEditing = React.useCallback(() => {
        dispatch(
            playersActions.renamePlayer({
                oldName: playerName,
                newName: draftValue,
            }),
        );
    }, [dispatch, draftValue]);
    return (
        <TextInput
            style={styles.playerNameInput}
            value={draftValue}
            onChangeText={onChangeText}
            selectTextOnFocus={true}
            autoFocus={true}
            maxLength={20}
            onEndEditing={onEndEditing}
        />
    );
};

const NewPlayerInput: React.FC<{}> = () => {
    const dispatch = useAppDispatch();
    const styles = useStyles();
    const colors = useColors();
    const existingPlayers = useSelector((state: StoreState) =>
        state.players.map(player => player.name),
    );
    const [draftValue, setDraftValue] = React.useState("");
    const onChangeText = React.useCallback(
        (newValue: string) => setDraftValue(newValue),
        [setDraftValue],
    );
    const onEndEditing = React.useCallback(() => {
        if (draftValue === "" || existingPlayers.includes(draftValue)) {
            setDraftValue("");
            return;
        }

        dispatch(playersActions.addPlayer(draftValue));
        setDraftValue("");
    }, [dispatch, draftValue]);
    return (
        <TextInput
            style={styles.playerNameInput}
            value={draftValue}
            onChangeText={onChangeText}
            placeholder={i18n.getString("newPlayerPlaceholder")}
            placeholderTextColor={colors.gray}
            maxLength={20}
            onEndEditing={onEndEditing}
        />
    );
};

const NonPlayingPlayerControls: React.FC<{playerName: string}> = ({
    playerName,
}) => {
    const dispatch = useAppDispatch();
    const styles = useStyles();
    const colors = useColors();

    const remove = React.useCallback(() => {
        dispatch(scoreActions.removePlayer(playerName));
    }, [dispatch, playerName]);

    const setAsPlaying = React.useCallback(() => {
        dispatch(scoreActions.addPlayerToGame(playerName));
    }, [dispatch, playerName]);

    const edit = React.useCallback(() => {
        dispatch(applicationActions.editPlayerName(playerName));
    }, [playerName, dispatch]);

    return (
        <View style={styles.controls}>
            <Pressable onPress={setAsPlaying}>
                <AddIcon color={colors.darkGray} />
            </Pressable>
            <Pressable onPress={edit}>
                <EditIcon color={colors.darkGray} />
            </Pressable>
            <Pressable onPress={remove}>
                <DeleteIcon color={colors.darkGray} />
            </Pressable>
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
            <Pressable onPress={remove}>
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
        },
        playerNameInput: {
            flex: 1,
            marginLeft: 10,
            marginRight: 10,
            borderBottomWidth: 1,
            borderBottomColor: colors.lightGray,
            fontSize: fontSize.default,
            color: colors.black,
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
        controls: {flexDirection: "row", gap: 15, alignItems: "center"},
        playingPlayersContainer: {
            marginBottom: 10,
        },
        allPlayersContainer: {
            flexGrow: 1,
        },
    });
};
