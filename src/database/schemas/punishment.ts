import { t } from "../utils.js";
import { Schema } from "mongoose";

export const punishmentTypes = ["ban", "kick", "timeout", "warn"] as const;

export type PunishmentType = (typeof punishmentTypes)[number];

interface NewPunishment {
    guildId: string;
    userId: string;
    moderatorId: string;
    type: PunishmentType;
    reason: string;
    duration?: number;
    isAutomatic: boolean;
}

export const punishmentSchema = new Schema(
    {
        guildId: t.string,
        userId: t.string,
        moderatorId: t.string,
        type: t.enum(punishmentTypes),
        reason: t.string,
        duration: t.optional.number,
        isAutomatic: t.boolean,
        createdAt: { ...t.date, default: Date.now },
        revokedAt: t.optional.date,
        revokedBy: t.optional.string,
    },
    {
        statics: {
            async record(punishment: NewPunishment) {
                await this.create(punishment);
            },

            async countActiveWarns(guildId: string, userId: string) {
                return await this.countDocuments({ guildId, userId, type: "warn", revokedAt: null });
            },

            async findHistory(guildId: string, userId: string, limit: number) {
                return await this.find({ guildId, userId }).sort({ createdAt: -1 }).limit(limit).lean();
            },

            async countHistory(guildId: string, userId: string) {
                return await this.countDocuments({ guildId, userId });
            },

            async findRevocable(guildId: string, userId: string, types: PunishmentType[], limit: number) {
                return await this.find({ guildId, userId, type: { $in: types }, revokedAt: null })
                    .sort({ createdAt: -1 })
                    .limit(limit)
                    .lean();
            },

            async findPunishedUser(guildId: string, position: number) {
                const [result] = await this.aggregate<{ total: { count: number }[]; users: { _id: string }[] }>([
                    { $match: { guildId } },
                    { $group: { _id: "$userId", lastPunishedAt: { $max: "$createdAt" } } },
                    { $sort: { lastPunishedAt: -1, _id: 1 } },
                    {
                        $facet: {
                            total: [{ $count: "count" }],
                            users: [{ $skip: position }, { $limit: 1 }],
                        },
                    },
                ]);

                return {
                    userId: result.users.at(0)?._id ?? null,
                    total: result.total.at(0)?.count ?? 0,
                };
            },

            async findActive(guildId: string, id: string) {
                return await this.findOne({ _id: id, guildId, revokedAt: null }).lean();
            },

            async revoke(id: string, revokedBy: string) {
                await this.updateOne({ _id: id }, { $set: { revokedAt: new Date(), revokedBy } });
            },
        },
    },
);
