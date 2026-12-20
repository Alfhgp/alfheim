import { db, type PunishmentType, type WarnRule } from "#database";
import { discord } from "../../utils/discord.js";
import { fail, type Result } from "../../utils/result.js";
import { checkBotCapability } from "./permissions.js";
import { limitText } from "@magicyan/discord";
import type { Guild, MessageCreateOptions, User } from "discord.js";

export interface PunishmentNotice {
    guildName: string;
    type: PunishmentType;
    reason: string;
    duration?: number;
}

type NoticeRenderer = (notice: PunishmentNotice) => MessageCreateOptions;

interface PunishmentRequest {
    guild: Guild;
    user: User;
    moderatorId: string;
    type: PunishmentType;
    reason: string;
    duration?: number;
}

export interface AutomaticPunishment {
    rule: WarnRule;
    isApplied: boolean;
}

export type PunishmentResult = Result<{ automatic: AutomaticPunishment | null }>;

async function enforce({ guild, user, type, reason, duration }: PunishmentRequest): Promise<boolean> {
    const auditReason = limitText(reason, 512);

    const action = {
        ban: () => guild.bans.create(user.id, { reason: auditReason }),
        kick: () => guild.members.kick(user.id, auditReason),
        timeout: () =>
            guild.members.edit(user.id, {
                communicationDisabledUntil: Date.now() + (duration ?? 0),
                reason: auditReason,
            }),
        warn: () => Promise.resolve(),
    } satisfies Record<PunishmentType, () => Promise<unknown>>;

    return await action[type]().then(
        () => true,
        () => false,
    );
}

async function punish(request: PunishmentRequest, renderNotice: NoticeRenderer, isAutomatic: boolean) {
    const { guild, user, moderatorId, type, reason, duration } = request;

    const notify = async () => {
        await user.send(renderNotice({ guildName: guild.name, type, reason, duration })).catch(() => null);
    };

    const removesMember = type === "ban" || type === "kick";
    if (removesMember) {
        await notify();
    }

    const isEnforced = await enforce(request);
    if (!isEnforced) {
        return false;
    }

    if (!removesMember) {
        await notify();
    }

    await db.punishments.record({
        guildId: guild.id,
        userId: user.id,
        moderatorId,
        type,
        reason,
        duration,
        isAutomatic,
    });

    return true;
}

async function applyWarnRule(request: PunishmentRequest, activeWarns: number, renderNotice: NoticeRenderer) {
    const { guild, user } = request;

    const rules = await db.guilds.findWarnRules(guild.id);
    const rule = rules.find(rule => rule.warns === activeWarns);
    if (!rule) {
        return null;
    }

    const botMember = guild.members.me;
    const target = await discord.fetchMember(guild, user.id);
    if (!botMember || !checkBotCapability(target, rule.type, botMember).success) {
        return { rule, isApplied: false };
    }

    const automaticRequest = {
        guild,
        user,
        moderatorId: guild.client.user.id,
        type: rule.type,
        reason: `Punição automática por atingir ${activeWarns} advertências`,
        duration: rule.duration ?? undefined,
    };

    const isApplied = await punish(automaticRequest, renderNotice, true);

    return { rule, isApplied };
}

export async function applyPunishment(
    request: PunishmentRequest,
    renderNotice: NoticeRenderer,
): Promise<PunishmentResult> {
    const isApplied = await punish(request, renderNotice, false);
    if (!isApplied) {
        return fail("O Discord recusou a punição. Verifique as minhas permissões e cargos.");
    }

    if (request.type !== "warn") {
        return { success: true, automatic: null };
    }

    const activeWarns = await db.punishments.countActiveWarns(request.guild.id, request.user.id);
    const automatic = await applyWarnRule(request, activeWarns, renderNotice);

    return { success: true, automatic };
}
