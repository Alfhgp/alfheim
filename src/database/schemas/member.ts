import { t } from "../utils.js";
import { Schema } from "mongoose";

interface MemberIdentity {
    id: string;
    guild: { id: string };
}

const afkSchema = new Schema(
    {
        reason: t.string,
        since: t.date,
    },
    {
        _id: false,
    },
);

function toFilter(member: MemberIdentity) {
    return { id: member.id, guildId: member.guild.id };
}

export const memberSchema = new Schema(
    {
        id: t.string,
        guildId: t.string,
        afk: { type: afkSchema, required: false },
    },
    {
        statics: {
            async setAfk(member: MemberIdentity, reason: string) {
                await this.updateOne(
                    toFilter(member),
                    { $set: { afk: { reason, since: new Date() } } },
                    { upsert: true },
                );
            },

            async clearAfk(member: MemberIdentity) {
                await this.updateOne(toFilter(member), { $unset: { afk: 1 } });
            },

            async findAfk(guildId: string, userIds: string[]) {
                const members = await this.find({ guildId, id: { $in: userIds }, afk: { $ne: null } }).lean();

                return members.flatMap(({ id, afk }) => (afk ? [{ userId: id, ...afk }] : []));
            },
        },
    },
);
