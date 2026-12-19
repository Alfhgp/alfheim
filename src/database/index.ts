import { env } from "#env";
import { battleRoyaleSchema } from "./schemas/battleroyale.js";
import { guildSchema } from "./schemas/guild.js";
import { memberSchema } from "./schemas/member.js";
import { punishmentSchema } from "./schemas/punishment.js";
import { raceSchema } from "./schemas/race.js";
import chalk from "chalk";
import mongoose, { model } from "mongoose";

try {
    console.log(chalk.blue("Connecting to MongoDB..."));
    await mongoose.connect(env.MONGO_URI, {
        dbName: env.DATABASE_NAME || "database",
    });
    console.log(chalk.green("MongoDB connected"));
} catch (err) {
    console.error(err);
    process.exit(1);
}

export const db = {
    guilds: model("guild", guildSchema, "guilds"),
    members: model("member", memberSchema, "members"),
    punishments: model("punishment", punishmentSchema, "punishments"),
    battleRoyaleStats: model("battleroyalestat", battleRoyaleSchema, "battleroyalestats"),
    raceStats: model("racestat", raceSchema, "racestats"),
};

export * from "./schemas/guild.js";
export * from "./schemas/punishment.js";
export * from "./schemas/battleroyale.js";
export * from "./schemas/race.js";

export type WarnRule = Awaited<ReturnType<typeof db.guilds.findWarnRules>>[number];
export type Greetings = Awaited<ReturnType<typeof db.guilds.findGreetings>>;
export type AfkStatus = Awaited<ReturnType<typeof db.members.findAfk>>[number];
export type Punishment = Awaited<ReturnType<typeof db.punishments.findHistory>>[number];
