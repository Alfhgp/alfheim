import type { Battle, LobbyOutcome } from "#types/games.js";
import { findBattle, lobbyIdleTime } from "./state.js";

export const minPlayers = 5;
export const maxPlayers = 30;

export function findLobby(channelId: string, messageId: string): Battle | undefined {
    const battle = findBattle(channelId);

    return battle && !battle.isLocked && battle.lobbyMessageId === messageId ? battle : undefined;
}

interface PlayerIdentity {
    id: string;
    username: string;
}

function keepLobbyAlive(battle: Battle): void {
    clearTimeout(battle.idleTimer);
    battle.startsAt = new Date(Date.now() + lobbyIdleTime);
    battle.idleTimer = setTimeout(() => {
        battle.settle("start");
    }, lobbyIdleTime);
}

export async function waitForLobby(battle: Battle): Promise<LobbyOutcome> {
    keepLobbyAlive(battle);

    const outcome = await battle.outcome;

    clearTimeout(battle.idleTimer);
    battle.isLocked = true;

    return outcome;
}

export function togglePlayer(battle: Battle, { id, username }: PlayerIdentity): void {
    keepLobbyAlive(battle);

    if (battle.players.has(id)) {
        battle.players.delete(id);
        return;
    }

    battle.players.set(id, { id, username, isAlive: true, kills: 0 });
}

export function isFull(battle: Battle): boolean {
    return battle.players.size >= maxPlayers;
}

export function hasEnoughPlayers(battle: Battle): boolean {
    return battle.players.size >= minPlayers;
}
