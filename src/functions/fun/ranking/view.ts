import type { PlayerStats, RankingBoard, RankingEntry, Standing } from "#types/ranking.js";
import { battleRoyaleBoard } from "../battleroyale/stats.js";
import { raceBoard } from "../race/stats.js";
import type { User } from "discord.js";

export const games = ["race", "battleroyale"] as const;

export type RankingGame = (typeof games)[number];

export const boards: Record<RankingGame, RankingBoard> = {
    race: raceBoard,
    battleroyale: battleRoyaleBoard,
};

export const personalCategory = "me";

export type RankingView =
    | {
          game: RankingGame;
          kind: "leaderboard";
          field: string;
          entries: RankingEntry[];
          viewerId: string;
      }
    | {
          game: RankingGame;
          kind: "personal";
          viewerId: string;
          username: string;
          avatarURL: string;
          standings: Standing[] | null;
      };

export function defaultCategory(game: RankingGame): string {
    const [firstField] = Object.keys(boards[game].categories);

    return firstField;
}

function readStat(player: PlayerStats, field: string): number {
    const value = player[field];

    return typeof value === "number" ? value : 0;
}

async function fetchStandings(board: RankingBoard, userId: string): Promise<Standing[] | null> {
    const player = await board.stats.findPlayer(userId);
    if (!player) {
        return null;
    }

    return await Promise.all(
        Object.keys(board.categories).map(async field => {
            const value = readStat(player, field);
            const position = value > 0 ? (await board.stats.countAhead(field, value)) + 1 : null;

            return { field, value, position };
        }),
    );
}

async function fetchLeaderboard(board: RankingBoard, field: string): Promise<RankingEntry[]> {
    const players = await board.stats.findTop(field);

    return players.map(player => ({ userId: player.id, username: player.username, value: readStat(player, field) }));
}

export async function fetchRanking(game: RankingGame, category: string, user: User): Promise<RankingView> {
    const board = boards[game];

    if (category === personalCategory) {
        return {
            game,
            kind: "personal",
            viewerId: user.id,
            username: user.username,
            avatarURL: user.displayAvatarURL(),
            standings: await fetchStandings(board, user.id),
        };
    }

    if (!Object.hasOwn(board.categories, category)) {
        throw new Error(`Unknown ranking category: ${category}`);
    }

    const entries = await fetchLeaderboard(board, category);

    return { game, kind: "leaderboard", field: category, entries, viewerId: user.id };
}
