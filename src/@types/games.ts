import type { Collection } from "discord.js";

export type LobbyOutcome = "start" | "cancel";

interface Lobby {
    channelId: string;
    hostId: string;
    lobbyMessageId?: string;
    startsAt: Date;
    isLocked: boolean;
    outcome: Promise<LobbyOutcome>;
    settle(outcome: LobbyOutcome): void;
}

export interface Player {
    id: string;
    username: string;
    isAlive: boolean;
    kills: number;
}

export interface Battle extends Lobby {
    guildName: string;
    botName: string;
    players: Collection<string, Player>;
    idleTimer?: NodeJS.Timeout;
    log: string[];
    usedPhrases: Set<string>;
    events: number;
    respawns: number;
}

export interface Runner {
    userId: string;
    username: string;
    animal: string;
    progress: number;
}

export interface Race extends Lobby {
    maxRunners: number;
    goal: number;
    animals: string[];
    runners: Collection<string, Runner>;
}
