import { icon, type IconInfo, type SendMethod } from "#functions";
import type { ChannelOption } from "#types/embed.js";
import { createRow, limitText } from "@magicyan/discord";
import {
    type APIEmbed,
    ButtonBuilder,
    ButtonStyle,
    type InteractionReplyOptions,
    StringSelectMenuBuilder,
} from "discord.js";

const pageSize = 25;

const methodToggles = {
    bot: { label: "Bot", emoji: icon.bot, next: "webhook" },
    webhook: { label: "Webhook", emoji: icon.webhook, next: "bot" },
} satisfies Record<SendMethod, { label: string; emoji: IconInfo; next: SendMethod }>;

interface EmbedSendMenuProps {
    embeds: APIEmbed[];
    channels: ChannelOption[];
    method: SendMethod;
    page: number;
    channelId?: string;
}

export function embedSendMenu<R>({ embeds, channels, method, page, channelId }: EmbedSendMenuProps): R {
    const totalPages = Math.max(1, Math.ceil(channels.length / pageSize));
    const hasPages = totalPages > 1;
    const currentPage = Math.min(Math.max(page, 0), totalPages - 1);
    const visibleChannels = channels.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
    const selected = channels.find(channel => channel.id === channelId);

    const customId = (nextMethod: SendMethod, target: string) =>
        `/embed/send/${nextMethod}/${target}${selected ? `/${selected.id}` : ""}`;

    const channelSelect = createRow(
        new StringSelectMenuBuilder({
            customId: `/embed/send/${method}/${currentPage}`,
            placeholder:
                channels.length > 0
                    ? `Escolha o canal${hasPages ? ` (página ${currentPage + 1}/${totalPages})` : ""}`
                    : "Nenhum canal disponível para este tipo de envio",
            disabled: channels.length < 1,
            options:
                visibleChannels.length > 0
                    ? visibleChannels.map(channel => ({
                          label: limitText(`#${channel.name}`, 100),
                          description: channel.category ? limitText(channel.category, 100) : undefined,
                          emoji: icon.textc,
                          value: channel.id,
                          default: channel.id === selected?.id,
                      }))
                    : [{ label: "Nenhum canal", value: "none" }],
        }),
    );

    const { label, emoji, next } = methodToggles[method];

    const actions = createRow(
        new ButtonBuilder({
            customId: "/embed/main/0",
            label: "Editar",
            emoji: icon.brush,
            style: ButtonStyle.Secondary,
        }),
        new ButtonBuilder({
            customId: customId(next, "0"),
            label,
            emoji,
            style: ButtonStyle.Secondary,
        }),
        hasPages &&
            new ButtonBuilder({
                customId: customId(method, `${currentPage - 1}`),
                emoji: icon.arrowl,
                style: ButtonStyle.Secondary,
                disabled: currentPage === 0,
            }),
        hasPages &&
            new ButtonBuilder({
                customId: customId(method, `${currentPage + 1}`),
                emoji: icon.arrowr,
                style: ButtonStyle.Secondary,
                disabled: currentPage === totalPages - 1,
            }),
        new ButtonBuilder({
            customId: selected ? `/embed/publish/${method}/${selected.id}` : "/embed/publish",
            label: "Enviar",
            emoji: icon.send,
            style: ButtonStyle.Success,
            disabled: !selected,
        }),
    );

    return {
        flags: ["Ephemeral"],
        embeds,
        components: [channelSelect, actions],
    } satisfies InteractionReplyOptions as R;
}
