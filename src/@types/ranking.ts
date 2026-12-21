import type { IconInfo, Noun } from "#functions";

export interface RankingOption {
    label: string;
    description: string;
    emoji: IconInfo;
}

export interface RankingCategory extends RankingOption {
    unit: Noun;
}

export interface PlayerStats {
    id: string;
    username: string;
    [field: string]: unknown;
}

export interface RankingStats<Field extends string> {
    findTop(field: Field): Promise<PlayerStats[]>;
    findPlayer(id: string): Promise<PlayerStats | null>;
    countAhead(field: Field, value: number): Promise<number>;
}

export interface RankingBoard<Field extends string = string> extends RankingOption {
    categories: Record<Field, RankingCategory>;
    stats: RankingStats<Field>;
}

export interface RankingEntry {
    userId: string;
    username: string;
    value: number;
}

export interface Standing {
    field: string;
    value: number;
    position: number | null;
}
