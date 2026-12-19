import { createResponder } from "#base";
import { embedBuilder, icon, res } from "#functions";
import { menus } from "#menus";
import { ResponderType } from "@constatic/base";
import { brBuilder } from "@magicyan/discord";
import { z } from "zod";

createResponder({
    customId: "/embed/add",
    types: [ResponderType.Button],
    cache: "cached",
    async run(interaction) {
        const { message } = interaction;

        const embeds = embedBuilder.read(message);
        if (embeds.length >= embedBuilder.maxEmbeds) {
            await interaction.deferUpdate();
            return;
        }

        const updated = [...embeds, embedBuilder.createDefault()];

        const totalLimitError = embedBuilder.findTotalLimitError(updated);
        if (totalLimitError) {
            await interaction.reply(
                res.danger(brBuilder(`${icon.danger} **Não foi possível criar a embed**`, totalLimitError)),
            );
            return;
        }

        await interaction.update(menus.embed.main({ embeds: updated, index: embeds.length }));
    },
});

createResponder({
    customId: "/embed/remove/:index",
    types: [ResponderType.Button],
    cache: "cached",
    parse: z.object({ index: embedBuilder.positionSchema }).parse,
    async run(interaction, { index }) {
        const { message } = interaction;

        const embeds = embedBuilder.read(message);
        if (embeds.length <= 1 || index >= embeds.length) {
            await interaction.deferUpdate();
            return;
        }

        const remaining = embeds.toSpliced(index, 1);

        await interaction.update(
            menus.embed.main({
                embeds: remaining,
                index: Math.min(index, remaining.length - 1),
            }),
        );
    },
});
