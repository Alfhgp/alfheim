import { createResponder } from "#base";
import { discord, icon, images, res } from "#functions";
import { menus } from "#menus";
import { emitResponder, ResponderType } from "@constatic/base";
import { z } from "zod";

createResponder({
    customId: "/images/:ownerId/:userId/:kind",
    types: [ResponderType.Button, ResponderType.UserSelect],
    cache: "cached",
    parse: z.object({
        ownerId: z.string(),
        userId: z.string(),
        kind: z.enum(images.kinds),
    }).parse,
    async run(interaction, { ownerId, userId, kind }) {
        const { guild, user } = interaction;

        await interaction.deferUpdate();

        if (user.id !== ownerId) return;

        const { user: targetUser, member } = await discord.fetchGuildUser(guild, userId, true);
        if (!targetUser) {
            await interaction.followUp(res.danger(`${icon.danger} Não encontrei esse usuário.`));
            return;
        }

        await interaction.editReply(menus.images({ user: targetUser, member, ownerId, kind }));
    },
});

createResponder({
    customId: "/images/:ownerId",
    types: [ResponderType.UserSelect],
    cache: "cached",
    async run(interaction, { ownerId }) {
        const [userId] = interaction.values;

        emitResponder(`/images/${ownerId}/${userId}/avatar`, interaction);
    },
});
