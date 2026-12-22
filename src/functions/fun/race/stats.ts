import { db, type RaceStatField } from "#database";
import type { Runner } from "#types/games.js";
import type { RankingBoard } from "#types/ranking.js";
import { icon } from "../../utils/emojis.js";

const podiumSize = 3;

export const raceBoard: RankingBoard<RaceStatField> = {
    label: "Corrida",
    description: "Vitórias, pódios e corridas disputadas",
    emoji: icon.lightning,
    categories: {
        wins: {
            label: "Vencedores",
            description: "Quem mais venceu corridas",
            emoji: icon.trophy,
            unit: { one: "vitória", other: "vitórias" },
        },
        podiums: {
            label: "Pódios",
            description: `Quem mais terminou entre os ${podiumSize} primeiros`,
            emoji: icon.star,
            unit: { one: "pódio", other: "pódios" },
        },
        matches: {
            label: "Corridas",
            description: "Quem mais correu",
            emoji: icon.chart,
            unit: { one: "corrida", other: "corridas" },
        },
    },
    stats: db.raceStats,
};

export async function saveStats(ranking: Runner[]): Promise<void> {
    const results = ranking.map((runner, index) => ({
        id: runner.userId,
        username: runner.username,
        increments: {
            wins: index === 0 ? 1 : 0,
            podiums: index < podiumSize ? 1 : 0,
            matches: 1,
        },
    }));

    await db.raceStats.recordMatch(results);
}
