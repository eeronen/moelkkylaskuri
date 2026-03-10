import React from "react";
import {ActivityIndicator} from "react-native";
import {useGetString} from "../../Localization/StringContext";
import {PlayerModal, StatRow} from "../Common/PlayerModal";
import {getPlayerStatistics, getPlayerThrowStats} from "../Database/Placements";

export interface SelectedPlayer {
    playerName: string;
    place: number;
    score: number;
    average: number;
    misses: number;
}

export const PlayerResultModal: React.FC<{
    player: SelectedPlayer;
    onClose: () => void;
}> = ({player, onClose}) => {
    const getString = useGetString();

    const [stats, setStats] = React.useState<
        | {
              gamesPlayed: number;
              wins: number;
              avgPlacement: number;
              totalThrows: number;
              missCount: number;
              avgAllThrows: number;
              avgScoringThrows: number;
          }
        | null
        | "loading"
    >("loading");

    React.useEffect(() => {
        const load = async () => {
            const [placement, throws] = await Promise.all([
                getPlayerStatistics(player.playerName),
                getPlayerThrowStats(player.playerName),
            ]);
            if (!placement || !throws) {
                setStats(null);
                return;
            }
            setStats({
                gamesPlayed: placement.gamesPlayed,
                wins: placement.wins,
                avgPlacement: placement.avgPlacement,
                totalThrows: throws.totalThrows,
                missCount: throws.missCount,
                avgAllThrows: throws.avgAllThrows,
                avgScoringThrows: throws.avgScoringThrows,
            });
        };
        load();
    }, [player.playerName]);

    const roundToOneDecimal = (n: number) =>
        (Math.round(n * 10) / 10).toString();

    const content = () => {
        if (stats === "loading") {
            return <ActivityIndicator style={{alignSelf: "flex-start"}} />;
        }
        if (stats === null) {
            return null;
        }

        const missRate =
            stats.totalThrows > 0
                ? `${Math.round((stats.missCount / stats.totalThrows) * 100)} %`
                : "-";
        return (
            <>
                <StatRow
                    label={getString("gamesPlayed")}
                    value={stats.gamesPlayed}
                />
                <StatRow label={getString("wins")} value={stats.wins} />
                <StatRow
                    label={getString("averageThrow")}
                    value={roundToOneDecimal(stats.avgAllThrows)}
                />
                <StatRow
                    label={getString("averageScoringThrow")}
                    value={
                        stats.avgScoringThrows !== null
                            ? roundToOneDecimal(stats.avgScoringThrows)
                            : "-"
                    }
                />
                <StatRow label={getString("missPercentage")} value={missRate} />
            </>
        );
    };

    return (
        <PlayerModal title={player.playerName} onClose={onClose}>
            {content()}
        </PlayerModal>
    );
};
