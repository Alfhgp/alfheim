import { boards, fetchRanking, games, personalCategory, rankingChoices } from "./view.js";

export type { RankingBoard } from "./board.js";
export type { RankingView, Standing } from "./view.js";

export const rankings = {
    games,
    boards,
    personalCategory,
    fetch: fetchRanking,
    choices: rankingChoices,
};
