import { db, type Punishment, punishmentTypes } from "#database";
import { discord } from "../../utils/discord.js";
import { punishmentInfo } from "./punishments.js";
import type { Guild } from "discord.js";

const recentLimit = 8;
const revocableLimit = 25;

const revocableTypes = punishmentTypes.filter(type => punishmentInfo[type].isRevocable);

export type PunishmentStatus = "active" | "expired" | "revoked" | "applied";

export interface PunishmentRecord extends Pick<
    Punishment,
    "type" | "reason" | "moderatorId" | "isAutomatic" | "createdAt"
> {
    id: string;
    duration?: number;
    revokedBy?: string;
    status: PunishmentStatus;
    isRevocable: boolean;
}

export interface MemberHistory {
    userId: string;
    displayName: string;
    avatarURL: string;
    activeWarns: number;
    totalPunishments: number;
    recent: PunishmentRecord[];
    revocable: PunishmentRecord[];
}

export interface HistoryPage {
    history: MemberHistory | null;
    page: number;
    totalPages: number;
}

function resolveStatus(punishment: Punishment): PunishmentStatus {
    if (punishment.revokedAt) {
        return "revoked";
    }

    if (punishment.type === "kick") {
        return "applied";
    }

    const endsAt = punishment.duration ? punishment.createdAt.getTime() + punishment.duration : null;
    if (endsAt && endsAt < Date.now()) {
        return "expired";
    }

    return "active";
}

function toRecord(punishment: Punishment): PunishmentRecord {
    const status = resolveStatus(punishment);

    return {
        id: punishment._id.toString(),
        type: punishment.type,
        reason: punishment.reason,
        moderatorId: punishment.moderatorId,
        isAutomatic: punishment.isAutomatic,
        createdAt: punishment.createdAt,
        duration: punishment.duration ?? undefined,
        revokedBy: punishment.revokedBy ?? undefined,
        status,
        isRevocable: status === "active" && punishmentInfo[punishment.type].isRevocable,
    };
}

async function fetchMemberHistory(guild: Guild, userId: string): Promise<MemberHistory> {
    const [{ member, user }, recent, revocable, totalPunishments, activeWarns] = await Promise.all([
        discord.fetchGuildUser(guild, userId),
        db.punishments.findHistory(guild.id, userId, recentLimit),
        db.punishments.findRevocable(guild.id, userId, revocableTypes, revocableLimit),
        db.punishments.countHistory(guild.id, userId),
        db.punishments.countActiveWarns(guild.id, userId),
    ]);

    return {
        userId,
        displayName: member?.displayName ?? user?.username ?? "Usuário desconhecido",
        avatarURL: (member ?? user)?.displayAvatarURL() ?? guild.client.user.displayAvatarURL(),
        activeWarns,
        totalPunishments,
        recent: recent.map(toRecord),
        revocable: revocable.map(toRecord).filter(record => record.isRevocable),
    };
}

async function findPunishedUser(guildId: string, page: number) {
    const found = await db.punishments.findPunishedUser(guildId, Math.max(page, 0));

    const isPastLastPage = !found.userId && found.total > 0;
    if (isPastLastPage) {
        return await db.punishments.findPunishedUser(guildId, found.total - 1);
    }

    return found;
}

export async function fetchHistoryPage(guild: Guild, page: number): Promise<HistoryPage> {
    const { userId, total } = await findPunishedUser(guild.id, page);

    const totalPages = Math.max(1, total);

    return {
        history: userId ? await fetchMemberHistory(guild, userId) : null,
        page: Math.min(Math.max(page, 0), totalPages - 1),
        totalPages,
    };
}
