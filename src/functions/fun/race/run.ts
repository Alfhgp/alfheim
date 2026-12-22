import type { Race, Runner } from "#types/games.js";
import { discord } from "../../utils/discord.js";
import { random } from "../../utils/random.js";
import type { GuildTextBasedChannel, MessageCreateOptions, MessageEditOptions } from "discord.js";
import { setTimeout } from "node:timers/promises";

const tickInterval = 2_000;
const stepsInTenths = [1, 4, 3, 2, 1, 1, 1, 5, 1];

type TrackRenderer = (ranking: Runner[]) => MessageCreateOptions & MessageEditOptions;

function advanceRace(race: Race): void {
    for (const runner of race.runners.values()) {
        runner.progress += random.pick(stepsInTenths) ?? 0;
    }
}

function rankRunners(race: Race): Runner[] {
    return Array.from(race.runners.sorted((a, b) => b.progress - a.progress).values());
}

function hasWinner(race: Race): boolean {
    return race.runners.some(runner => runner.progress >= race.goal * 10);
}

export async function runRace(race: Race, channel: GuildTextBasedChannel, renderTrack: TrackRenderer) {
    let ranking = rankRunners(race);
    const track = await discord.createLiveMessage(channel, renderTrack(ranking));

    try {
        while (!hasWinner(race)) {
            await setTimeout(tickInterval);

            advanceRace(race);
            ranking = rankRunners(race);

            await track.update(renderTrack(ranking));
        }
    } finally {
        await track.close();
    }

    return ranking;
}
