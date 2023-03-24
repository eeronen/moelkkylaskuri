import {ScrollView, StyleSheet, Text, View} from "react-native";
import {useSelector} from "react-redux";
import {StoreState} from "../../store";
import {DeleteIcon} from "../Common/Icons";
import {useColors, useFontSizes} from "../Styles";

export const ScoreBoard: React.FC<{}> = () => {
    const styles = useStyles();
    const playingPlayers = useSelector(
        (state: StoreState) => state.scores.present.playingPlayers,
    );
    const currentThrower = useSelector(
        (state: StoreState) => state.scores.present.currentThrower,
    );

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {playingPlayers.map((player, index) => (
                <View
                    key={player.playerName}
                    style={StyleSheet.compose(
                        styles.scoreContainer,
                        currentThrower === index && styles.throwingPlayer,
                    )}>
                    <Text style={styles.playerName}>{player.playerName}</Text>
                    <View style={styles.indicators}>
                        <MissesIndicator playerName={player.playerName} />
                        <ScoreIndicator playerName={player.playerName} />
                    </View>
                </View>
            ))}
        </ScrollView>
    );
};

const MissesIndicator: React.FC<{playerName: string}> = ({playerName}) => {
    const styles = useStyles();
    const colors = useColors();
    const misses = useSelector(
        (state: StoreState) =>
            state.scores.present.playingPlayers.find(
                score => score.playerName === playerName,
            )?.misses,
    );

    let MissIcons = [];
    for (let index = 0; index < Math.min(3, misses || 0); index++) {
        MissIcons.push(<DeleteIcon key={index} color={colors.red} />);
    }

    return <View style={styles.missesContainer}>{MissIcons}</View>;
};

const ScoreIndicator: React.FC<{playerName: string}> = ({playerName}) => {
    const styles = useStyles();
    const score = useSelector(
        (state: StoreState) =>
            state.scores.present.playingPlayers.find(
                score => score.playerName === playerName,
            )?.score,
    );

    return <Text style={styles.score}>{score}</Text>;
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        container: {flex: 1},
        scoreContainer: {
            justifyContent: "space-between",
            alignItems: "center",
            flexDirection: "row",
            padding: 10,
            position: "relative",
        },
        indicators: {
            flexDirection: "row",
            gap: 20,
        },
        playerName: {
            fontSize: fontSize.default,
            color: colors.black,
        },
        missesContainer: {
            flexDirection: "row",
            gap: 5,
            alignItems: "center",
        },
        score: {
            alignItems: "center",
            fontSize: fontSize.extraLarge,
            color: colors.black,
        },
        throwingPlayer: {
            backgroundColor: colors.lightGreen,
            borderWidth: 1,
            borderColor: colors.green,
        },
        finishedPlayerText: {
            backgroundColor: colors.lighterGreen,
            fontSize: fontSize.default,
            color: colors.black,
        },
    });
};
