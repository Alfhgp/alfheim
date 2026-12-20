import { createEvent } from "#base";
import type { GreetingKind } from "#database";
import { greetings } from "#functions";
import { menus } from "#menus";
import type { Guild, User } from "discord.js";

async function sendGreeting(kind: GreetingKind, user: User, guild: Guild) {
    if (user.bot) return;

    const greeting = await greetings.prepare(kind, user, guild);
    if (!greeting) return;

    await greeting.channel.send(menus.settings.greetingMessage({ kind, user, text: greeting.text })).catch(() => null);
}

createEvent({
    name: "Join greeting",
    event: "guildMemberAdd",
    async run(member) {
        await sendGreeting("join", member.user, member.guild);
    },
});

createEvent({
    name: "Leave greeting",
    event: "guildMemberRemove",
    async run(member) {
        await sendGreeting("leave", member.user, member.guild);
    },
});
