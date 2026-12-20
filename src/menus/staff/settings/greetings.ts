import { greetings, type GreetingSettings, icon, text } from "#functions";
import { createNav } from "../../shared.js";
import { createContainer, createRow, createSection, Separator } from "@magicyan/discord";
import {
    ButtonBuilder,
    ButtonStyle,
    ChannelSelectMenuBuilder,
    ChannelType,
    type InteractionReplyOptions,
} from "discord.js";

function greetingArea({ kind, isEnabled, channelId, message }: GreetingSettings) {
    const { label, emoji } = greetings.info[kind];

    const customId = (action: string) => `/settings/greetings/${kind}/${action}`;

    const isMissingChannel = isEnabled && !channelId;

    const toggleButton = new ButtonBuilder({
        customId: customId("toggle"),
        label: isEnabled ? "ON" : "OFF",
        emoji: isEnabled ? icon.success : icon.danger,
        style: isEnabled ? ButtonStyle.Success : ButtonStyle.Secondary,
    });

    const channelSelect = new ChannelSelectMenuBuilder({
        customId: customId("channel"),
        placeholder: "Escolha o canal da mensagem",
        channelTypes: [ChannelType.GuildText],
    });

    if (channelId) {
        channelSelect.setDefaultChannels(channelId);
    }

    const editButton = new ButtonBuilder({
        customId: customId("message"),
        label: "Editar mensagem",
        emoji: icon.notes,
        style: ButtonStyle.Secondary,
    });

    return [
        Separator.Default,
        createSection(`### ${emoji} ${label}`, toggleButton),
        `>>> ${message}`,
        createRow(channelSelect),
        createRow(editButton),
        isMissingChannel && `-# ${icon.warn} Escolha um canal para a mensagem ser enviada.`,
    ];
}

export function settingsGreetingsMenu<R>(settings: GreetingSettings[]): R {
    const variables = text.formatList(greetings.variables.map(variable => `\`${variable}\``));

    const container = createContainer(
        constants.colors.primary,
        createNav("/settings/main", { label: "Entrada e saída", emoji: icon.users }),
        settings.flatMap(greetingArea),
        Separator.Default,
        `-# Variáveis: ${variables}`,
    );

    return {
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies InteractionReplyOptions as R;
}
