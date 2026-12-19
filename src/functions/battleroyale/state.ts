import { toMs } from "@magicyan/discord";
import { Collection } from "discord.js";

export interface Player {
    id: string;
    username: string;
    isAlive: boolean;
    kills: number;
}

export type LobbyOutcome = "start" | "cancel";

export interface Battle {
    channelId: string;
    hostId: string;
    guildName: string;
    botName: string;
    players: Collection<string, Player>;
    lobbyMessageId?: string;
    idleTimer?: NodeJS.Timeout;
    startsAt: Date;
    isLocked: boolean;
    outcome: Promise<LobbyOutcome>;
    settle(outcome: LobbyOutcome): void;
    log: string[];
    usedPhrases: Set<string>;
    events: number;
    respawns: number;
}

type BattleOptions = Pick<Battle, "channelId" | "hostId" | "guildName" | "botName">;

export const lobbyIdleTime = toMs.minutes(1);

const battles = new Collection<string, Battle>();

export function createBattle(options: BattleOptions): Battle {
    const { promise, resolve } = Promise.withResolvers<LobbyOutcome>();

    const battle: Battle = {
        ...options,
        players: new Collection(),
        startsAt: new Date(Date.now() + lobbyIdleTime),
        isLocked: false,
        outcome: promise,
        settle: resolve,
        log: [],
        usedPhrases: new Set(),
        events: 0,
        respawns: 0,
    };

    battles.set(battle.channelId, battle);

    return battle;
}

export function findBattle(channelId: string): Battle | undefined {
    return battles.get(channelId);
}

export function endBattle(channelId: string): void {
    clearTimeout(battles.get(channelId)?.idleTimer);
    battles.delete(channelId);
}

export function alivePlayers(battle: Battle): Collection<string, Player> {
    return battle.players.filter(player => player.isAlive);
}

const visibleLogLines = 25;

export function recentLog(battle: Battle): string[] {
    return battle.log.slice(-visibleLogLines);
}

export function deadPlayers(battle: Battle): Collection<string, Player> {
    return battle.players.filter(player => !player.isAlive);
}
