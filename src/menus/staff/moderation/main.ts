import { icon } from "#functions";
import { brBuilder, createContainer, createSection, Separator } from "@magicyan/discord";
import { ButtonBuilder, ButtonStyle, type InteractionReplyOptions } from "discord.js";

export function moderationMainMenu<R>(guildName: string): R {
    const areaButton = (area: string) =>
        new ButtonBuilder({
            customId: `/moderation/${area}`,
            label: "Abrir",
            emoji: icon.arrowr,
            style: ButtonStyle.Secondary,
        });

    const container = createContainer(
        constants.colors.primary,
        brBuilder(`# ${icon.shield} Moderação`, `-# ${guildName}`),
        Separator.Default,
        createSection(
            brBuilder(`### ${icon.hammer} Punir`, "-# Banir, expulsar, silenciar ou advertir um membro"),
            areaButton("punish"),
        ),
        createSection(
            brBuilder(`### ${icon.warn} Advertências`, "-# Punições automáticas por quantidade de advertências"),
            areaButton("rules"),
        ),
        createSection(
            brBuilder(`### ${icon.logs} Histórico`, "-# Registros de punição dos membros"),
            areaButton("history/0"),
        ),
    );

    return {
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [container],
    } satisfies InteractionReplyOptions as R;
}
