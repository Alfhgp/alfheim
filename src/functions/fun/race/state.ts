import type { LobbyOutcome, Race } from "#types/games.js";
import { pickAnimals } from "./animals.js";
import { toMs } from "@magicyan/discord";
import { Collection } from "discord.js";

type RaceOptions = Pick<Race, "channelId" | "hostId" | "maxRunners" | "goal">;

const lobbyDuration = toMs.minutes(1);

const races = new Collection<string, Race>();

export function createRace(options: RaceOptions): Race {
    const { promise, resolve } = Promise.withResolvers<LobbyOutcome>();

    const race: Race = {
        ...options,
        animals: pickAnimals(),
        startsAt: new Date(Date.now() + lobbyDuration),
        runners: new Collection(),
        isLocked: false,
        outcome: promise,
        settle: resolve,
    };

    races.set(race.channelId, race);

    return race;
}

export function findRace(channelId: string): Race | undefined {
    return races.get(channelId);
}

export function endRace(channelId: string): void {
    races.delete(channelId);
}
