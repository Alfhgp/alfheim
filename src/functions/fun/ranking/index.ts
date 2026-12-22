import { boards, defaultCategory, fetchRanking, games, personalCategory } from "./view.js";

export type { RankingGame, RankingView } from "./view.js";

export const rankings = {
    games,
    boards,
    personalCategory,
    defaultCategory,
    fetch: fetchRanking,
};
