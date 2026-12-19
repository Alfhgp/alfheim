import { battleRoyaleBoard } from "../battleroyale/stats.js";
import { raceBoard } from "../race/stats.js";
import type { RankingBoard, RankingEntry } from "./board.js";
import type { User } from "discord.js";

const games = ["race", "battleroyale"] as const;

type RankingGame = (typeof games)[number];

const personalCategory = "me";

const boards: Record<RankingGame, RankingBoard> = {
    race: raceBoard,
    battleroyale: battleRoyaleBoard,
};

export type { RankingBoard } from "./board.js";

export interface Standing {
    field: string;
    value: number;
    position: number | null;
}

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

async function fetchStanding(board: RankingBoard, field: string, value: number): Promise<Standing> {
    return {
        field,
        value,
        position: value > 0 ? await board.fetchPosition(field, value) : null,
    };
}

async function fetchRanking(game: RankingGame, category: string, user: User): Promise<RankingView> {
    const board = boards[game];

    if (category === personalCategory) {
        const stats = await board.fetchPersonal(user.id);
        const standings =
            stats &&
            (await Promise.all(
                Object.keys(board.categories).map(field => fetchStanding(board, field, stats[field] ?? 0)),
            ));

        return {
            game,
            kind: "personal",
            viewerId: user.id,
            username: user.username,
            avatarURL: user.displayAvatarURL(),
            standings,
        };
    }

    if (!Object.hasOwn(board.categories, category)) {
        throw new Error(`Unknown ranking category: ${category}`);
    }

    const entries = await board.fetchLeaderboard(category);

    return { game, kind: "leaderboard", field: category, entries, viewerId: user.id };
}

function rankingChoices(game: RankingGame) {
    const board = boards[game];

    return [
        ...Object.entries(board.categories).map(([value, category]) => ({
            name: `${category.symbol} ${category.label}`,
            value,
        })),
        { name: `${board.personal.symbol} ${board.personal.label}`, value: personalCategory },
    ];
}

export const rankings = {
    games,
    boards,
    personalCategory,
    fetch: fetchRanking,
    choices: rankingChoices,
};
