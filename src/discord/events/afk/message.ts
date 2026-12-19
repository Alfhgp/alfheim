import { createEvent } from "#base";
import { db } from "#database";
import { cooldown } from "#functions";
import { menus } from "#menus";
import { toMs } from "@magicyan/discord";

const noticeCooldown = cooldown.create(toMs.minutes(1));

createEvent({
    name: "AFK mentions and return",
    event: "messageCreate",
    async run(message) {
        if (!message.inGuild() || message.author.bot) return;

        const { author, guild, mentions } = message;

        const mentionedIds = mentions.users.filter(user => !user.bot && user.id !== author.id).map(user => user.id);

        const statuses = await db.members.findAfk(guild.id, [author.id, ...mentionedIds]);

        if (statuses.some(status => status.userId === author.id)) {
            await db.members.clearAfk({ id: author.id, guild });
        }

        const notices = statuses.filter(
            status => status.userId !== author.id && noticeCooldown.claim(`${guild.id}:${author.id}:${status.userId}`),
        );

        if (notices.length < 1) return;

        await message.reply(menus.afk.notice(notices));
    },
});
