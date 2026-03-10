import React from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import {useSelector} from "react-redux";
import {useGetString} from "../../Localization/StringContext";
import {StoreState, useAppDispatch} from "../../store";
import {applicationActions} from "../../store/Application";
import {Header} from "../Common/Header";
import {
    ModalDivider,
    ModalSectionHeader,
    PlayerModal,
    StatRow,
} from "../Common/PlayerModal";
import {getPlayerStatistics, getPlayerThrowStats} from "../Database/Placements";
import {useColors, useFontSizes} from "../Styles";

interface PlayerStats {
    name: string;
    gamesPlayed: number;
    wins: number;
    winRate: string;
    avgPlacement: string;
}

interface PlayerDetail {
    name: string;
    gamesPlayed: number;
    wins: number;
    winRate: string;
    avgPlacement: string;
    totalThrows: number;
    missCount: number;
    missPercentage: string;
    avgAllThrows: string;
    avgScoringThrows: string;
}

export const StatisticsView: React.FC<{}> = () => {
    const getString = useGetString();
    const styles = useStyles();
    const dispatch = useAppDispatch();
    const players = useSelector((state: StoreState) => state.players);

    const [stats, setStats] = React.useState<PlayerStats[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [selectedPlayer, setSelectedPlayer] =
        React.useState<PlayerDetail | null>(null);
    const [detailLoading, setDetailLoading] = React.useState(false);

    React.useEffect(() => {
        const loadStats = async () => {
            setLoading(true);
            const results: PlayerStats[] = [];
            for (const player of players) {
                const data = await getPlayerStatistics(player.name);
                if (data && data.gamesPlayed > 0) {
                    results.push({
                        name: player.name,
                        gamesPlayed: data.gamesPlayed,
                        wins: data.wins,
                        winRate: `${Math.round((data.wins / data.gamesPlayed) * 100)} %`,
                        avgPlacement:
                            data.avgPlacement !== null
                                ? (
                                      Math.round(data.avgPlacement * 10) / 10
                                  ).toString()
                                : "-",
                    });
                }
            }
            results.sort(
                (a, b) => b.wins - a.wins || a.gamesPlayed - b.gamesPlayed,
            );
            setStats(results);
            setLoading(false);
        };
        loadStats();
    }, [players]);

    const openDetail = React.useCallback(async (player: PlayerStats) => {
        setDetailLoading(true);
        setSelectedPlayer({
            ...player,
            totalThrows: 0,
            missCount: 0,
            missPercentage: "-",
            avgAllThrows: "-",
            avgScoringThrows: "-",
        });
        const throwData = await getPlayerThrowStats(player.name);
        if (throwData) {
            setSelectedPlayer({
                ...player,
                totalThrows: throwData.totalThrows,
                missCount: throwData.missCount,
                missPercentage: `${Math.round((throwData.missCount / throwData.totalThrows) * 100)} %`,
                avgAllThrows: (
                    Math.round(throwData.avgAllThrows * 10) / 10
                ).toString(),
                avgScoringThrows:
                    throwData.avgScoringThrows !== null
                        ? (
                              Math.round(throwData.avgScoringThrows * 10) / 10
                          ).toString()
                        : "-",
            });
        }
        setDetailLoading(false);
    }, []);

    const goBack = React.useCallback(
        () => dispatch(applicationActions.goBack()),
        [dispatch],
    );

    return (
        <View style={styles.container}>
            <Header
                title={getString("statistics")}
                buttons={[{text: getString("back"), onPress: goBack}]}
            />
            <StatisticsContent
                loading={loading}
                stats={stats}
                onPlayerPress={openDetail}
            />
            {selectedPlayer !== null && (
                <PlayerDetailModal
                    player={selectedPlayer}
                    loading={detailLoading}
                    onClose={() => setSelectedPlayer(null)}
                />
            )}
        </View>
    );
};

const useStyles = () => {
    const colors = useColors();
    const fontSize = useFontSizes();
    return StyleSheet.create({
        container: {height: "100%"},
        centered: {flex: 1, justifyContent: "center", alignItems: "center"},
        emptyText: {
            fontSize: fontSize.large,
            color: colors.darkGray,
            textAlign: "center",
            padding: 20,
        },
        scrollContent: {padding: 8},
        tableHeader: {
            flexDirection: "row",
            paddingVertical: 6,
            paddingHorizontal: 4,
            borderBottomWidth: 2,
            borderBottomColor: colors.green,
            marginBottom: 2,
        },
        headerText: {
            fontWeight: "bold",
            color: colors.darkGray,
            fontSize: fontSize.small,
        },
        row: {
            flexDirection: "row",
            paddingVertical: 10,
            paddingHorizontal: 4,
            alignItems: "center",
            borderRadius: 6,
        },
        rowEven: {backgroundColor: colors.lighterGreen},
        rowOdd: {backgroundColor: "transparent"},
        cellName: {flex: 2, fontSize: fontSize.default, color: colors.black},
        cellSmall: {
            flex: 1,
            fontSize: fontSize.default,
            color: colors.black,
            textAlign: "center",
        },
        playerName: {fontWeight: "bold"},
        playerNameLink: {
            color: colors.darkGreen,
            textDecorationLine: "underline",
        },
    });
};

const StatisticsContent: React.FC<{
    loading: boolean;
    stats: PlayerStats[];
    onPlayerPress: (player: PlayerStats) => void;
}> = ({loading, stats, onPlayerPress}) => {
    const getString = useGetString();
    const styles = useStyles();

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" />
            </View>
        );
    }
    if (stats.length === 0) {
        return (
            <View style={styles.centered}>
                <Text style={styles.emptyText}>
                    {getString("noStatisticsAvailable")}
                </Text>
            </View>
        );
    }
    return (
        <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.tableHeader}>
                <Text style={[styles.cellName, styles.headerText]}> </Text>
                <Text style={[styles.cellSmall, styles.headerText]}>
                    {getString("gamesPlayed")}
                </Text>
                <Text style={[styles.cellSmall, styles.headerText]}>
                    {getString("wins")}
                </Text>
                <Text style={[styles.cellSmall, styles.headerText]}>
                    {getString("winRate")}
                </Text>
                <Text style={[styles.cellSmall, styles.headerText]}>
                    {getString("averagePlacement")}
                </Text>
            </View>
            {stats.map((player, index) => (
                <Pressable
                    key={player.name}
                    onPress={() => onPlayerPress(player)}
                    style={[
                        styles.row,
                        index % 2 === 0 ? styles.rowEven : styles.rowOdd,
                    ]}>
                    <Text
                        numberOfLines={1}
                        style={[
                            styles.cellName,
                            styles.playerName,
                            styles.playerNameLink,
                        ]}>
                        {player.name}
                    </Text>
                    <Text style={styles.cellSmall}>{player.gamesPlayed}</Text>
                    <Text style={styles.cellSmall}>{player.wins}</Text>
                    <Text style={styles.cellSmall}>{player.winRate}</Text>
                    <Text style={styles.cellSmall}>{player.avgPlacement}</Text>
                </Pressable>
            ))}
        </ScrollView>
    );
};

const PlayerDetailModal: React.FC<{
    player: PlayerDetail;
    loading: boolean;
    onClose: () => void;
}> = ({player, loading, onClose}) => {
    const getString = useGetString();
    return (
        <PlayerModal title={player.name} onClose={onClose}>
            <ModalSectionHeader>
                {getString("resultsHeader")}
            </ModalSectionHeader>
            <StatRow
                label={getString("gamesPlayed")}
                value={player.gamesPlayed}
            />
            <StatRow label={getString("wins")} value={player.wins} />
            <StatRow label={getString("winRate")} value={player.winRate} />
            <StatRow
                label={getString("averagePlacement")}
                value={player.avgPlacement}
            />
            <ModalDivider />
            <ModalSectionHeader>{getString("average")}</ModalSectionHeader>
            {loading ? (
                <ActivityIndicator />
            ) : (
                <>
                    <StatRow
                        label={getString("totalThrows")}
                        value={player.totalThrows}
                    />
                    <StatRow
                        label={getString("misses")}
                        value={`${player.missCount} (${player.missPercentage})`}
                    />
                    <StatRow
                        label={getString("averageThrow")}
                        value={player.avgAllThrows}
                    />
                    <StatRow
                        label={getString("averageScoringThrow")}
                        value={player.avgScoringThrows}
                    />
                </>
            )}
        </PlayerModal>
    );
};
