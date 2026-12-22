import { db, punishmentTypes } from "#database";
import type { PunishTarget } from "#types/moderation.js";
import { discord } from "../../utils/discord.js";
import { checkPunishment, checkTarget } from "./permissions.js";
import type { GuildMember } from "discord.js";

export async function fetchPunishTarget(moderator: GuildMember, userId: string): Promise<PunishTarget | null> {
    const { guild } = moderator;

    const { member, user } = await discord.fetchGuildUser(guild, userId);
    if (!user) {
        return null;
    }

    const targetCheck = checkTarget(moderator, userId, member, "punish");

    return {
        id: userId,
        displayName: member?.displayName ?? user.username,
        avatarURL: (member ?? user).displayAvatarURL(),
        isMember: member !== null,
        activeWarns: await db.punishments.countActiveWarns(guild.id, userId),
        timeoutEndsAt: member?.isCommunicationDisabled() ? member.communicationDisabledUntil : null,
        blockedReason: targetCheck.success ? null : targetCheck.error,
        punishments: punishmentTypes.map(type => ({
            type,
            isAvailable: checkPunishment(moderator, userId, member, type).success,
        })),
    };
}
