import type { Guild, GuildTextBasedChannel, MessageCreateOptions, MessageEditOptions } from "discord.js";

async function fetchMember(guild: Guild, userId: string, force = false) {
    return await guild.members.fetch({ user: userId, force }).catch(() => null);
}

async function fetchGuildUser(guild: Guild, userId: string, force = false) {
    const [user, member] = await Promise.all([
        guild.client.users.fetch(userId, { force }).catch(() => null),
        fetchMember(guild, userId, force),
    ]);

    return { user, member };
}

const messagesBeforeResend = 7;

type LivePayload = MessageCreateOptions & MessageEditOptions;

interface LiveMessage {
    update(payload: LivePayload): Promise<void>;
    close(): Promise<void>;
}

async function createLiveMessage(channel: GuildTextBasedChannel, payload: LivePayload): Promise<LiveMessage> {
    let channelMessages = 0;
    let message = await channel.send(payload);

    const collector = channel.createMessageCollector().on("collect", () => channelMessages++);

    return {
        async update(nextPayload) {
            if (channelMessages > messagesBeforeResend) {
                channelMessages = 0;
                await message.delete().catch(() => null);
            }

            message = await message.edit(nextPayload).catch(() => channel.send(nextPayload));
        },
        async close() {
            collector.stop();
            await message.delete().catch(() => null);
        },
    };
}

export const discord = {
    fetchMember,
    fetchGuildUser,
    createLiveMessage,
};
