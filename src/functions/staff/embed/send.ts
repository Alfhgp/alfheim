import { fail, type Result, succeed } from "../../utils/result.js";
import {
    type APIEmbed,
    ChannelType,
    type GuildBasedChannel,
    type GuildMember,
    type Message,
    type NewsChannel,
    type PermissionsString,
    type TextChannel,
} from "discord.js";

export const sendMethods = ["bot", "webhook"] as const;

export type SendMethod = (typeof sendMethods)[number];

type EmbedChannel = TextChannel | NewsChannel;

export interface ChannelOption {
    id: string;
    name: string;
    category: string | null;
}

const requiredPermissions = {
    bot: {
        member: ["ViewChannel", "SendMessages", "EmbedLinks"],
        bot: ["ViewChannel", "SendMessages", "EmbedLinks"],
    },
    webhook: {
        member: ["ViewChannel", "SendMessages", "EmbedLinks", "ManageWebhooks"],
        bot: ["ViewChannel", "ManageWebhooks"],
    },
} satisfies Record<SendMethod, Record<"member" | "bot", PermissionsString[]>>;

const permissionLabels: Partial<Record<PermissionsString, string>> = {
    ViewChannel: "Ver canal",
    SendMessages: "Enviar mensagens",
    EmbedLinks: "Inserir links",
    ManageWebhooks: "Gerenciar webhooks",
};

const listFormat = new Intl.ListFormat("pt-BR");

function isEmbedChannel(channel: GuildBasedChannel | undefined): channel is EmbedChannel {
    return channel?.type === ChannelType.GuildText || channel?.type === ChannelType.GuildAnnouncement;
}

function describeMissing(channel: EmbedChannel, member: GuildMember, permissions: PermissionsString[]) {
    const missing = channel.permissionsFor(member).missing(permissions);
    if (missing.length < 1) {
        return null;
    }

    const labels = listFormat.format(missing.map(permission => `**${permissionLabels[permission] ?? permission}**`));

    return missing.length > 1 ? `das permissões ${labels}` : `da permissão ${labels}`;
}

export function checkSendPermissions(channel: EmbedChannel, member: GuildMember, method: SendMethod): Result {
    const required = requiredPermissions[method];

    const memberMissing = describeMissing(channel, member, required.member);
    if (memberMissing) {
        return fail(`Você precisa ${memberMissing} nesse canal.`);
    }

    const botMember = member.guild.members.me;
    if (!botMember) {
        return fail("Não consegui verificar as minhas permissões neste servidor.");
    }

    const botMissing = describeMissing(channel, botMember, required.bot);
    if (botMissing) {
        return fail(`Eu preciso ${botMissing} nesse canal.`);
    }

    return succeed;
}

export function findEmbedChannel(member: GuildMember, channelId: string): EmbedChannel | null {
    const channel = member.guild.channels.cache.get(channelId);

    return isEmbedChannel(channel) ? channel : null;
}

export function listSendableChannels(member: GuildMember, method: SendMethod): ChannelOption[] {
    return member.guild.channels.cache
        .filter(isEmbedChannel)
        .filter(channel => checkSendPermissions(channel, member, method).success)
        .sorted(
            (first, second) =>
                (first.parent?.rawPosition ?? -1) - (second.parent?.rawPosition ?? -1) ||
                first.rawPosition - second.rawPosition,
        )
        .map(channel => ({ id: channel.id, name: channel.name, category: channel.parent?.name ?? null }));
}

async function fetchOwnWebhook(channel: EmbedChannel) {
    const { client } = channel;

    const webhooks = await channel.fetchWebhooks();

    return (
        webhooks.find(webhook => webhook.owner?.id === client.user.id) ??
        (await channel.createWebhook({ name: client.user.username }))
    );
}

export async function sendEmbeds(
    channel: EmbedChannel,
    embeds: APIEmbed[],
    method: SendMethod,
): Promise<Message | null> {
    const sentAt = new Date().toISOString();
    const stampedEmbeds = embeds.map(embed => (embed.timestamp ? { ...embed, timestamp: sentAt } : embed));

    if (method === "bot") {
        return await channel.send({ embeds: stampedEmbeds }).catch(() => null);
    }

    const { guild } = channel;

    const webhook = await fetchOwnWebhook(channel).catch(() => null);
    if (!webhook) return null;

    return await webhook
        .send({
            embeds: stampedEmbeds,
            username: guild.name,
            avatarURL: guild.iconURL() ?? undefined,
        })
        .catch(() => null);
}
