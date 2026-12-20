import { db, type RaceStatField } from "#database";
import { icon } from "../../utils/emojis.js";
import type { RankingBoard } from "../ranking/board.js";
import type { Runner } from "./state.js";

const podiumSize = 3;

export const raceBoard: RankingBoard<RaceStatField> = {
    personal: {
        label: "Meus status",
        symbol: "👤",
        description: "Confira suas pontuações",
        emoji: icon.user,
    },
    categories: {
        wins: {
            label: "Ranking dos Vencedores",
            symbol: "🏆",
            description: "Quem mais venceu corridas",
            emoji: icon.trophy,
            unit: { one: "vitória", other: "vitórias" },
        },
        podiums: {
            label: "Ranking de Pódios",
            symbol: "🏅",
            description: "Quem mais terminou entre os 3 primeiros",
            emoji: icon.crown,
            unit: { one: "pódio", other: "pódios" },
        },
        matches: {
            label: "Ranking de Corridas",
            symbol: "🏁",
            description: "Quem mais correu",
            emoji: icon.chart,
            unit: { one: "corrida", other: "corridas" },
        },
    },
    async fetchLeaderboard(field) {
        const runners = await db.raceStats.findTop(field);

        return runners.map(runner => ({ userId: runner.id, username: runner.username, value: runner[field] }));
    },
    async fetchPersonal(userId) {
        return await db.raceStats.findPlayer(userId);
    },
    async fetchPosition(field, value) {
        return (await db.raceStats.countAhead(field, value)) + 1;
    },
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
