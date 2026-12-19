import { createResponder } from "#base";
import { icon, moderation, res } from "#functions";
import { menus } from "#menus";
import { ResponderType } from "@constatic/base";
import { z } from "zod";

createResponder({
    customId: "/moderation/history/:page/revoke",
    types: [ResponderType.StringSelect],
    cache: "cached",
    parse: z.object({
        page: z.coerce.number().int().min(0),
    }).parse,
    async run(interaction, { page }) {
        const { guild, member, values } = interaction;

        const [punishmentId] = values;

        await interaction.deferUpdate();

        const result = await moderation.revokePunishment(member, punishmentId);
        const view = await moderation.fetchHistoryPage(guild, page);

        await interaction.editReply(menus.moderation.history(view));

        if (!result.success) {
            await interaction.followUp(res.danger(`${icon.danger} ${result.error}`));
        }
    },
});
