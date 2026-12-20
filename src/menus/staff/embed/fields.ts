import { embedBuilder, icon } from "#functions";
import { createRow, limitText } from "@magicyan/discord";
import {
    type APIEmbed,
    ButtonBuilder,
    ButtonStyle,
    type InteractionReplyOptions,
    StringSelectMenuBuilder,
} from "discord.js";

interface EmbedFieldsMenuProps {
    embeds: APIEmbed[];
    index: number;
    position?: number;
}

export function embedFieldsMenu<R>({ embeds, index, position }: EmbedFieldsMenuProps): R {
    const fields = embeds.at(index)?.fields ?? [];
    const hasFields = fields.length > 0;
    const selected = position !== undefined && position < fields.length ? position : undefined;
    const hasSelection = selected !== undefined;

    const customId = (action: string) => `/embed/fields/${index}/${action}`;

    const fieldSelect =
        hasFields &&
        createRow(
            new StringSelectMenuBuilder({
                customId: customId("select"),
                placeholder: "Escolha o field que deseja editar ou remover",
                options: fields.map((field, fieldPosition) => ({
                    label: limitText(`${fieldPosition + 1}. ${field.name}`, 100),
                    description: limitText(field.value, 100),
                    emoji: icon.field,
                    value: `${fieldPosition}`,
                    default: fieldPosition === selected,
                })),
            }),
        );

    const actions = createRow(
        new ButtonBuilder({
            customId: `/embed/main/${index}`,
            label: "Voltar",
            emoji: icon.arrowl,
            style: ButtonStyle.Secondary,
        }),
        fields.length < embedBuilder.maxFields &&
            new ButtonBuilder({
                customId: customId(`form/${fields.length}`),
                label: "Adicionar field",
                emoji: icon.add,
                style: ButtonStyle.Success,
            }),
        hasFields &&
            new ButtonBuilder({
                customId: hasSelection ? customId(`form/${selected}`) : "/embed/fields/edit",
                label: "Editar field",
                emoji: icon.brush,
                style: ButtonStyle.Primary,
                disabled: !hasSelection,
            }),
        hasFields &&
            new ButtonBuilder({
                customId: hasSelection ? customId(`remove/${selected}`) : "/embed/fields/remove",
                label: "Remover field",
                emoji: icon.trashcan,
                style: ButtonStyle.Danger,
                disabled: !hasSelection,
            }),
    );

    return {
        flags: ["Ephemeral"],
        embeds,
        components: [fieldSelect, actions].filter(row => row !== false),
    } satisfies InteractionReplyOptions as R;
}
