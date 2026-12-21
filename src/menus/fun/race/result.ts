import { text } from "#functions";
import type { Runner } from "#types/games.js";
import { brBuilder, createContainer, Separator } from "@magicyan/discord";
import { type MessageCreateOptions, userMention } from "discord.js";

export function raceResultMenu<R>(ranking: Runner[]): R {
    const winner = ranking.at(0);

    const finishOrder = ranking.map(
        (runner, position) => `${text.formatPosition(position + 1)} ${runner.animal} ${userMention(runner.userId)}`,
    );

    const container = createContainer(
        constants.colors.success,
        winner && `## ${winner.animal} ${userMention(winner.userId)} venceu a corrida!`,
        Separator.Default,
        brBuilder(finishOrder),
        `-# ${text.formatCount(ranking.length, { one: "jogador correu", other: "jogadores correram" })} nesta partida`,
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies MessageCreateOptions as R;
}
