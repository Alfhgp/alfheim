import { Schema } from "mongoose";

export const t = {
    string: { type: String, required: true },
    number: { type: Number, required: true },
    boolean: { type: Boolean, required: true },
    date: { type: Date, required: true },
    optional: {
        string: { type: String, required: false },
        number: { type: Number, required: false },
        date: { type: Date, required: false },
    },
    enum<const T extends readonly string[]>(values: T) {
        return { type: String, enum: values, required: true };
    },
} as const;

type PlayerStats<Field extends string> = { id: string; username: string } & Record<Field, number>;

interface MatchStats<Field extends string> {
    id: string;
    username: string;
    increments: Record<Field, number>;
}

const rankingSize = 50;

export function createStatsSchema<const Field extends string>(fields: readonly Field[]) {
    type Stats = PlayerStats<Field>;

    const counters = Object.fromEntries(fields.map(field => [field, t.number]));

    return new Schema(
        { id: t.string, username: t.string, ...counters },
        {
            statics: {
                async recordMatch(results: MatchStats<Field>[]) {
                    await this.bulkWrite(
                        results.map(({ id, username, increments }) => ({
                            updateOne: {
                                filter: { id },
                                update: { $set: { username }, $inc: increments },
                                upsert: true,
                            },
                        })),
                    );
                },

                async findTop(field: Field) {
                    return await this.find()
                        .sort({ [field]: -1 })
                        .limit(rankingSize)
                        .lean<Stats[]>();
                },

                async findPlayer(id: string) {
                    return await this.findOne({ id }).lean<Stats>();
                },

                async countAhead(field: Field, value: number) {
                    return await this.countDocuments({ [field]: { $gt: value } });
                },
            },
        },
    );
}
