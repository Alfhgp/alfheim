import type { GreetingKind } from "#database";
import { formatGreeting } from "./messages.js";
import { fetchGreeting } from "./settings.js";
import { findChannel } from "@magicyan/discord";
import type { Guild, User } from "discord.js";

export async function prepareGreeting(kind: GreetingKind, user: User, guild: Guild) {
    const { isEnabled, channelId, message } = await fetchGreeting(guild.id, kind);
    if (!isEnabled || !channelId) {
        return null;
    }

    const channel = findChannel(guild).byId(channelId);
    if (!channel) {
        return null;
    }

    return { channel, text: formatGreeting(message, { user, guild }) };
}
