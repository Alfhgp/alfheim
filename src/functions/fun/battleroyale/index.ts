import { findLobby, hasEnoughPlayers, isFull, maxPlayers, minPlayers, togglePlayer, waitForLobby } from "./lobby.js";
import { runBattle } from "./run.js";
import { alivePlayers, createBattle, deadPlayers, endBattle, findBattle, recentLog } from "./state.js";
import { saveStats } from "./stats.js";

export type { Battle } from "./state.js";

export const battleRoyale = {
    create: createBattle,
    find: findBattle,
    end: endBattle,
    findLobby,
    minPlayers,
    maxPlayers,
    togglePlayer,
    isFull,
    hasEnoughPlayers,
    waitForLobby,
    run: runBattle,
    alivePlayers,
    deadPlayers,
    recentLog,
    saveStats,
};
