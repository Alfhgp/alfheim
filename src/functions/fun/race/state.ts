import { pickAnimals } from "./animals.js";
import { toMs } from "@magicyan/discord";
import { Collection } from "discord.js";

export interface Runner {
    userId: string;
    username: string;
    animal: string;
    progress: number;
}

export type LobbyOutcome = "start" | "cancel";

export interface Race {
    channelId: string;
    hostId: string;
    maxRunners: number;
    goal: number;
    animals: string[];
    runners: Collection<string, Runner>;
    lobbyMessageId?: string;
    startsAt: Date;
    isLocked: boolean;
    outcome: Promise<LobbyOutcome>;
    settle(outcome: LobbyOutcome): void;
}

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
