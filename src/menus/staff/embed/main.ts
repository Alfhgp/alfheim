import { embedBuilder, type EmbedPartKey, icon } from "#functions";
import { createRow, limitText } from "@magicyan/discord";
import {
    type APIEmbed,
    ButtonBuilder,
    ButtonStyle,
    type InteractionReplyOptions,
    StringSelectMenuBuilder,
} from "discord.js";

interface EmbedMainMenuProps {
    embeds: APIEmbed[];
    index: number;
    part?: EmbedPartKey;
}

export function embedMainMenu<R>({ embeds, index, part }: EmbedMainMenuProps): R {
    const hasManyEmbeds = embeds.length > 1;

    const embedSelect =
        hasManyEmbeds &&
        createRow(
            new StringSelectMenuBuilder({
                customId: "/embed/view",
                placeholder: "Escolha a embed que deseja editar",
                options: embeds.map((embed, position) => ({
                    label: `Embed ${position + 1}`,
                    description: limitText(
                        embed.title || embed.description || embed.author?.name || "Sem título nem descrição",
                        100,
                    ),
                    emoji: icon.embed,
                    value: `${position}`,
                    default: position === index,
                })),
            }),
        );

    const partSelect = createRow(
        new StringSelectMenuBuilder({
            customId: `/embed/part/${index}`,
            placeholder: "Escolha a parte que deseja editar",
            options: embedBuilder.partKeys.map(key => ({
                label: embedBuilder.parts[key].label,
                description: embedBuilder.parts[key].description,
                emoji: embedBuilder.parts[key].emoji,
                value: key,
                default: key === part,
            })),
        }),
    );

    const actions = createRow(
        new ButtonBuilder({
            customId: part ? `/embed/edit/${index}/${part}` : "/embed/edit",
            label: "Editar",
            emoji: icon.brush,
            style: ButtonStyle.Primary,
            disabled: !part,
        }),
        new ButtonBuilder({
            customId: `/embed/fields/${index}`,
            label: "Fields",
            emoji: icon.fields,
            style: ButtonStyle.Primary,
        }),
        embeds.length < embedBuilder.maxEmbeds &&
            new ButtonBuilder({
                customId: "/embed/add",
                label: "Nova",
                emoji: icon.add,
                style: ButtonStyle.Success,
            }),
        hasManyEmbeds &&
            new ButtonBuilder({
                customId: `/embed/remove/${index}`,
                label: "Remover",
                emoji: icon.trashcan,
                style: ButtonStyle.Danger,
            }),
        new ButtonBuilder({
            customId: "/embed/send/bot/0",
            label: "Enviar",
            emoji: icon.send,
            style: ButtonStyle.Secondary,
        }),
    );

    return {
        flags: ["Ephemeral"],
        embeds,
        components: [embedSelect, partSelect, actions].filter(row => row !== false),
    } satisfies InteractionReplyOptions as R;
}
