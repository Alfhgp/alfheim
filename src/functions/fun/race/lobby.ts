import type { LobbyOutcome, Race } from "#types/games.js";
import { findRace } from "./state.js";
import { withTimeout } from "@magicyan/discord";

export const minRunners = 2;
export const maxRunners = 20;
export const maxDistance = 10;

interface RunnerIdentity {
    id: string;
    username: string;
}

export function findLobby(channelId: string, messageId: string): Race | undefined {
    const race = findRace(channelId);

    return race && !race.isLocked && race.lobbyMessageId === messageId ? race : undefined;
}

export async function waitForLobby(race: Race): Promise<LobbyOutcome> {
    const timeUntilStart = race.startsAt.getTime() - Date.now();

    const outcome = await withTimeout<LobbyOutcome, LobbyOutcome>(race.outcome, timeUntilStart, "start");

    race.isLocked = true;

    return outcome;
}

export function takenAnimals(race: Race): Set<string> {
    return new Set(race.runners.map(runner => runner.animal));
}

export function joinRace(race: Race, { id, username }: RunnerIdentity, position: number): boolean {
    const animal = race.animals.at(position);
    if (!animal || takenAnimals(race).has(animal)) {
        return false;
    }

    race.runners.set(id, { userId: id, username, animal, progress: 0 });

    return true;
}

export function leaveRace(race: Race, userId: string): void {
    race.runners.delete(userId);
}

export function isFull(race: Race): boolean {
    return race.runners.size >= race.maxRunners;
}

export function hasEnoughRunners(race: Race): boolean {
    return race.runners.size >= minRunners;
}
