import type { IconInfo } from "../../utils/emojis.js";
import type { Noun } from "../../utils/text.js";

interface RankingOption {
    label: string;
    symbol: string;
    description: string;
    emoji: IconInfo;
}

interface StatCategory extends RankingOption {
    unit: Noun;
}

export interface RankingEntry {
    userId: string;
    username: string;
    value: number;
}

export interface RankingBoard<Field extends string = string> {
    personal: RankingOption;
    categories: Record<Field, StatCategory>;
    fetchLeaderboard(field: Field): Promise<RankingEntry[]>;
    fetchPersonal(userId: string): Promise<Partial<Record<Field, number>> | null>;
    fetchPosition(field: Field, value: number): Promise<number>;
}
