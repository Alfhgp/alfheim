import { db, type GreetingKind, greetingKinds, type Greetings } from "#database";
import { parseInput, type Result, succeed } from "../utils/common.js";
import { greetingInfo, maxMessageLength } from "./messages.js";
import { z } from "zod";

export interface GreetingSettings {
    kind: GreetingKind;
    isEnabled: boolean;
    channelId: string | null;
    message: string;
}

const messageSchema = z
    .string()
    .trim()
    .min(1, "A mensagem não pode ficar vazia.")
    .max(maxMessageLength, `A mensagem pode ter até ${maxMessageLength} caracteres.`);

function resolveGreeting(kind: GreetingKind, stored: Greetings): GreetingSettings {
    const { isEnabled, channelId, message } = stored[kind];

    return {
        kind,
        isEnabled,
        channelId: channelId ?? null,
        message: message ?? greetingInfo[kind].defaultMessage,
    };
}

export async function fetchGreetings(guildId: string): Promise<GreetingSettings[]> {
    const stored = await db.guilds.findGreetings(guildId);

    return greetingKinds.map(kind => resolveGreeting(kind, stored));
}

export async function fetchGreeting(guildId: string, kind: GreetingKind): Promise<GreetingSettings> {
    const stored = await db.guilds.findGreetings(guildId);

    return resolveGreeting(kind, stored);
}

export async function toggleGreeting(guildId: string, kind: GreetingKind): Promise<void> {
    const { isEnabled } = await fetchGreeting(guildId, kind);

    await db.guilds.updateGreeting(guildId, kind, { isEnabled: !isEnabled });
}

export async function setGreetingChannel(guildId: string, kind: GreetingKind, channelId: string): Promise<void> {
    await db.guilds.updateGreeting(guildId, kind, { channelId });
}

export async function setGreetingMessage(guildId: string, kind: GreetingKind, input: string): Promise<Result> {
    const parsed = parseInput(messageSchema, input);
    if (!parsed.success) {
        return parsed;
    }

    await db.guilds.updateGreeting(guildId, kind, { message: parsed.data });

    return succeed;
}
