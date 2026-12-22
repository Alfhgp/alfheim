import type { Battle, LobbyOutcome, Player } from "#types/games.js";
import { toMs } from "@magicyan/discord";
import { Collection } from "discord.js";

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
