import { createStatsSchema } from "../utils.js";

export const battleRoyaleStatFields = ["deaths", "kills", "matches", "wins"] as const;

export type BattleRoyaleStatField = (typeof battleRoyaleStatFields)[number];

export const battleRoyaleSchema = createStatsSchema(battleRoyaleStatFields);
