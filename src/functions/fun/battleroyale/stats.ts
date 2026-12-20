import { type BattleRoyaleStatField, db } from "#database";
import { icon } from "../../utils/emojis.js";
import type { RankingBoard } from "../ranking/board.js";
import type { Battle } from "./state.js";

export const battleRoyaleBoard: RankingBoard<BattleRoyaleStatField> = {
    personal: {
        label: "Meus status",
        symbol: "👤",
        description: "Confira suas pontuações",
        emoji: icon.user,
    },
    categories: {
        deaths: {
            label: "Ranking de Mortes",
            symbol: "💀",
            description: "Veja as pessoas que mais morrem",
            emoji: icon.danger,
            unit: { one: "morte", other: "mortes" },
        },
        kills: {
            label: "Ranking dos Assassinos",
            symbol: "🔪",
            description: "Aqui ficam aqueles que mais matam!",
            emoji: icon.flame,
            unit: { one: "assassinato", other: "assassinatos" },
        },
        matches: {
            label: "Ranking de Partidas",
            symbol: "🎮",
            description: "Pessoas viciadas no jogo",
            emoji: icon.chart,
            unit: { one: "partida", other: "partidas" },
        },
        wins: {
            label: "Ranking dos Vitoriosos",
            symbol: "🏆",
            description: "Os imortais!",
            emoji: icon.trophy,
            unit: { one: "vitória", other: "vitórias" },
        },
    },
    async fetchLeaderboard(field) {
        const players = await db.battleRoyaleStats.findTop(field);

        return players.map(player => ({ userId: player.id, username: player.username, value: player[field] }));
    },
    async fetchPersonal(userId) {
        return await db.battleRoyaleStats.findPlayer(userId);
    },
    async fetchPosition(field, value) {
        return (await db.battleRoyaleStats.countAhead(field, value)) + 1;
    },
};

export async function saveStats(battle: Battle): Promise<void> {
    const results = battle.players.map(player => ({
        id: player.id,
        username: player.username,
        increments: {
            deaths: player.isAlive ? 0 : 1,
            kills: player.kills,
            matches: 1,
            wins: player.isAlive ? 1 : 0,
        },
    }));

    await db.battleRoyaleStats.recordMatch(results);
}
