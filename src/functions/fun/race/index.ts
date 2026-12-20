import {
    findLobby,
    hasEnoughRunners,
    isFull,
    joinRace,
    leaveRace,
    maxDistance,
    maxRunners,
    minRunners,
    takenAnimals,
    waitForLobby,
} from "./lobby.js";
import { runRace } from "./run.js";
import { createRace, endRace, findRace } from "./state.js";
import { saveStats } from "./stats.js";

export type { Race, Runner } from "./state.js";

export const raceGame = {
    create: createRace,
    find: findRace,
    end: endRace,
    findLobby,
    minRunners,
    maxRunners,
    maxDistance,
    join: joinRace,
    leave: leaveRace,
    takenAnimals,
    isFull,
    hasEnoughRunners,
    waitForLobby,
    run: runRace,
    saveStats,
};
