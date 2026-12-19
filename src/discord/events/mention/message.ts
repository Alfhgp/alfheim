import { createEvent } from "#base";
import { cooldown } from "#functions";
import { menus } from "#menus";
import { toMs } from "@magicyan/discord";

const replyCooldown = cooldown.create(toMs.minutes(1));

createEvent({
    name: "Reply to bot mentions",
    event: "messageCreate",
    async run(message) {
        const { author, channelId, client, mentions } = message;

        if (author.bot) return;

        const isMentioned = mentions.has(client.user, {
            ignoreEveryone: true,
            ignoreRoles: true,
            ignoreRepliedUser: true,
        });
        if (!isMentioned || !replyCooldown.claim(`${channelId}:${author.id}`)) return;

        await message.reply(
            menus.about({
                name: client.user.displayName,
                avatarURL: client.user.displayAvatarURL(),
            }),
        );
    },
});
