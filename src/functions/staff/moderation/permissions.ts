import type { PunishmentType } from "#database";
import type { Result } from "#types/result.js";
import { fail, succeed } from "../../utils/result.js";
import { punishmentInfo } from "./punishments.js";
import type { GuildMember } from "discord.js";

type TargetAction = "punish" | "revoke";

const targetErrors = {
    punish: {
        self: "Você não pode punir a si mesmo.",
        hierarchy: "O seu cargo mais alto precisa estar acima do cargo mais alto deste membro para puni-lo.",
    },
    revoke: {
        self: "Você não pode revogar punições aplicadas a você por outros moderadores.",
        hierarchy:
            "O seu cargo mais alto precisa estar acima do cargo mais alto deste membro para revogar as punições dele.",
    },
} satisfies Record<TargetAction, Record<"self" | "hierarchy", string>>;

export function checkTarget(
    moderator: GuildMember,
    targetId: string,
    target: GuildMember | null,
    action: TargetAction,
): Result {
    const { guild } = moderator;

    const errors = targetErrors[action];

    if (targetId === moderator.id) {
        return fail(errors.self);
    }

    if (action === "punish" && targetId === guild.ownerId) {
        return fail("O dono do servidor não pode ser punido.");
    }

    if (action === "punish" && targetId === guild.client.user.id) {
        return fail("Eu não posso punir a mim mesmo.");
    }

    const isOwner = moderator.id === guild.ownerId;
    if (target && !isOwner && moderator.roles.highest.comparePositionTo(target.roles.highest) <= 0) {
        return fail(errors.hierarchy);
    }

    return succeed;
}

export function checkBotCapability(target: GuildMember | null, type: PunishmentType, botMember: GuildMember): Result {
    if (type === "ban") {
        const canBan = target ? target.bannable : botMember.permissions.has("BanMembers");

        return canBan ? succeed : fail("Eu não tenho permissão ou cargo suficiente para banir este membro.");
    }

    if (!target) {
        return fail("Este usuário não está no servidor.");
    }

    if (type === "kick" && !target.kickable) {
        return fail("Eu não tenho permissão ou cargo suficiente para expulsar este membro.");
    }

    if (type === "timeout" && !target.moderatable) {
        return fail("Eu não tenho permissão ou cargo suficiente para silenciar este membro.");
    }

    return succeed;
}

export function checkPunishment(
    moderator: GuildMember,
    targetId: string,
    target: GuildMember | null,
    type: PunishmentType,
): Result {
    const { permission, action } = punishmentInfo[type];

    if (!moderator.permissions.has(permission)) {
        return fail(`Você não tem permissão para ${action.toLowerCase()} membros.`);
    }

    const targetCheck = checkTarget(moderator, targetId, target, "punish");
    if (!targetCheck.success) {
        return targetCheck;
    }

    const botMember = moderator.guild.members.me;
    if (!botMember) {
        return fail("Não consegui verificar as minhas permissões neste servidor.");
    }

    return checkBotCapability(target, type, botMember);
}
