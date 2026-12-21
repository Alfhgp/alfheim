import { db, type WarnRuleType } from "#database";
import type { Result } from "#types/result.js";
import { fail, succeed } from "../../utils/result.js";
import { invalidDurationError, parseTimeoutDuration } from "./duration.js";
import { punishmentInfo } from "./punishments.js";

export const maxWarnRules = 20;
const maxWarns = 100;

interface WarnRuleInput {
    warns: string;
    type: WarnRuleType;
    duration: string;
}

export async function addWarnRule(guildId: string, input: WarnRuleInput): Promise<Result> {
    const warns = Number(input.warns);
    if (!Number.isInteger(warns) || warns < 1 || warns > maxWarns) {
        return fail(`A quantidade de advertências precisa ser um número entre 1 e ${maxWarns}.`);
    }

    const rules = await db.guilds.findWarnRules(guildId);
    const isReplacing = rules.some(rule => rule.warns === warns);
    if (!isReplacing && rules.length >= maxWarnRules) {
        return fail(`O limite é de ${maxWarnRules} regras. Remova uma antes de adicionar outra.`);
    }

    if (!punishmentInfo[input.type].hasDuration) {
        await db.guilds.setWarnRule(guildId, { warns, type: input.type });

        return succeed;
    }

    const duration = parseTimeoutDuration(input.duration);
    if (!duration) {
        return fail(invalidDurationError);
    }

    await db.guilds.setWarnRule(guildId, { warns, type: input.type, duration });

    return succeed;
}
