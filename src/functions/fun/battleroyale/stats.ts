import { type BattleRoyaleStatField, db } from "#database";
import type { Battle } from "#types/games.js";
import type { RankingBoard } from "#types/ranking.js";
import { icon } from "../../utils/emojis.js";

export const battleRoyaleBoard: RankingBoard<BattleRoyaleStatField> = {
    label: "Battle Royale",
    description: "Vitórias, abates, mortes e partidas na arena",
    emoji: icon.crown,
    categories: {
        wins: {
            label: "Vitoriosos",
            description: "Os imortais!",
            emoji: icon.trophy,
            unit: { one: "vitória", other: "vitórias" },
        },
        kills: {
            label: "Assassinos",
            description: "Aqui ficam aqueles que mais matam!",
            emoji: icon.flame,
            unit: { one: "assassinato", other: "assassinatos" },
        },
        deaths: {
            label: "Mortes",
            description: "Veja as pessoas que mais morrem",
            emoji: icon.danger,
            unit: { one: "morte", other: "mortes" },
        },
        matches: {
            label: "Partidas",
            description: "Pessoas viciadas no jogo",
            emoji: icon.chart,
            unit: { one: "partida", other: "partidas" },
        },
    },
    stats: db.battleRoyaleStats,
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
