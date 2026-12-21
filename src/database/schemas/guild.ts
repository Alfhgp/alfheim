import { t } from "../utils.js";
import { Schema } from "mongoose";

export const warnRuleTypes = ["timeout", "kick", "ban"] as const;

export type WarnRuleType = (typeof warnRuleTypes)[number];

interface NewWarnRule {
    warns: number;
    type: WarnRuleType;
    duration?: number;
}

const warnRuleSchema = new Schema(
    {
        warns: t.number,
        type: t.enum(warnRuleTypes),
        duration: t.optional.number,
    },
    {
        _id: false,
    },
);

export const guildSchema = new Schema(
    {
        id: t.string,
        warnRules: { type: [warnRuleSchema], default: [] },
    },
    {
        statics: {
            async findWarnRules(id: string) {
                const guild = await this.findOne({ id }).lean();

                return (guild?.warnRules ?? []).toSorted((a, b) => a.warns - b.warns);
            },

            async setWarnRule(id: string, rule: NewWarnRule) {
                await this.updateOne({ id }, { $pull: { warnRules: { warns: rule.warns } } }, { upsert: true });
                await this.updateOne({ id }, { $push: { warnRules: rule } });
            },

            async removeWarnRule(id: string, warns: number) {
                await this.updateOne({ id }, { $pull: { warnRules: { warns } } });
            },
        },
    },
);
