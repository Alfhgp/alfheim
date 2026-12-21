import type { Runner } from "#types/games.js";
import { createTextDisplay, limitText } from "@magicyan/discord";
import type { MessageCreateOptions } from "discord.js";

export function raceTrackMenu<R>(ranking: Runner[]): R {
    const lines = ranking.map(
        runner => `${(runner.progress / 10).toFixed(2)} ${".".repeat(runner.progress)}${runner.animal}`,
    );

    return {
        flags: ["IsComponentsV2"],
        components: [createTextDisplay(limitText(lines.join("\n"), 4000))],
    } satisfies MessageCreateOptions as R;
}
