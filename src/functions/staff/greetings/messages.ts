import type { GreetingKind } from "#database";
import { icon, type IconInfo } from "../../utils/emojis.js";
import { text } from "../../utils/text.js";
import { replaceText } from "@magicyan/discord";
import { type Guild, type User, userMention } from "discord.js";

interface GreetingInfo {
    label: string;
    emoji: IconInfo;
    defaultMessage: string;
}

interface VariableContext {
    user: User;
    guild: Guild;
}

export const maxMessageLength = 1000;

export const greetingInfo = {
    join: {
        label: "Entrada",
        emoji: icon.invite,
        defaultMessage: "Boas-vindas, {membro}! Agora somos {membros} membros.",
    },
    leave: {
        label: "Saída",
        emoji: icon.remove,
        defaultMessage: "{nome} saiu do servidor. Agora somos {membros} membros.",
    },
} satisfies Record<GreetingKind, GreetingInfo>;

const variables = {
    "{membro}": ({ user }) => userMention(user.id),
    "{nome}": ({ user }) => user.displayName,
    "{servidor}": ({ guild }) => guild.name,
    "{membros}": ({ guild }) => text.formatNumber(guild.memberCount),
} satisfies Record<string, (context: VariableContext) => string>;

export const greetingVariables = Object.keys(variables);

export function formatGreeting(message: string, context: VariableContext): string {
    const values = Object.entries(variables).map(([variable, resolve]) => [variable, resolve(context)] as const);

    return replaceText(message, Object.fromEntries(values));
}
