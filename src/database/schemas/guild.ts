import { t } from "../utils.js";
import { Schema } from "mongoose";

export const warnRuleTypes = ["timeout", "kick", "ban"] as const;

export type WarnRuleType = (typeof warnRuleTypes)[number];

export const greetingKinds = ["join", "leave"] as const;

export type GreetingKind = (typeof greetingKinds)[number];

type GreetingUpdate = Partial<{
    isEnabled: boolean;
    channelId: string;
    message: string;
}>;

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

const greetingSchema = new Schema(
    {
        isEnabled: { type: Boolean, default: false },
        channelId: t.optional.string,
        message: t.optional.string,
    },
    {
        _id: false,
    },
);

const greetingsSchema = new Schema(
    {
        join: { type: greetingSchema, default: () => ({}) },
        leave: { type: greetingSchema, default: () => ({}) },
    },
    {
        _id: false,
    },
);

export const guildSchema = new Schema(
    {
        id: t.string,
        warnRules: { type: [warnRuleSchema], default: [] },
        greetings: { type: greetingsSchema, default: () => ({}) },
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

            async findGreetings(id: string) {
                const guild = (await this.findOne({ id }, { greetings: 1 })) ?? new this({ id });

                return guild.toObject().greetings;
            },

            async updateGreeting(id: string, kind: GreetingKind, update: GreetingUpdate) {
                const fields = Object.entries(update).map(
                    ([key, value]) => [`greetings.${kind}.${key}`, value] as const,
                );

                await this.updateOne({ id }, { $set: Object.fromEntries(fields) }, { upsert: true });
            },
        },
    },
);
