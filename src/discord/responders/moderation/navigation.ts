import { createResponder } from "#base";
import { db } from "#database";
import { moderation } from "#functions";
import { menus } from "#menus";
import { emitResponder, ResponderType } from "@constatic/base";
import { z } from "zod";

createResponder({
    customId: "/moderation/:menu",
    types: [ResponderType.Button, ResponderType.StringSelect, ResponderType.ModalComponent],
    cache: "cached",
    parse: z.object({
        menu: z.enum(["main", "punish", "rules", "history"]),
    }).parse,
    async run(interaction, { menu }) {
        const { guild, member } = interaction;

        switch (menu) {
            case "main": {
                await interaction.update(menus.moderation.main(guild.name));
                return;
            }

            case "punish": {
                await interaction.update(menus.moderation.punish());
                return;
            }

            case "rules": {
                await interaction.deferUpdate();

                const rules = await db.guilds.findWarnRules(guild.id);
                const canManage = member.permissions.has(moderation.settingsPermission);

                await interaction.editReply(menus.moderation.rules(rules, canManage));
                return;
            }

            case "history": {
                emitResponder("/moderation/history/0", interaction);
                return;
            }
        }
    },
});

createResponder({
    customId: "/moderation/history/:page",
    types: [ResponderType.Button],
    cache: "cached",
    parse: z.object({
        page: z.coerce.number().int().min(0),
    }).parse,
    async run(interaction, { page }) {
        await interaction.deferUpdate();

        const view = await moderation.fetchHistoryPage(interaction.guild, page);

        await interaction.editReply(menus.moderation.history(view));
    },
});
