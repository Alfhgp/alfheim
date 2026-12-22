import { icon } from "#functions";
import { createGameSelect } from "./nav.js";
import { brBuilder, createContainer, Separator } from "@magicyan/discord";
import type { InteractionReplyOptions } from "discord.js";

export function rankingHomeMenu<R>(ownerId: string): R {
    const container = createContainer(
        constants.colors.primary,
        brBuilder(`## ${icon.trophy} Rankings`, "-# Escolha um jogo para ver quem lidera cada categoria"),
        Separator.Default,
        createGameSelect(ownerId),
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
    } satisfies InteractionReplyOptions as R;
}
