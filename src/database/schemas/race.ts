import { createStatsSchema } from "../utils.js";

export const raceStatFields = ["wins", "podiums", "matches"] as const;

export type RaceStatField = (typeof raceStatFields)[number];

export const raceSchema = createStatsSchema(raceStatFields);
