import { db } from "#database";
import type { Result } from "#types/result.js";
import { discord } from "../../utils/discord.js";
import { fail, succeed } from "../../utils/result.js";
import { checkTarget } from "./permissions.js";
import { punishmentInfo } from "./punishments.js";
import type { GuildMember } from "discord.js";

export async function revokePunishment(moderator: GuildMember, punishmentId: string): Promise<Result> {
    const { guild } = moderator;

    const punishment = await db.punishments.findActive(guild.id, punishmentId);
    if (!punishment) {
        return fail("Esta punição já foi revogada.");
    }

    const { permission, label, isRevocable } = punishmentInfo[punishment.type];
    if (!isRevocable) {
        return fail(`${label} não pode ser revogada.`);
    }

    if (!moderator.permissions.has(permission)) {
        return fail("Você não tem permissão para revogar esta punição.");
    }

    const target = await discord.fetchMember(guild, punishment.userId);

    const targetCheck = checkTarget(moderator, punishment.userId, target, "revoke");
    if (!targetCheck.success) {
        return targetCheck;
    }

    const reason = `Revogado por ${moderator.user.username}`;

    const liftPunishment = async () => {
        if (punishment.type === "ban") {
            const isUnbanned = await guild.bans.remove(punishment.userId, reason).then(
                () => true,
                () => false,
            );

            return isUnbanned || (await guild.bans.fetch(punishment.userId).catch(() => null)) === null;
        }

        if (punishment.type === "timeout" && target?.isCommunicationDisabled()) {
            return await target.timeout(null, reason).then(
                () => true,
                () => false,
            );
        }

        return true;
    };

    const isLifted = await liftPunishment();
    if (!isLifted) {
        return fail("O Discord recusou a revogação. Verifique as minhas permissões e cargos.");
    }

    await db.punishments.revoke(punishmentId, moderator.id);

    return succeed;
}
