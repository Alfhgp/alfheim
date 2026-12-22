import type { Punishment, PunishmentType } from "#database";

export interface PunishmentNotice {
    guildName: string;
    type: PunishmentType;
    reason: string;
    duration?: number;
}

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

export interface TargetPunishment {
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
