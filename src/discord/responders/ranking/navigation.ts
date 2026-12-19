import { createResponder } from "#base";
import { rankings } from "#functions";
import { menus } from "#menus";
import { emitResponder, ResponderType } from "@constatic/base";
import { z } from "zod";

createResponder({
    customId: "/ranking/:ownerId/:game/:category/:page",
    types: [ResponderType.Button, ResponderType.StringSelect],
    cache: "cached",
    parse: z.object({
        ownerId: z.string(),
        game: z.enum(rankings.games),
        category: z.string(),
        page: z.coerce.number().int().min(0),
    }).parse,
    async run(interaction, { ownerId, game, category, page }) {
        const { user } = interaction;

        await interaction.deferUpdate();

        if (user.id !== ownerId) return;

        const view = await rankings.fetch(game, category, user);

        await interaction.editReply(menus.ranking(view, page));
    },
});

createResponder({
    customId: "/ranking/:ownerId/:game",
    types: [ResponderType.StringSelect],
    cache: "cached",
    async run(interaction, { ownerId, game }) {
        const [category] = interaction.values;

        emitResponder(`/ranking/${ownerId}/${game}/${category}/0`, interaction);
    },
});
