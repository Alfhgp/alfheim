import { db, type PunishmentType, punishmentTypes } from "#database";
import { discord } from "../../utils/discord.js";
import { checkPunishment, checkTarget } from "./permissions.js";
import type { GuildMember } from "discord.js";

interface TargetPunishment {
    type: PunishmentType;
    isAvailable: boolean;
}

export interface PunishTarget {
    id: string;
    displayName: string;
    avatarURL: string;
    isMember: boolean;
    activeWarns: number;
    timeoutEndsAt: Date | null;
    blockedReason: string | null;
    punishments: TargetPunishment[];
}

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
